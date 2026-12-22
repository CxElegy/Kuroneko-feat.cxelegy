#!/bin/bash
# The app must not reach the live server from a test machine, and must not replace itself with a published version.
set -u
live="kuroneko.cxelegy.com elegy.tailc8cfff.ts.net"
for h in $live github.com api.github.com cnb.cool; do printf '127.0.0.1 %s\n::1 %s\n' "$h" "$h" | sudo tee -a /etc/hosts >/dev/null; done
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder || true; sleep 1
for h in $live; do
  node -e 'require("dns").lookup(process.argv[1],{all:true},(e,a)=>process.exit(!e&&a.length&&a.every(x=>x.address==="127.0.0.1"||x.address==="::1")?0:1))' "$h" || { echo "FAIL the name still points to a real address"; exit 1; }
  for p in 443 8443 80; do for v in -4 -6; do if curl $v -sk -m 8 -o /dev/null "http$([ $p = 80 ] || echo s)://$h:$p/"; then echo "FAIL live server still reachable"; exit 1; fi; done; done
done
echo "PASS live server unreachable over IPv4 and IPv6, before the app starts"
