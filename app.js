'use strict';
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yen = n => '¥' + Math.floor(n).toLocaleString('ja-JP');
const DAY = 86400000;
const KEY = 'habit-counter-app-v1';
const PRESETS = [
  {name:'タバコ', cost:600, unit:1}, {name:'お酒', cost:800, unit:1},
  {name:'ゲーム課金', cost:10000, unit:30.4375}, {name:'ギャンブル', cost:20000, unit:30.4375},
  {name:'コンビニの間食', cost:300, unit:1}, {name:'ネット通販の衝動買い', cost:15000, unit:30.4375}
];
const DEFAULT_ITEMS = [
  ['缶コーヒー',150,'coffee'],['ラーメン一杯',1000,'ramen'],['映画のチケット',2000,'movie'],['ちょっといい焼肉',6000,'yakiniku'],
  ['ワイヤレスイヤホン',30000,'earphones'],['温泉旅館に一泊',40000,'onsen'],['最新のゲーム機',50000,'game'],['国内旅行（2泊）',80000,'travel'],
  ['ノートパソコン',150000,'laptop'],['ハワイ旅行',300000,'hawaii'],['軽自動車',1500000,'car']
];
const MILES = [1,3,7,14,30,60,100,180,365,730,1000];
const pad = n => String(n).padStart(2,'0');
const toLocalInput = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtDate = t => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`; };
const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
const defaultItems = () => DEFAULT_ITEMS.map(([n,p,art]) => ({id:uid(), n, p, art, dk:art, photo:false, url:''}));
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch(e) { return ''; } };
// 品物の購入リンク。本人が入れたURLが最優先（PRなし）、次に shop.js の設定（PR付き）。
function linkOf(i){
  if (!i) return null;
  const own = safeUrl(i.url || '');
  if (own) return {href: own, aff: false, label: '商品ページを見る'};
  const cfg = typeof SHOP !== 'undefined' && i.dk && SHOP.items && SHOP.items[i.dk];
  if (!cfg) return null;
  const u = safeUrl(cfg.url || '');
  if (u) return {href: u, aff: true, label: '商品を見る'};
  if (cfg.q && SHOP.amazonTag) return {href: `https://www.amazon.co.jp/s?k=${encodeURIComponent(cfg.q)}&tag=${encodeURIComponent(SHOP.amazonTag)}`, aff: true, label: 'Amazonで探す'};
  return null;
}
function buyBtn(i, cls = ''){
  const L = linkOf(i); if (!L) return '';
  return `<a class="buy ${cls}" href="${esc(L.href)}" target="_blank" rel="noopener${L.aff ? ' sponsored' : ' noreferrer'}">${L.aff ? '<span class="prb">PR</span>' : ''}${L.label} →</a>`;
}
const hasAff = () => S.items.some(i => { const L = linkOf(i); return L && L.aff; });

function sampleState(){
  const now = Date.now();
  return { sel:'s1', items: defaultItems(),
    habits:[{id:'s1', name:'タバコ', start: now - 23*DAY - 5*3600000, perDay:600, past:420000, sample:true,
      history:[{start: now-61*DAY, end: now-23*DAY-5*3600000, spent:600, memo:'飲み会で一本だけ'}]}] };
}
function valid(s){ return s && Array.isArray(s.habits) && Array.isArray(s.items); }

let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch(e) { S = null; }
if (!valid(S)) S = sampleState();
// 以前の版で作られた初期リストの品物に、設定と結びつけるための印（dk）を付ける
for (const i of S.items) if (!i.dk) { const d = DEFAULT_ITEMS.find(x => x[0] === i.n && x[2] === i.art); if (d) i.dk = d[2]; }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) { toast('保存できませんでした（容量不足の可能性）'); } }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});

