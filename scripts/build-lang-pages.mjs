// 从 docs/index.html（母版 + 自动切语言的首页）生成 5 个静态语言页：zh.html / zh-tw.html / ja.html / ko.html / en.html。
// 为什么：搜索引擎要「每种语言一个网址、文字直接在 HTML 里」才收录得全（Google 的爬虫不带语言；百度、Naver、Bing 常常不跑脚本）。
// 用法：cd scripts && npm install --no-save jsdom@24.1.3 && cd .. && node scripts/build-lang-pages.mjs
//       加 --check 只检查生成的页是不是最新的（不写文件，不一致就退出码 1）。
// 做法和页面里的 applyLang() 一样：把 I18N 里那种语言的文字填进 data-i18n* 元素，再改 <head> 里的标题、描述、canonical、分享卡。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs');
const OG_ALT = { zh: 'Kuroneko，深海光里坐在键盘前的 3D 小黑猫', tw: 'Kuroneko，深海光裡坐在鍵盤前的 3D 小黑貓', ja: '深海の光の中、キーボードの前に座る 3D の黒猫 Kuroneko', ko: '심해 빛 속에서 키보드 앞에 앉은 3D 검은 고양이 Kuroneko', en: 'Kuroneko, a little 3D black cat sitting at a keyboard under deep-sea light' };
const BASE = 'https://kuroneko.cxelegy.com/';
const PAGES = { zh: 'zh.html', tw: 'zh-tw.html', ja: 'ja.html', ko: 'ko.html', en: 'en.html' };
const HTML_LANG = { zh: 'zh-CN', tw: 'zh-TW', ja: 'ja', ko: 'ko', en: 'en' };
const OG_LOCALE = { zh: 'zh_CN', tw: 'zh_TW', ja: 'ja_JP', ko: 'ko_KR', en: 'en_US' };
const check = process.argv.includes('--check');

const src = readFileSync(path.join(DOCS, 'index.html'), 'utf8');

// 取出页面脚本里的 LINK 和 I18N（只执行这两个变量的定义，不跑页面别的代码）
const a = src.indexOf('var LINK='), b = src.indexOf('function each(', a);
if (a < 0 || b < 0) throw new Error('在 index.html 里找不到 var LINK= … function each(，页面脚本结构变了');
const I18N = vm.runInNewContext(src.slice(a, b) + ';I18N', {});

let stale = 0;
for (const [lang, file] of Object.entries(PAGES)) {
  const t = I18N[lang];
  if (!t || !t.title || !t.desc) throw new Error(`I18N.${lang} 缺 title 或 desc`);
  const dom = new JSDOM(src);
  const doc = dom.window.document;
  const $ = (sel) => doc.querySelector(sel);
  const each = (sel, fn) => doc.querySelectorAll(sel).forEach(fn);

  doc.documentElement.lang = HTML_LANG[lang];
  doc.documentElement.setAttribute('data-page-lang', lang);
  doc.title = t.title;
  $('meta[name="description"]').setAttribute('content', t.desc);
  $('link[rel="canonical"]').setAttribute('href', BASE + file);
  $('meta[property="og:url"]').setAttribute('content', BASE + file);
  $('meta[property="og:title"]').setAttribute('content', t.title);
  $('meta[property="og:description"]').setAttribute('content', t.desc);
  $('meta[property="og:image:alt"]').setAttribute('content', OG_ALT[lang]);
  $('meta[property="og:locale"]').setAttribute('content', OG_LOCALE[lang]);
  each('meta[property="og:locale:alternate"]', (m, i) => m.setAttribute('content', Object.entries(OG_LOCALE).filter(([k]) => k !== lang)[i][1]));

  const ld = $('script[type="application/ld+json"]');
  if (ld) { const j = JSON.parse(ld.textContent); j.url = BASE + file; j.description = t.desc; j.inLanguage = HTML_LANG[lang].replace(/^zh-CN$/, 'zh-Hans').replace(/^zh-TW$/, 'zh-Hant'); ld.textContent = '\n' + JSON.stringify(j) + '\n'; }

  // 和 applyLang() 一样
  each('[data-i18n]', (el) => { const v = t[el.getAttribute('data-i18n')]; if (v != null) el.textContent = v; });
  each('[data-i18n-html]', (el) => { const v = t[el.getAttribute('data-i18n-html')]; if (v != null) el.innerHTML = v; });
  each('[data-i18n-aria]', (el) => { const v = t[el.getAttribute('data-i18n-aria')]; if (v != null) el.setAttribute('aria-label', v); });
  each('[data-i18n-alt]', (el) => { const v = t[el.getAttribute('data-i18n-alt')]; if (v != null) el.setAttribute('alt', v); });
  each('.fxseg button', (el) => el.setAttribute('data-w', el.textContent));
  each('img[data-warn]', (el) => { const u = 'warn/' + el.getAttribute('data-warn').replace('-', '-' + lang + '-') + '.webp'; el.setAttribute('src', u); el.parentNode.setAttribute('href', u); });
  each('img[data-perm]', (el) => { const u = 'mac-perm/' + lang + '-' + el.getAttribute('data-perm') + '.png'; el.setAttribute('src', u); if (el.parentNode.tagName === 'A') el.parentNode.setAttribute('href', u); });
  each('.lang button', (el) => el.setAttribute('aria-pressed', String(el.getAttribute('data-lang') === lang)));

  const out = dom.serialize().replace(/^<!DOCTYPE html>/i, '<!doctype html>\n<!-- 自动生成，别手改：改 docs/index.html，然后跑 node scripts/build-lang-pages.mjs -->');
  const dest = path.join(DOCS, file);
  if (check) {
    if (!existsSync(dest) || readFileSync(dest, 'utf8') !== out) { console.log('需要重新生成：docs/' + file); stale++; }
  } else {
    writeFileSync(dest, out);
    console.log('docs/' + file + '  ' + t.title);
  }
}
if (check && stale) process.exit(1);
