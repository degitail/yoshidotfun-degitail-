const { chromium } = require('/opt/node-tools/node_modules/playwright/index.js');
const fs = require('fs');
const OUT = process.argv[2];
const S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const spark = (x,y,r)=>`<path d="M${x} ${y-r}v${2*r}M${x-r} ${y}h${2*r}"/>`;
const icons = {
  setup:`<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>`,
  sns:`<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9a3 3 0 0 1 0 6M21 17l-2-2 2-2"/><path d="M6 9h7M6 12h4"/>`,
  video:`<rect x="2" y="5" width="16" height="12" rx="2"/><path d="M8 8.5v5l4.5-2.5z"/>${spark(20.5,4,1.8)}<path d="M2 20h16"/>`,
  app:`<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 9l-2 2.5 2 2.5M14 9l2 2.5-2 2.5"/><path d="M11 19h2"/>`,
  image:`<rect x="2" y="4" width="16" height="13" rx="2"/><circle cx="7" cy="8.5" r="1.5"/><path d="M2 15l5-4 4 3 3-2 4 3"/><path d="M20 10l2-2M17 21l5-5"/>`,
  docs:`<path d="M5 2h9l5 5v15H5z"/><path d="M14 2v5h5"/><path d="M8 11h8M8 14h8M8 17h4"/><path d="M14 18l1.5 1.5L19 16"/>`,
  flow:`<rect x="2" y="3" width="7" height="5" rx="1"/><rect x="15" y="3" width="7" height="5" rx="1"/><rect x="8.5" y="16" width="7" height="5" rx="1"/><path d="M9 5.5h6M5.5 8v4h13V8M12 12v4"/>`,
  phone:`<path d="M5 3h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/><path d="M15 3a6 6 0 0 1 6 6M15 6.5a2.5 2.5 0 0 1 2.5 2.5"/>`,
  review:`<path d="M12 2.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 8.7l5.9-.9z"/><path d="M3 21h8"/><path d="M15 21h6"/>`,
  aituber:`<rect x="3" y="3" width="14" height="12" rx="3"/><circle cx="7.5" cy="8.5" r="1"/><circle cx="12.5" cy="8.5" r="1"/><path d="M8 11.5q2 1.5 4 0"/><path d="M10 3V1M8 1h4"/><path d="M7 15l-1 4M13 15l1 4M5 19h10"/><path d="M19.5 6.5a4 4 0 0 1 0 5M21.5 4.5a7 7 0 0 1 0 9"/>`,
  data:`<path d="M3 3v18h18"/><path d="M7 16v-4M11 16V9M15 16v-6M19 16V6"/><path d="M6 9l5-4 4 2 5-4"/>`,
};
const T = [
 ['01','AIセットアップ','ChatGPT・Claudeを<br>今日から使える状態に','setup',['初心者OK','画面共有で一緒に']],
 ['02','SNS自動化','投稿づくりと予約投稿を<br>AIでまかせる','sns',['Instagram','X・Threads']],
 ['03','動画生成AI','ショート動画を<br>撮影なしでつくる','video',['リール・ショート','台本から完成まで']],
 ['04','AIでアプリ制作','Claude Code・Codexで<br>自分だけのツールをつくる','app',['プログラミング未経験OK','公開まで']],
 ['05','画像生成AI','チラシ・バナー・挿絵を<br>AIでデザイン','image',['商用利用の注意点','プロンプト集つき']],
 ['06','AIデータ分析','売上表をAIに渡して<br>次の一手を見つける','data',['Excel・CSV','グラフ自動作成']],
 ['07','AITuber制作','AIがしゃべって配信する<br>キャラクターをつくる','aituber',['YouTube・ライブ配信','顔出し不要']],
];
const html = ([n,title,sub,ic,tags]) => `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Inter:wght@500;800&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;background:#201f1d;color:#fff;font-family:'Noto Sans JP',sans-serif}
.w{position:relative;width:1280px;height:720px;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:64px 64px}
.bar{position:absolute;left:0;top:0;bottom:0;width:14px;background:#e5262f}
.big{position:absolute;right:-40px;bottom:-120px;font:800 520px/1 Inter,sans-serif;color:rgba(255,255,255,.035);letter-spacing:-20px}
.l{position:absolute;left:96px;top:88px;width:720px}
.eye{display:flex;align-items:center;gap:18px;font:500 22px Inter,sans-serif;letter-spacing:.24em;color:#bab6b6}
.no{background:#e5262f;color:#fff;font:800 22px Inter,sans-serif;letter-spacing:.08em;padding:6px 14px}
h1{margin-top:44px;font-weight:900;font-size:${title.length<=6?100:title.length<=7?92:title.length<=9?80:70}px;line-height:1.15;letter-spacing:.02em;white-space:nowrap}
.u{display:block;width:120px;height:8px;background:#e5262f;margin-top:26px}
p{margin-top:30px;font-weight:700;font-size:40px;line-height:1.45;color:#ececec}
.tags{position:absolute;left:96px;bottom:84px;display:flex;gap:14px}
.tags span{border:2px solid rgba(255,255,255,.55);padding:8px 20px;font-weight:700;font-size:24px}
.ic{position:absolute;right:96px;top:170px;width:290px;height:290px;border-radius:50%;border:3px solid #e5262f;display:flex;align-items:center;justify-content:center;color:#fff;background:rgba(255,255,255,.03)}
.ic svg{width:160px;height:160px}
.brand{position:absolute;right:96px;bottom:84px;font:800 30px Inter,sans-serif;letter-spacing:.04em}
.brand i{color:#e5262f;font-style:normal}
</style></head><body><div class="w"><div class="grid"></div><div class="big">${n}</div><div class="bar"></div>
<div class="l"><div class="eye"><span class="no">No.${n}</span>ONLINE LECTURE</div><h1>${title}</h1><span class="u"></span><p>${sub}</p></div>
<div class="ic"><svg viewBox="0 0 24 24" ${S}>${icons[ic]}</svg></div>
<div class="tags">${tags.map(t=>`<span>${t}</span>`).join('')}</div>
<div class="brand">degitail<i>.</i></div></div></body></html>`;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5});
  for (const t of T){ const f=`${OUT}/${t[0]}_${t[3]}`; fs.writeFileSync(f+'.html',html(t));
    await p.goto('file://'+f+'.html',{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:f+'.png'}); }
  await b.close();
})();