// ---- 写真（IndexedDB に縮小したJPEGを保存） ----
const Photos = (() => {
  let dbp = null;
  const open = () => dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('habit-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const run = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => {
    const t = db.transaction('p', mode), req = fn(t.objectStore('p'));
    t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error); }); };
  return { get:k=>run('readonly',s=>s.get(k)), put:(k,v)=>run('readwrite',s=>s.put(v,k)), del:k=>run('readwrite',s=>s.delete(k)) };
})();
const urls = {};
async function loadPhotos(){
  for (const i of S.items) if (i.photo && !urls[i.id]) {
    try { const b = await Photos.get(i.id); if (b) urls[i.id] = URL.createObjectURL(b); else i.photo = false; } catch(e) {}
  }
}
function shrink(file, max = 720){
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob(b => b ? res(b) : rej(new Error('変換できませんでした')), 'image/jpeg', .82);
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('この画像は読み込めませんでした')); };
    img.src = u;
  });
}
function pic(i, cls = ''){
  if (i && i.photo && urls[i.id]) return `<span class="pic ${cls}"><img src="${urls[i.id]}" alt=""></span>`;
  const a = ART[i && i.art] || ART.gift;
  return `<span class="pic ${cls}" style="--t:${a.bg}">${a.svg}</span>`;
}

// ---- 計算 ----
const cur = () => S.habits.find(h => h.id === S.sel) || S.habits[0];
const sorted = () => [...S.items].sort((a,b) => a.p - b.p);
const elapsed = h => Math.max(0, Date.now() - h.start);
const spentTotal = h => (+h.past||0) + (h.history||[]).reduce((a,x) => a + (+x.spent||0), 0);
const best = h => Math.max(elapsed(h), ...(h.history||[]).map(x => x.end - x.start));
const savedTotal = h => (elapsed(h) + (h.history||[]).reduce((a,x) => a + (x.end - x.start), 0)) / DAY * h.perDay;
let view = 'saved';

// ---- 描画 ----
function renderTabs(){
  const c = cur();
  $('#tabs').innerHTML = S.habits.map(h => `<button data-tab="${esc(h.id)}" class="${c && h.id===c.id?'on':''}">${esc(h.name)}</button>`).join('')
    + `<button data-act="addHabit">＋ 追加</button>`;
}

function jarSvg(p){
  const y = 52 + 170 * (1 - p);
  const coins = Array.from({length: Math.round(p * 9)}, (_, i) =>
    `<ellipse cx="${70 + (i%3)*30 + (i%2?6:0)}" cy="${212 - Math.floor(i/3)*16}" rx="15" ry="6" fill="#ffd34d" stroke="#c98f00" stroke-width="1.5"/>`).join('');
  const jar = 'M48 52 Q40 70 40 100 V206 Q40 226 60 226 H140 Q160 226 160 206 V100 Q160 70 152 52 Z';
  return `<svg viewBox="0 0 200 240" aria-hidden="true">
  <defs><clipPath id="jc"><path d="${jar}"/></clipPath>
  <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd34d"/><stop offset="1" stop-color="#e09a00"/></linearGradient></defs>
  <ellipse cx="100" cy="231" rx="66" ry="7" fill="#000" opacity=".25"/>
  <g clip-path="url(#jc)"><rect x="30" y="0" width="140" height="240" fill="#fff" opacity=".07"/>
  <rect class="fill" x="30" y="${y}" width="140" height="${240-y}" fill="url(#gf)"/>${p > .05 ? coins : ''}</g>
  <path d="${jar}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
  <path d="M56 84 Q52 124 54 184" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="52" y="30" width="96" height="24" rx="6" fill="#f2b705" stroke="#c98f00" stroke-width="2"/>
  <rect x="86" y="36" width="28" height="5" rx="2.5" fill="#6b4a00"/>
  <text x="100" y="${Math.max(y + 26, 180)}" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="22" fill="${y < 160 ? '#3b2a00' : '#fff'}">${Math.floor(p*100)}%</text></svg>`;
}

function goalInfo(h){
  const sv = savedTotal(h), items = sorted();
  const g = items.find(i => i.p > sv) || null;
  const prev = items.filter(i => i.p <= sv).pop();
  const lo = prev ? prev.p : 0;
  const p = g ? Math.min(1, Math.max(0, (sv - lo) / (g.p - lo))) : 1;
  const left = g && h.perDay > 0 ? Math.ceil((g.p - sv) / h.perDay) : null;
  return {sv, g, p, left, pAbs: g ? sv / g.p : 1};
}

