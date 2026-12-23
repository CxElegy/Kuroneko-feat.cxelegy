#!/bin/bash
# build.sh <commit> [control commit]  ->  $RUNNER_TEMP/new/Kuroneko.app and $RUNNER_TEMP/control/Kuroneko.app
# The log is public: everything goes to files on this machine, only the name of a failed step and its exit code are printed.
set -u
T="$RUNNER_TEMP"; L="$T/log"; mkdir -p "$L"; export CSC_IDENTITY_AUTO_DISCOVERY=false
step() { local n=$1; shift; local s=$SECONDS; ( "$@" ) >"$L/$n.txt" 2>&1; local c=$?; if [ $c != 0 ]; then echo "FAIL build: $n exit=$c $(grep -aoiE "permission denied|host key verification failed|error in libcrypto|not our ref|could not resolve host|unprotected private key|invalid format|no space left|out of memory|ETIMEDOUT|ECONNRESET" "$L/$n.txt" | sort -u | head -3 | tr "\n" ",")"; rm -f "$T/key" "$T/sign.p12"; exit 1; fi; echo "INFO build: $n $((SECONDS - s))s"; }
arch=arm64; [ "$(uname -m)" = x86_64 ] && arch=x64

sign_setup() { set -e
  ID="Kuroneko (cxelegy) Code Signing"; KP=$(openssl rand -hex 16)
  echo "$MAC_CERT_P12" | base64 --decode > "$T/sign.p12"
  security create-keychain -p "$KP" "$KC"; security set-keychain-settings "$KC"; security unlock-keychain -p "$KP" "$KC"
  security import "$T/sign.p12" -k "$KC" -P "$MAC_CERT_PASSWORD" -T /usr/bin/codesign
  security list-keychains -d user -s "$KC" $(security list-keychains -d user | tr -d '"')
  security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$KP" "$KC"
  openssl pkcs12 -in "$T/sign.p12" -passin env:MAC_CERT_PASSWORD -nokeys -legacy > "$T/sign.pem" || openssl pkcs12 -in "$T/sign.p12" -passin env:MAC_CERT_PASSWORD -nokeys > "$T/sign.pem"
  sudo security add-trusted-cert -d -r trustRoot -p codeSign -k /Library/Keychains/System.keychain "$T/sign.pem"
  rm -f "$T/sign.p12"
  security find-identity -v -p codesigning "$KC" | grep -q "$ID"; }
KC="$T/sign.keychain-db"; ID="Kuroneko (cxelegy) Code Signing"
fetch() { set -e; mkdir -p "$1"; cd "$1"; git init -q; git -c core.sshCommand="ssh -i $T/key -o IdentitiesOnly=yes -o UserKnownHostsFile=$T/hosts -o StrictHostKeyChecking=yes" fetch -q --depth 1 git@github.com:CxElegy/typing-cat-cxelegy.git "$2"; git checkout -q FETCH_HEAD; [ "$(git rev-parse HEAD)" = "$2" ]; }
pack() { set -e; cd "$1"; [ "$arch" = x64 ] && export KURONEKO_FALLBACK=1; node desktop/tools/protect.js; npx electron desktop/tools/compile-bytecode.js; }
builder() { cd "$1" && npx electron-builder --mac dir:$arch --publish never; }
sign() { set -e; local app; app=$(ls -d "$1"/dist/mac*/Kuroneko.app | head -1); codesign --force --deep --sign "$ID" --keychain "$KC" "$app"; codesign --verify --deep --strict "$app"; codesign -d -r- "$app" 2>&1 | grep -qE 'certificate (leaf|root)'; mkdir -p "$2"; ditto "$app" "$2/Kuroneko.app"; }

umask 077; printf '%s\n' "$KEY" | tr -d '\r' > "$T/key"; umask 022
echo 'github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' > "$T/hosts"
helper() { step helper clang -O2 -fobjc-arc -Wno-deprecated-declarations -o "$T/machelp" "$GITHUB_WORKSPACE/t/mac.m" -framework AppKit -framework CoreAudio; }
# "source": only fetched and installed, started later with npx electron .   "released": the package that a build run left behind, taken only when it is byte for byte the published one
if [ "${1:-}" = source ]; then shift; n=after; for c in "$@"; do step "$n-fetch" fetch "$T/raw-$n" "$c"; step "$n-install" bash -c "cd '$T/raw-$n' && npm ci --no-fund --no-audit && node node_modules/electron/install.js"; echo "INFO $n source: commit ${c:0:7}"; n=before; done; rm -f "$T/key"; helper; exit 0; fi
if [ "${1:-}" = released ]; then rm -f "$T/key"; helper; want=$2; shift 2
  for id in "$@"; do step "artifact-$id" bash -c "mkdir -p '$T/a$id' && gh api repos/$GITHUB_REPOSITORY/actions/artifacts/$id/zip > '$T/a$id/a.zip' && cd '$T/a$id' && unzip -q a.zip"
    f=$(find "$T/a$id" -name '*.dmg' | head -1); h=$(shasum -a 256 "$f" | cut -d' ' -f1); echo "INFO artifact $id: sha256 ${h:0:16}, same file as the published Intel package: $([ "$h" = "$want" ] && echo yes || echo no)"
    if [ "$h" = "$want" ]; then step unpack bash -c "mkdir -p '$T/rel' '$T/mnt' && hdiutil attach -nobrowse -readonly -mountpoint '$T/mnt' '$f' && ditto '$T/mnt/Kuroneko.app' '$T/rel/Kuroneko.app' && hdiutil detach '$T/mnt'"; exit 0; fi; done
  echo "FAIL none of the artifacts is the published package"; exit 1; fi
step certificate sign_setup
n=new
for c in "$@"; do
  step "$n-fetch" fetch "$T/src-$n" "$c"
  step "$n-install" bash -c "cd '$T/src-$n' && npm ci --no-fund --no-audit && node node_modules/electron/install.js"
  step "$n-protect" pack "$T/src-$n"
  step "$n-package" builder "$T/src-$n"
  step "$n-sign" sign "$T/src-$n" "$T/$n"
  echo "INFO $n package: commit ${c:0:7} $arch"; n=control
done
rm -f "$T/key"
step helper clang -O2 -fobjc-arc -Wno-deprecated-declarations -o "$T/machelp" "$GITHUB_WORKSPACE/t/mac.m" -framework AppKit -framework CoreAudio