function renderHero(){
  const h = cur();
  if (!h){
    $('#hero').innerHTML = `<div class="empty"><h2>やめたいことを登録しましょう</h2><p>続けた日数と、浮いたお金で買えるものがここに表示されます。</p><button class="primary" style="background:#fff;color:var(--band)" data-act="addHabit">＋ 習慣を追加</button></div>`;
    return;
  }
  const ms = elapsed(h), d = Math.floor(ms / DAY), G = goalInfo(h);
  $('#hero').innerHTML = `<div class="hero">
    <div><h2>${esc(h.name)}をやめて</h2>
      <div class="days num" id="days">${d}<small>日</small></div>
      <div class="clock num" id="clock"></div></div>
    <div class="jar">${jarSvg(G.p)}<div class="lbl">${pic(G.g || sorted().pop())}</div></div>
    <div class="stats">
      <div><b class="num" id="sv">${yen(ms / DAY * h.perDay)}</b><span>今回浮いたお金</span></div>
      <div><b class="num" id="svt">${yen(G.sv)}</b><span>累計で浮いたお金</span></div>
      <div><b class="num">${yen(h.perDay * 365)}</b><span>1年続けると</span></div>
    </div>
    <div class="miles">${MILES.map(m => `<i class="${d >= m ? 'got' : ''}">${m >= 365 && m % 365 === 0 ? m/365 + '年' : m + '日'}</i>`).join('')}</div>
    ${h.sample ? '<p class="sample">これはサンプルです。「編集」で自分の内容に書き換えるか、削除してください。</p>' : ''}
    <div class="acts"><button data-act="editHabit">編集</button><button data-act="reset">リセット</button></div>
  </div>`;
  tick();
}

function tick(){
  const h = cur(), c = $('#clock'); if (!h || !c) return;
  const ms = elapsed(h), r = ms % DAY, d = Math.floor(ms / DAY);
  c.textContent = `${d}日 ${pad(Math.floor(r/3600000))}時間 ${pad(Math.floor(r/60000)%60)}分 ${pad(Math.floor(r/1000)%60)}秒`;
  if ($('#days').firstChild.textContent !== String(d)) return render();
  $('#sv').textContent = yen(ms / DAY * h.perDay);
  $('#svt').textContent = yen(savedTotal(h));
}

function renderMain(){
  const h = cur();
  if (!h){ $('#main').innerHTML = ''; return; }
  const G = goalInfo(h), sp = spentTotal(h), amt = view === 'saved' ? G.sv : sp;
  const items = sorted(), top = [...items].reverse().find(i => i.p <= amt);
  const hist = (h.history||[]).slice().reverse();
  const next = G.g ? `<div class="next">${pic(G.g)}<div>
      <p>次のごほうび</p><h3>${esc(G.g.n)}</h3>
      <div class="bar"><i style="width:${(G.pAbs*100).toFixed(1)}%"></i></div>
      <p><b class="num" style="color:var(--goldD)">${yen(G.sv)}</b> / ${yen(G.g.p)}　${G.left !== null ? `あと${G.left}日` : ''}</p>${buyBtn(G.g, 'sm')}</div></div>`
    : `<div class="next">${pic(items[items.length-1])}<div><p>ほしいものリスト</p><h3>${items.length ? '全部買えるくらい貯まりました' : 'ほしいものを追加しましょう'}</h3></div></div>`;
  const prize = top
    ? `<div class="prize">${pic(top)}<div><p>${view === 'saved' ? '浮いたお金で' : '使ってしまったお金で'}</p>
        <h3>${esc(top.n)}が${view === 'saved' ? '買えます' : '買えました'}</h3>
        <p class="x">${Math.floor(amt / top.p).toLocaleString('ja-JP')}個分</p>
        <div class="total num">${yen(amt)}</div>${view === 'saved' ? buyBtn(top) : ''}</div></div>`
    : `<div class="prize">${pic(items[0])}<div><p>${view === 'saved' ? '浮いたお金' : '使ってしまったお金'}</p>
        <h3>${view === 'saved' ? 'ここから貯まっていきます' : 'まだ少なめです'}</h3><div class="total num">${yen(amt)}</div></div></div>`;
  const note = view === 'saved'
    ? `${yen(h.perDay)}／日 × これまで続けたすべての日数（リセット前の期間もふくむ）`
    : `やめる前の合計 ${yen(+h.past||0)} ＋ リセット時に使った ${yen(sp - (+h.past||0))}`;
  const rows = items.length ? items.map(i => {
    const n = Math.floor(amt / i.p);
    if (n >= 1) return `<li>${pic(i)}<div><span class="nm">${esc(i.n)}</span><span class="pr">${yen(i.p)}</span>${buyBtn(i, 'tx')}</div><span class="ct num">×${n.toLocaleString('ja-JP')}</span></li>`;
    const pc = Math.min(100, amt / i.p * 100);
    return `<li class="no">${pic(i)}<div><span class="nm">${esc(i.n)}</span><span class="pr">${yen(i.p)}</span><div class="bar"><i style="width:${pc.toFixed(1)}%"></i></div></div><span class="ct">${Math.floor(pc)}%</span></li>`;
  }).join('') : '<li><span></span><span class="note">ほしいものを追加すると、ここに並びます。</span></li>';

  $('#main').innerHTML = `<div class="cols"><section>
    ${next}
    <div class="seg" role="tablist">
      <button role="tab" data-view="saved" class="${view==='saved'?'on':''}" aria-selected="${view==='saved'}">節約できたお金</button>
      <button role="tab" data-view="spent" class="${view==='spent'?'on':''}" aria-selected="${view==='spent'}">使ってしまったお金</button></div>
    ${prize}
    <div class="receipt"><ul class="rows">${rows}</ul><p class="note">${note}</p></div>
    ${hasAff() ? `<p class="disc"><span class="prb">PR</span>「PR」の付いたリンクは広告（アフィリエイトリンク）です。リンク先で購入されると、アプリの作者に紹介料が支払われることがあります。${typeof SHOP !== 'undefined' && SHOP.amazonTag ? 'Amazonのアソシエイトとして、当アプリは適格販売により収入を得ています。' : ''}</p>` : ''}
  </section>
  <aside class="side">
    <div class="panel"><h3>ほしいものリスト</h3>
      <p class="note" style="margin-top:0">タップで編集。写真やイラストを付けると、ごほうびがイメージしやすくなります。</p>
      <div class="grid">${items.map(i => `<button data-item="${esc(i.id)}">${pic(i)}<span>${esc(i.n)}<br><span class="pr">${yen(i.p)}</span></span></button>`).join('')}
        <button class="addcard" data-act="addItem"><b>＋</b>追加</button></div>
      <p style="margin:12px 0 0"><button class="ghost small" data-act="itemsReset">初期リストに戻す</button></p>
    </div>
    <div class="panel"><h3>記録</h3><dl class="kv">
      <dt>やめた日時</dt><dd>${fmtDate(h.start)} ${pad(new Date(h.start).getHours())}:${pad(new Date(h.start).getMinutes())}</dd>
      <dt>最長記録</dt><dd class="num">${Math.floor(best(h) / DAY)}日</dd>
      <dt>リセット回数</dt><dd>${hist.length}回</dd>
      <dt>1か月続けると</dt><dd>${yen(h.perDay * 30.4375)}</dd>
      <dt>10年続けると</dt><dd>${yen(h.perDay * 3652.5)}</dd></dl></div>
    <div class="panel"><h3>これまでの挑戦</h3>
      ${hist.length ? `<ul class="hist">${hist.map(x => `<li><span>${fmtDate(x.start)}〜${fmtDate(x.end)}　<b>${Math.floor((x.end - x.start) / DAY)}日</b>${x.memo ? `<br><small>${esc(x.memo)}</small>` : ''}</span><span>${x.spent ? yen(x.spent) : ''}</span></li>`).join('')}</ul>`
        : '<p class="note" style="margin:0">リセットはまだありません。いい調子です。</p>'}</div>
  </aside></div>`;
}

function render(){ renderTabs(); renderHero(); renderMain(); }
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }

// ---- 習慣の編集 ----
let editing = null;
$('#presets').innerHTML = PRESETS.map((p,i) => `<button type="button" data-pre="${i}">${esc(p.name)}</button>`).join('');
function openHabit(h){
  editing = h || null;
  $('#dEditT').textContent = h ? '習慣を編集' : '習慣を追加';
  $('#presets').hidden = !!h; $('#eDel').hidden = !h;
  $('#eName').value = h ? h.name : '';
  $('#eStart').value = toLocalInput(h ? h.start : Date.now());
  $('#eCost').value = h ? Math.round(h.perDay) : '';
  $('#eUnit').value = '1';
  $('#ePast').value = h && h.past ? h.past : '';
  $('#dEdit').showModal();
}
$('#presets').addEventListener('click', e => {
  const b = e.target.closest('[data-pre]'); if (!b) return;
  const p = PRESETS[b.dataset.pre];
  $('#eName').value = p.name; $('#eCost').value = p.cost; $('#eUnit').value = String(p.unit);
});
$('#fEdit').addEventListener('submit', e => {
  e.preventDefault();
  const start = new Date($('#eStart').value).getTime(); if (!isFinite(start)) return;
  const data = { name: $('#eName').value.trim() || 'やめたいこと', start: Math.min(start, Date.now()),
    perDay: (+$('#eCost').value||0) / (+$('#eUnit').value||1), past: +$('#ePast').value||0 };
  if (editing){ Object.assign(editing, data); delete editing.sample; }
  else { const h = {id:uid(), history:[], ...data}; S.habits.push(h); S.sel = h.id; }
  $('#dEdit').close(); save(); render(); toast('保存しました');
});
$('#eDel').addEventListener('click', () => {
  const h = editing; $('#dEdit').close();
  confirmDel(`「${h.name}」を削除しますか？`, '記録もすべて消えます。元に戻せません。', () => {
    S.habits = S.habits.filter(x => x !== h); S.sel = S.habits[0] && S.habits[0].id; save(); render(); toast('削除しました');
  });
});

// ---- 確認ダイアログ ----
let onConfirm = null;
function confirmDel(title, msg, fn){ $('#cTitle').textContent = title; $('#cMsg').textContent = msg; onConfirm = fn; $('#dConfirm').showModal(); }
$('#fConfirm').addEventListener('submit', e => { e.preventDefault(); $('#dConfirm').close(); if (onConfirm) onConfirm(); onConfirm = null; });

// ---- リセット ----
$('#fReset').addEventListener('submit', e => {
  e.preventDefault();
  const h = cur(), now = Date.now();
  (h.history ||= []).push({start:h.start, end:now, spent:+$('#rAmt').value||0, memo:$('#rMemo').value.trim()});
  h.start = now; delete h.sample;
  $('#dReset').close(); save(); render(); toast('また今日から。記録は残っています');
});

// ---- ほしいものの編集 ----
let itemEd = null, draft = null; // draft: {art, blob, removePhoto}
$('#artpick').innerHTML = Object.entries(ART).map(([k,a]) => `<button type="button" data-art="${k}" aria-label="${esc(a.label)}">${pic({art:k})}<small>${esc(a.label)}</small></button>`).join('');
function draftPic(){
  if (draft.blob) return `<span class="pic"><img src="${draft.previewUrl}" alt=""></span>`;
  if (!draft.removePhoto && itemEd && itemEd.photo && urls[itemEd.id]) return pic(itemEd);
  return pic({art: draft.art});
}
function paintDraft(){
  $('#iPrev').innerHTML = draftPic();
  const usingPhoto = !!draft.blob || (!draft.removePhoto && itemEd && itemEd.photo);
  $('#iNoPhoto').hidden = !usingPhoto;
  for (const b of $('#artpick').children) b.classList.toggle('on', !usingPhoto && b.dataset.art === draft.art);
}
function openItem(i){
  itemEd = i || null;
  draft = { art: i ? (i.art || 'gift') : 'gift', blob: null, removePhoto: false };
  $('#dItemT').textContent = i ? 'ほしいものを編集' : 'ほしいものを追加';
  $('#iDel').hidden = !i;
  $('#iName').value = i ? i.n : ''; $('#iPrice').value = i ? i.p : '';
  $('#iUrl').value = i && i.url ? i.url : '';
  const L = i && !i.url ? linkOf(i) : null;
  $('#iUrlNote').textContent = L ? `空欄のときは、おすすめリンク（PR）を表示します。` : '入れておくと「商品ページを見る」ボタンが出ます。';
  $('#iFile').value = '';
  paintDraft(); $('#dItem').showModal();
}
$('#artpick').addEventListener('click', e => {
  const b = e.target.closest('[data-art]'); if (!b) return;
  draft.art = b.dataset.art; draft.blob = null; draft.removePhoto = true; paintDraft();
});
$('#iNoPhoto').addEventListener('click', () => { draft.blob = null; draft.removePhoto = true; paintDraft(); });
$('#iFile').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try {
    draft.blob = await shrink(f);
    if (draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
    draft.previewUrl = URL.createObjectURL(draft.blob); draft.removePhoto = false; paintDraft();
  } catch(err) { toast(err.message); }
});
$('#fItem').addEventListener('submit', async e => {
  e.preventDefault();
  const n = $('#iName').value.trim(), p = Math.round(+$('#iPrice').value);
  if (!n || !(p > 0)) return;
  const rawUrl = $('#iUrl').value.trim(), url = rawUrl ? safeUrl(rawUrl) : '';
  if (rawUrl && !url) { toast('URLは https:// から始まる形で入れてください'); $('#iUrl').focus(); return; }
  const it = itemEd || {id: uid(), photo:false};
  Object.assign(it, {n, p, art: draft.art, url});
  try {
    if (draft.blob){ await Photos.put(it.id, draft.blob); if (urls[it.id]) URL.revokeObjectURL(urls[it.id]); urls[it.id] = URL.createObjectURL(draft.blob); it.photo = true; }
    else if (draft.removePhoto && it.photo){ await Photos.del(it.id); if (urls[it.id]) URL.revokeObjectURL(urls[it.id]); delete urls[it.id]; it.photo = false; }
  } catch(err) { toast('写真を保存できませんでした'); }
  if (!itemEd) S.items.push(it);
  $('#dItem').close(); save(); render(); toast(itemEd ? '保存しました' : `${n}を追加しました`);
});
$('#iDel').addEventListener('click', () => {
  const it = itemEd; $('#dItem').close();
  confirmDel(`「${it.n}」を削除しますか？`, 'ほしいものリストから消えます。', () => {
    S.items = S.items.filter(x => x !== it); if (it.photo) Photos.del(it.id).catch(()=>{});
    save(); render();
  });
});

// ---- バックアップ ----
const blobToDataURL = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
$('#expBtn').addEventListener('click', async () => {
  const photos = {};
  for (const i of S.items) if (i.photo) { try { const b = await Photos.get(i.id); if (b) photos[i.id] = await blobToDataURL(b); } catch(e) {} }
  const blob = new Blob([JSON.stringify({app:'habit-counter', v:1, at:Date.now(), state:S, photos})], {type:'application/json'});
  const d = new Date(), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `やめたい習慣カウンター_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('書き出しました');
});
$('#impFile').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'habit-counter' || !valid(data.state)) throw new Error();
    for (const [id, du] of Object.entries(data.photos || {})) {
      if (typeof du === 'string' && du.startsWith('data:image/')) await Photos.put(id, await (await fetch(du)).blob());
    }
    for (const k in urls) { URL.revokeObjectURL(urls[k]); delete urls[k]; }
    S = data.state; save(); await loadPhotos(); render();
    $('#dMenu').close(); toast('読み込みました');
  } catch(err) { toast('このファイルは読み込めませんでした'); }
  e.target.value = '';
});

// ---- 操作 ----
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) return t.closest('dialog').close();
  if (t.dataset.tab){ S.sel = t.dataset.tab; save(); render(); return; }
  if (t.dataset.view){ view = t.dataset.view; renderMain(); return; }
  if (t.dataset.item){ openItem(S.items.find(i => i.id === t.dataset.item)); return; }
  switch (t.dataset.act || t.id){
    case 'addHabit': openHabit(null); break;
    case 'editHabit': openHabit(cur()); break;
    case 'addItem': openItem(null); break;
    case 'menuBtn': $('#dMenu').showModal(); break;
    case 'reset': {
      const h = cur();
      $('#rMsg').textContent = `今の記録は ${Math.floor(elapsed(h) / DAY)}日 です。リセットしても過去の記録と節約額は残ります。`;
      $('#rAmt').value = ''; $('#rMemo').value = ''; $('#dReset').showModal(); break;
    }
    case 'itemsReset':
      confirmDel('初期リストに戻しますか？', '追加したものと写真は消えます。', () => {
        for (const i of S.items) if (i.photo) Photos.del(i.id).catch(()=>{});
        S.items = defaultItems(); save(); render();
      });
      break;
  }
});
// ダイアログの外側タップで閉じる
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

render();
loadPhotos().then(render);
setInterval(tick, 1000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
}
