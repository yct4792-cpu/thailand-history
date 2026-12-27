{
const NOW = new Date().getFullYear();
const TODAY = new Date().toISOString().slice(0, 10);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
const EN = window.EN || {};
const IN_CLAUDE = /claude|anthropic/i.test(location.hostname) || location.protocol === 'about:' || location.protocol === 'blob:';

// ===== 语言：zh 中文 / bi 中英对照 / en English =====
let LANG = 'zh';
try { const s = localStorage.getItem('th-lang'); if (['zh', 'bi', 'en'].includes(s)) LANG = s; } catch (e) {}
const T = (zh, en) => LANG === 'en' ? (en ?? zh) : zh;
const NB = (zh, en) => LANG === 'zh' || !en ? esc(zh) : LANG === 'en' ? esc(en) : esc(zh) + ` <span class="en">${esc(en)}</span>`;
const PN = (zh, en) => LANG === 'en' && en ? en : zh;
const DESC = (zh, en) => LANG === 'zh' || !en ? `<p>${esc(zh)}</p>` : LANG === 'en' ? `<p>${esc(en)}</p>` : `<p>${esc(zh)}</p><p class="enp">${esc(en)}</p>`;
const DT = (zh, en) => LANG === 'en' && en ? en : zh;

const G = Object.fromEntries(GROUPS.map(g => [g.id, g]));
const D = Object.fromEntries(PER.map(d => [d.id, d]));
const col = d => d.c || G[d.g].c;
for (const d of PER) d.E = (EN.PER || {})[d.id] || {};
const gN = g => NB(g.n, (EN.GROUPS || {})[g.id]);
const pT = d => PN(d.n, d.E.n), pF = d => PN(d.full, d.E.full);

// 年份
const fy = (y, ap) => {
  if (y == null) return '—';
  if (LANG === 'en') { if (y <= -10000) return 'c. ' + (-y).toLocaleString('en') + ' BC'; return (ap ? 'c. ' : '') + (y < 0 ? (-y) + ' BC' : String(y)); }
  if (y <= -10000) return '约前' + (-y / 10000) + '万';
  return (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
};
const span = (s, e, ap, present) => {
  if (s == null && e == null) return T('年代不详', 'date unknown');
  const a = fy(s, ap), b = e == null ? (present ? T('今', 'present') : '—') : fy(e, ap && e < 0);
  return s === e ? a : a + '—' + b.replace(/^约|^c\. /, '');
};
const life = (b, d) => b == null && d == null ? T('不详', 'unknown') : b == null ? (LANG === 'en' ? 'd. ' + fy(d) : '卒于' + fy(d)) : d == null && b != null ? (LANG === 'en' ? 'b. ' + fy(b) : fy(b) + '年生') : fy(b) + '—' + fy(d);
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const nYrs = n => LANG === 'en' ? (n >= 10000 ? 'c. ' + Math.round(n / 1000).toLocaleString('en') + ',000' : String(n)) + ' yrs' : (n >= 10000 ? '约' + Math.round(n / 10000) + '万' : String(n)) + '年';

const apYrs = (d, n) => (d.approx && LANG !== 'en' && n < 10000 ? '约' : '') + nYrs(n);

// 阶段
const KR = Object.fromEntries(PER.map(d => [d.id, [d.g]]));
const KN = Object.fromEntries(GROUPS.map(g => [g.id, [g.n, (EN.GROUPS || {})[g.id]]]));
const kN = k => T(...KN[k]);

// 君主
const RL = [];
for (const d of PER) (RUL[d.id] || []).forEach((r, k) => { const E = ((EN.RUL || {})[d.id] || [])[k] || [];
  RL.push({i: RL.length, k, p: d.id, t: r[0], en: r[1], s: r[2], e: r[3], note: r[4], ap: !!r[5], q: r[6] || r[0], b: r[7], dd: r[8], te: E[0] || r[1], ne: E[1]}); });
const byPer = id => RL.filter(r => r.p === id);
const reign = r => (r.s == null ? null : yrs(r.s, r.e));
const reignTxt = r => { const n = reign(r); return n == null ? '' : LANG === 'en' ? (n === 0 ? '<1 yr' : n + ' yrs') : (n === 0 ? '不足1年' : n + '年'); };
const short = t => t.replace(/（.*?）|\s*\(.*?\)/g, '');
const rT = r => PN(r.t, r.te), rS = r => short(rT(r));
const realRL = RL.filter(r => r.s != null);
const near = (p, q) => p === q || (KR[p] || []).some(k => (KR[q] || []).includes(k)) || (KR[p] || []).includes('all') || (KR[q] || []).includes('all');
const rulersAt = (a, b, p) => realRL.filter(r => r.s <= b && (r.e ?? NOW) >= a && (!p || near(r.p, p)));
const byEn = new Map(); for (const r of RL) if (!byEn.has(r.en)) byEn.set(r.en, r);

// 总理与总统
const PARTY_EN = EN.PARTIES || {};
const dayN = s => Math.floor(Date.parse(s) / 864e5);
const PMS = PM.map((p, i) => {
  const terms = p[4].map(([a, b]) => ({a, b: b || TODAY, cur: !b}));
  const days = terms.reduce((t, x) => t + dayN(x.b) - dayN(x.a), 0);
  return {i, no: p[0], n: p[1], en: p[2], pt: p[3], terms, days, b: p[5], dd: p[6], note: p[7], ne: (EN.PM || [])[i], q: p[8] || p[1], s: +terms[0].a.slice(0, 4), e: +terms[terms.length - 1].b.slice(0, 4), cur: terms.some(x => x.cur)};
});
const PR = PRES.map((p, i) => ({i, no: p[0], n: p[1], en: p[2], a: p[3], b: p[4] || TODAY, cur: !p[4], born: p[5], dd: p[6], note: p[7], ne: (EN.PRES || [])[i], q: p[8] || p[1], s: +p[3].slice(0, 4), e: +(p[4] || TODAY).slice(0, 4)}));
const pmEn = new Map(PMS.map(p => [p.en, p]));
const termList = PMS.flatMap(p => p.terms.map(t => ({p, ...t}))).sort((x, y) => x.a.localeCompare(y.a));
const pmAt = (a, b) => PMS.filter(p => p.terms.some(t => +t.a.slice(0, 4) <= b && +t.b.slice(0, 4) >= a));
const prAt = (a, b) => PR.filter(p => p.s <= b && p.e >= a);
const ptN = k => T(PARTIES[k]?.n || k, PARTY_EN[k] || k), ptC = k => PARTIES[k]?.c || '#777';
const pmN = p => PN(p.n, p.en), pmS = p => PN(p.n.replace(/（.*?）/, ''), p.en);
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const dTxt = d => { const y = d / 365.25; return LANG === 'en' ? (y >= 1 ? y.toFixed(1) + ' yrs' : d + ' days') : (y >= 1 ? y.toFixed(1) + '年' : d + '天'); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fdate = s => { const [y, m, d] = s.split('-'); return LANG === 'en' ? `${+d} ${MON[m - 1]} ${y}` : `${y}年${+m}月${+d}日`; };

// 事件、法律、人物、世界、故事
const EV = EVT.map((e, i) => { const E = (EN.EVT || [])[i] || []; return {i, s: e[0], e: e[1], t: e[2], p: e[3], c: e[4], d: e[5], q: e[6] || e[2], pl: e[7], te: E[0], de: E[1]}; }).sort((a, b) => a.s - b.s || a.i - b.i);
const EVi = Object.fromEntries(EV.map(e => [e.i, e]));
const evYear = e => e.e ? span(e.s, e.e, e.s < -600) : fy(e.s, e.s < -500);
const eT = e => PN(e.t, e.te);
const cat = c => T(c, (EN.CATS || {})[c]);
const LW = LAWS.map((l, i) => ({i, y: l[0], t: l[1], en: l[2], c: l[3], p: l[4], d: l[5], q: l[6] || l[1], de: (EN.LAWS || [])[i]}));
const lT = l => PN(l.t, l.en), lcat = c => T(c, (EN.LAWCATS || {})[c]);
const PP = PEOPLE.map((h, i) => ({i, n: h[0], en: h[1], b: h[2], dd: h[3], c: h[4], p: h[5], d: h[6], q: h[7] || h[0], de: (EN.PEOPLE || [])[i]}));
const hN = h => PN(h.n, h.en), hcat = c => T(c, (EN.PCATS || {})[c]);
const ppEn = new Map(PP.map(h => [h.en, h]));
const WD = WORLD.map((w, i) => ({i, y: w[0], r: w[1], t: w[2], q: w[3] || w[2], te: (EN.WORLD || [])[i]}));
const wreg = r => T(r, (EN.WREG || {})[r]);
const ST = (window.STORIES || []).slice().sort((a, b) => a.y - b.y);
const STi = Object.fromEntries(ST.map(s => [s.id, s]));
const MD = window.MEDIA || [];
const GR = window.GRAPHS || [];

// 同期中国
const CNEN = {'三皇五帝（传说时代）':'Three Sovereigns and Five Emperors (legend)','夏朝':'Xia','商朝（殷）':'Shang','西周':'Western Zhou','东周':'Eastern Zhou','秦朝':'Qin','西汉（前汉）':'Western Han','新朝':'Xin','东汉（后汉）':'Eastern Han','三国·魏':'Cao Wei','西晋':'Western Jin','东晋':'Eastern Jin','南朝·宋':'Liu Song','南朝·齐':'Southern Qi','南朝·梁':'Liang','南朝·陈':'Chen','隋朝':'Sui','唐朝（含武周）':'Tang','五代·后梁':'Later Liang','五代·后唐':'Later Tang','五代·后晋':'Later Jin','五代·后汉':'Later Han','五代·后周':'Later Zhou','北宋':'Northern Song','南宋':'Southern Song','元朝（含大蒙古国）':'Yuan','明朝':'Ming','清朝（含后金）':'Qing','中华民国（大陆时期）':'Republic of China','中华人民共和国':"People's Republic of China",'三国·蜀（汉）':'Shu Han','三国·吴':'Eastern Wu','北朝·北魏':'Northern Wei','辽朝（契丹）':'Liao','金朝（女真）':'Jin (Jurchen)','西夏（大夏）':'Western Xia'};
const cnDyn = y => CN_DYN.filter(d => d[1] <= y && (d[2] ?? NOW + 1) > y);
const cnName = n => NB(n, CNEN[n]);
const cnBox = (a, b) => {
  const y = Math.round((a + b) / 2), ds = [...new Map([a, y, b].flatMap(cnDyn).map(d => [d[0], d])).values()];
  let h = `<div class="cn"><div class="cnh">${T('同期中国', 'China at the time')}</div>`;
  if (!ds.length) h += `<div>${a < -2070 ? T('中国处于新石器时代或传说时代（仰韶、龙山等文化）', 'China was in the Neolithic / legendary age (Yangshao, Longshan cultures)') : '—'}</div>`;
  else h += `<div>${ds.map(d => `<a href="${wikiUrl('zh', d[0].replace(/（.*?）/, ''))}" target="_blank" rel="noopener">${cnName(d[0])}</a><span class="small">（${esc(span(d[1], d[2], d[1] < -1000, d[2] == null))}）</span>`).join(T('、', ', '))}</div>`;
  const es = CN_EMP.filter(r => r[2] <= b && (r[3] ?? NOW) >= a);
  if (es.length && b - a <= 120 && LANG !== 'en') h += `<div class="small" style="margin-top:4px">当时中国君主／领导人：${es.slice(0, 8).map(r => { const n = /[帝王汗宗祖]/.test(r[0].slice(-1)) || r[0].length < 6 ? r[0] : r[1]; return esc(n.startsWith(r[4]) || n.startsWith(r[4].slice(-1)) ? n : r[4] + n); }).join('、')}${es.length > 8 ? '等' : ''}</div>`;
  return h + '</div>';
};
const worldIn = (a, b, n) => { const w = WD.filter(x => x.y >= a && x.y <= b); if (!n || w.length <= n) return w; const st = (w.length - 1) / (n - 1); return Array.from({length: n}, (_, k) => w[Math.round(k * st)]); };
const wItem = (x, cls) => `<button type="button" class="${cls || 'wi'}" data-wl="${LANG === 'en' ? 'en' : 'zh'}" data-wt="${esc(LANG === 'en' ? (x.te || x.q) : x.q)}"><b>${esc(fy(x.y))}</b><span class="tag r${WREG.indexOf(x.r)}">${esc(wreg(x.r))}</span>${NB(x.t, x.te)}</button>`;
const worldBox = (a, b, n) => { const w = worldIn(a, b, n); return w.length ? `<h3>${T('同期中国与世界', 'China and the world at the time')}</h3><div class="wl">${w.map(x => wItem(x)).join('')}</div>` : ''; };

// ===== 链接与“在弹窗里阅读” =====
const wikiUrl = (l, q) => `https://${l}.wikipedia.org/${l === 'zh' ? 'zh-cn' : 'wiki'}/Special:Search?search=${enc(q)}&go=Go`;
const brit = q => 'https://www.britannica.com/search?query=' + enc(q);
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + enc(q);
const links = (zh, en, extra) => `<div class="links">
<button type="button" class="rd" data-wl="zh" data-wt="${esc(zh)}">${T('在这里读中文维基', '中文维基 (in page)')}</button>
${en ? `<button type="button" class="rd" data-wl="en" data-wt="${esc(en)}">${T('在这里读英文维基', 'Read English Wikipedia here')}</button>` : ''}</div>
<div class="links small2"><a class="alt" href="${wikiUrl('zh', zh)}" target="_blank" rel="noopener">中文维基 ↗</a>${en ? `<a class="alt" href="${wikiUrl('en', en)}" target="_blank" rel="noopener">English Wikipedia ↗</a><a class="alt" href="${brit(en)}" target="_blank" rel="noopener">${T('大英百科', 'Britannica')} ↗</a><a class="alt" href="${ytSearch(en + ' history')}" target="_blank" rel="noopener">${T('YouTube 搜索', 'YouTube search')} ↗</a>` : ''}${extra || ''}</div>`;
const vidBlock = v => IN_CLAUDE
  ? `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="small">${esc(v[2])} · ${esc(v[3])}</div><a class="btn" href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 观看', 'Watch on YouTube')} ↗</a></div>`
  : `<div class="vid"><div class="vcap">▶ ${NB(v[4], v[2])}</div><div class="vbox" data-vid="${esc(v[1])}"><button type="button" class="vplay">${T('点击播放视频', 'Play video')}</button></div><div class="small">${esc(v[2])} · ${esc(v[3])} · <a href="https://www.youtube.com/watch?v=${esc(v[1])}" target="_blank" rel="noopener">${T('在 YouTube 打开', 'Open on YouTube')} ↗</a></div></div>`;
const vids = (list, n) => list.length ? `<h3>${T('视频', 'Videos')}（${list.length}）</h3>${list.slice(0, n || 9).map(vidBlock).join('')}` : '';
const picBlock = (q, l) => q ? `<div class="pics" data-pq="${esc(q)}" data-pl="${l || 'en'}"></div>` : '';

const wcache = new Map();
const wfetch = async url => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(url, {signal: c.signal}); if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(t); } };
const api = l => `https://${l}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
const resolveTitle = async (l, q) => {
  const k = 't|' + l + '|' + q; if (wcache.has(k)) return wcache.get(k);
  let j = await wfetch(api(l) + '&action=query&redirects=1&titles=' + enc(q));
  const p = j.query && j.query.pages && j.query.pages[0];
  let title = p && !p.missing && !p.invalid ? p.title : null;
  if (!title) { j = await wfetch(api(l) + '&action=query&list=search&srlimit=1&srsearch=' + enc(q)); title = j.query && j.query.search && j.query.search[0] && j.query.search[0].title; }
  wcache.set(k, title || null); return title || null;
};
const SKIPNS = /^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|主题|讨论|用户)[:：]/i;
const cleanHtml = (html, l) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,noscript,.mw-editsection,.navbox,.vertical-navbox,.sistersitebox,.metadata,.ambox,.mbox-small,sup.reference,.mw-references-wrap,.reflist,.references,.mw-empty-elt,.noprint,.portalbox,.authority-control').forEach(n => n.remove());
  doc.querySelectorAll('*').forEach(n => { for (const a of [...n.attributes]) { const nm = a.name.toLowerCase(); if (nm.startsWith('on') || nm === 'style' || nm === 'srcset' || nm === 'id') n.removeAttribute(a.name); } });
  doc.querySelectorAll('img').forEach(im => { let s = im.getAttribute('src') || ''; if (s.startsWith('//')) s = 'https:' + s; if (!/^https:\/\/upload\.wikimedia\.org\//.test(s)) { im.remove(); return; } im.setAttribute('src', s); im.setAttribute('loading', 'lazy'); im.removeAttribute('width'); im.removeAttribute('height'); });
  doc.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || '';
    let t = ''; try { t = h.startsWith('/wiki/') ? decodeURIComponent(h.slice(6).split('#')[0]).replace(/_/g, ' ') : ''; } catch (e) { t = ''; }
    if (t && !SKIPNS.test(t)) { a.setAttribute('data-wl', l); a.setAttribute('data-wt', t); a.setAttribute('href', '#'); a.setAttribute('class', 'wl'); }
    else if (/^https?:\/\//.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
    else a.removeAttribute('href'); });
  doc.querySelectorAll('table').forEach(t => { const w = doc.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.appendChild(t); });
  return doc.body.innerHTML;
};
const loadArticle = async (l, q) => {
  const title = await resolveTitle(l, q); if (!title) throw new Error('notfound');
  const k = 'a|' + l + '|' + title; if (wcache.has(k)) return wcache.get(k);
  const j = await wfetch(api(l) + '&action=parse&prop=text&redirects=1&disableeditsection=1&disablelimitreport=1' + (l === 'zh' ? '&variant=zh-cn&uselang=zh-cn' : '') + '&page=' + enc(title));
  if (!j.parse) throw new Error('parse');
  const res = {title: j.parse.title, html: cleanHtml(j.parse.text, l)}; wcache.set(k, res); return res;
};
const BADIMG = /flag|icon|logo|symbol|commons-|wiki|coat of arms|seal of|locator|signature|question|edit-|ambox|crystal|portal|disambig|\.svg/i;
const loadPics = async box => {
  const q = box.dataset.pq, l = box.dataset.pl || 'en';
  try {
    const title = await resolveTitle(l, q); if (!title) { box.remove(); return; }
    const j = await wfetch(api(l) + '&action=query&redirects=1&generator=images&gimlimit=40&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&titles=' + enc(title));
    const ps = ((j.query && j.query.pages) || []).filter(p => p.imageinfo && /jpeg|png|webp/.test(p.imageinfo[0].mime) && !BADIMG.test(p.title)).slice(0, 10);
    if (!ps.length) { box.remove(); return; }
    box.innerHTML = `<h3>${T('图片（来自维基共享资源）', 'Pictures (Wikimedia Commons)')}</h3><div class="gal">${ps.map(p => { const ii = p.imageinfo[0], cap = p.title.replace(/^(File|文件):/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ');
      return `<button type="button" class="gimg" data-img="${esc(ii.url)}" data-imgt="${esc(cap)}" data-imgp="${esc(ii.descriptionurl)}"><img src="${esc(ii.thumburl)}" alt="${esc(cap)}" loading="lazy"></button>`; }).join('')}</div><p class="small">${T('点图片可放大。图片版权归各自作者，放大后可点开查看许可。', 'Tap a picture to enlarge. Each picture belongs to its author; open the file page for its licence.')}</p>`;
    box.querySelectorAll('img').forEach(im => { im.onerror = () => im.parentElement.remove(); });
  } catch (e) { box.remove(); }
};

// ===== 主题 =====
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? T('浅色', 'Light') : T('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('th-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
let dark0 = false; try { dark0 = localStorage.getItem('th-theme') === 'dark'; } catch (e) {}
setTheme(dark0);
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 标签 =====
const VIEWS = [...$('tabs').children].map(b => b.dataset.v);
let curView = 'overview', gw = 0;
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  curView = v;
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { const on = b.dataset.v === v; b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') { gw = 0; drawGantt(); }
  if (v === 'map') drawMap();
  if (v === 'graphs') drawGraph();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

// ===== 静态文字 =====
const applyStatic = () => {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-en]').forEach(el => { if (el.dataset.zh == null) el.dataset.zh = el.textContent; el.textContent = LANG === 'en' ? el.dataset.en : el.dataset.zh; });
  document.querySelectorAll('[data-ph-en]').forEach(el => { if (el.dataset.phZh == null) el.dataset.phZh = el.placeholder; el.placeholder = LANG === 'en' ? el.dataset.phEn : el.dataset.phZh; });
  document.title = T('泰国历代全史', 'A Complete History of Thailand');
  for (const b of $('langs').children) b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
};

// ===== 总览 =====
const LINE = ['banchiang', 'funan', 'dvaravati', 'khmer', 'sukhothai', 'lanna', 'uthong', 'suphan', 'sukhodynasty', 'prasat', 'banphlu', 'thonburi', 'earlybkk', 'reform', 'lateabs', 'ppl', 'sarit', 'swing', 'reform97', 'color', 'ncpo', 'now'];
const drawOverview = () => {
  $('ribbon').innerHTML = LINE.map(id => { const d = D[id]; const n = yrs(d.s, d.e);
    return `<button type="button" data-d="${id}" style="background:${col(d)};flex:${Math.sqrt(n).toFixed(2)} 1 0" aria-label="${esc(pF(d))}"><b>${esc(pT(d))}</b><i>${esc(fy(d.s, d.approx))}</i></button>`; }).join('');
  $('legend').innerHTML = GROUPS.map(g => `<span style="--c:${g.c}">${gN(g)}</span>`).join('');
  const SL = [[PER.length, '个时期与王朝', 'periods & dynasties'], [RL.length, '位君主', 'monarchs & rulers'], [PMS.filter(p => p.no).length, '位总理', 'prime ministers'], [EV.length, '件历史大事', 'events'], [ST.length, '个历史故事', 'stories'], [LW.length, '部法律与改革', 'laws & reforms'], [PP.length, '位历史名人', 'famous people'], [GR.length, '张人物关系图', 'relationship charts']];
  $('stats').innerHTML = SL.map(([a, z, e]) => `<div class="stat"><b>${a}</b><span>${T(z, e)}</span></div>`).join('');
  const curP = PMS.find(p => p.cur), curK = RL.find(r => r.p === 'now' && r.e == null);
  $('today').innerHTML = `<h3>${T('今日泰国', 'Thailand today')}</h3><div class="facts">
<div><span>${T('国名', 'Country')}</span>${NB('泰王国', 'Kingdom of Thailand')}</div><div><span>${T('首都', 'Capital')}</span>${NB('曼谷', 'Bangkok')}</div>
<div><span>${T('国王（国家元首）', 'King (head of state)')}</span><button type="button" class="lnk" data-r="${curK.i}">${NB('拉玛十世', 'King Rama X')}</button>（${T('2016年起', 'since 2016')}）</div>
<div><span>${T('总理', 'Prime Minister')}</span><button type="button" class="lnk" data-p="${curP.i}">${NB(curP.n, curP.en)}</button>（${esc(ptN(curP.pt))}，${T('2025年9月起', 'since Sept 2025')}）</div>
<div><span>${T('下议院议长', 'Speaker of the House')}</span>${NB('梭蓬·沙仑', 'Sophon Saram')}</div><div><span>${T('行政区划', 'Divisions')}</span>${T('76个府和曼谷', '76 provinces and Bangkok')}</div></div>
<p class="small">${T('现任职务核对于2026年12月27日。', 'Office-holders checked 27 December 2026.')}</p>`;
  $('groups').innerHTML = GROUPS.map(g => { const ds = PER.filter(d => d.g === g.id);
    const s = Math.min(...ds.map(d => d.s)), e = ds.some(d => d.e == null) ? null : Math.max(...ds.map(d => d.e));
    const nr = RL.filter(r => D[r.p].g === g.id).length, ne = EV.filter(x => D[x.p].g === g.id).length;
    return `<div class="gcard" style="--c:${g.c}"><h4>${gN(g)}</h4><div class="small">${esc(span(s, e, g.id === 'pre', true))} · ${T(`${ds.length}个时期 · ${nr ? nr + '位统治者 · ' : ''}${ne}件大事`, `${ds.length} periods · ${nr ? nr + ' rulers · ' : ''}${ne} events`)}</div><div class="chips">${ds.map(d => `<button type="button" class="chip" data-d="${d.id}">${esc(pT(d))}</button>`).join('')}</div></div>`; }).join('');
  $('ovStories').innerHTML = ST.map(s => `<button type="button" class="chip" data-s="${s.id}">${esc(fy(s.y, s.y < 0))} ${esc(PN(s.zh, s.en))}</button>`).join('');
};
// ===== 时间轴 =====
const SEG = [[-35000, -2000, .0012], [-2000, 600, .06], [600, 1238, .32], [1238, 1782, .8], [1782, 1932, 1.3], [1932, NOW + 1, 4.2]];
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
const REG = [[['中部与全国主线', 'Central line'], 'forager banchiang funan dvaravati lavo khmer sukhothai uthong suphan sukhodynasty prasat banphlu thonburi earlybkk reform lateabs ppl sarit swing reform97 color ncpo now'], [['北部', 'North'], 'hariphun lanna burmalanna chiangmai'], [['南部', 'South'], 'srivijaya pattani']];
const LANES = [];
for (const [n, ids] of REG) { const cols = [];
  for (const d of ids.split(' ').map(i => D[i]).sort((a, b) => a.s - b.s)) { const top = Y(d.s), bot = Math.max(top + 17, Y(d.e ?? NOW + 1)); let c = cols.find(x => x.bot <= top + .5); if (!c) { c = {bot: 0, ids: []}; cols.push(c); } c.bot = bot; c.ids.push(d.id); }
  cols.forEach((c, k) => LANES.push({n: k ? null : n, w: cols.length, ids: c.ids})); }
const TICKS = [-35000, -2000, -500, 600, 1000, 1238, 1351, 1569, 1767, 1855, 1932, 1973, 2000, 2026];
const drawGantt = () => {
  const g = $('gantt'); g.style.minWidth = (62 + LANES.length * 58) + 'px'; const W = g.clientWidth; if (!W || W === gw) return; gw = W;
  const ax = 62, lw = (W - ax) / LANES.length, top0 = 34, H = Y(NOW + 1) + top0 + 24;
  g.style.height = H + 'px';
  let h = LANES.map((l, k) => l.n ? `<div class="lh" style="left:${(ax + k * lw).toFixed(1)}px;width:${(l.w * lw - 3).toFixed(1)}px">${esc(T(...l.n))}</div>` : '').join('');
  h += TICKS.map(t => `<div class="tick" style="top:${(Y(t) + top0).toFixed(1)}px"><span>${esc(fy(t))}</span></div>`).join('');
  LANES.forEach((l, k) => { for (const id of l.ids) { const d = D[id];
    const top = Y(d.s) + top0, ht = Math.max(16, Y(d.e ?? NOW + 1) + top0 - top), tiny = ht < 36;
    h += `<button type="button" class="bar${d.period ? ' period' : ''}${tiny ? ' tiny' : ''}" data-d="${d.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(ax + k * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${col(d)}" aria-label="${esc(pF(d) + ' ' + span(d.s, d.e, d.approx, d.id === 'now'))}"><b>${esc(pT(d))}</b>${tiny ? '' : esc(span(d.s, d.e, d.approx, d.id === 'now'))}</button>`; } });
  g.innerHTML = h;
};
new ResizeObserver(() => { if ($('v-timeline').classList.contains('on')) { gw = 0; drawGantt(); } }).observe($('gantt'));

// ===== 时期 =====
const drawPeriods = () => { $('perList').innerHTML = GROUPS.map(g => `<div class="ghead" style="--c:${g.c}">${gN(g)}</div><div class="dgrid">${PER.filter(d => d.g === g.id).map(d => {
  const n = yrs(d.s, d.e), nr = byPer(d.id).length;
  return `<button type="button" class="dcard" style="--c:${col(d)}" data-d="${d.id}"><h4>${NB(d.full, d.E.full)}</h4><div class="yr">${esc(span(d.s, d.e, d.approx, d.id === 'now'))} · ${esc(apYrs(d, n))}</div><div class="meta">${LANG === 'zh' ? esc(d.en) + '<br>' : ''}${d.period ? T('时期', 'Period') : T('开国：', 'Founder: ') + esc(DT(d.f, d.E.f))}${nr ? T(' · 收录' + nr + '位统治者', ` · ${nr} rulers`) : ''}</div></button>`; }).join('')}</div>`).join(''); };

// ===== 君主 =====
const rRow = r => { const d = D[r.p];
  return `<button type="button" class="row" style="--c:${col(d)}" data-r="${r.i}"><span><span class="t">${NB(r.t, r.te)}</span><span class="s">${LANG === 'zh' ? esc(r.en) + ' · ' : ''}${esc(life(r.b, r.dd))}</span></span><span class="y"><b>${esc(span(r.s, r.e, r.ap, r.e == null))}</b>${esc(reignTxt(r))}</span></button>`; };
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), k = $('rk').value, so = $('rs').value;
  let list = RL.filter(r => (!k || KR[r.p].includes(k)) && (!q || [r.t, r.en, r.te, r.note, r.ne, D[r.p].n].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = T(`共 ${list.length} 位`, `${list.length} rulers`);
  if (so === 'l') { list = list.filter(r => reign(r) != null && !r.ap).sort((a, b) => reign(b) - reign(a)); $('rulerList').innerHTML = `<div class="rlist">${list.map(rRow).join('')}</div>`; return; }
  let h = '', cur = '';
  for (const r of list) { if (r.p !== cur) { if (cur) h += '</div>'; cur = r.p; const d = D[cur]; h += `<div class="ghead" style="--c:${col(d)}">${NB(d.full, d.E.full)}<span class="small">${esc(span(d.s, d.e, d.approx, d.id === 'now'))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || `<p class="small">${T('没有找到匹配的君主。', 'No matching rulers.')}</p>`;
};
for (const id of ['rq', 'rk', 'rs']) $(id).addEventListener('input', drawRulers);

// ===== 总理与总统 =====
const P0 = 1932, P1 = NOW + 1;
let ppt = '';
const drawPMTab = () => {
  const x = s => +s.slice(0, 4) + (+s.slice(5, 7) - 1) / 12 + (+s.slice(8, 10) - 1) / 365;
  $('pmBand').innerHTML = `<div class="pband">${termList.map(t => { const a = x(t.a), b = x(t.b);
    return `<button type="button" data-p="${t.p.i}" title="${esc(pmN(t.p))}" aria-label="${esc(pmN(t.p) + ' ' + t.a.slice(0, 4))}" style="left:${((a - P0) / (P1 - P0) * 100).toFixed(2)}%;width:${Math.max(.4, (b - a) / (P1 - P0) * 100).toFixed(2)}%;background:${ptC(t.p.pt)}"></button>`; }).join('')}</div><div class="paxis">${[1932, 1950, 1970, 1990, 2010].map(y => `<span style="left:${((y - P0) / (P1 - P0) * 100).toFixed(1)}%">${y}</span>`).join('')}</div>
  <div class="legend">${[...new Set(PMS.map(p => p.pt))].map(k => `<span style="--c:${ptC(k)}">${esc(ptN(k))}</span>`).join('')}</div>`;
  $('pparty').innerHTML = ['', ...new Set(PMS.map(p => p.pt))].map(k => `<button type="button" class="chip${k === ppt ? ' sel' : ''}" data-pt="${k}" aria-pressed="${k === ppt}">${k ? esc(ptN(k)) : T('全部政党', 'All parties')}</button>`).join('');
  drawPMs();

};
const pRow = p => `<button type="button" class="row" style="--c:${ptC(p.pt)}" data-p="${p.i}"><span><span class="t"><span class="no">${p.no ?? T('代', 'act.')}</span>${NB(p.n, p.en)}</span><span class="s">${LANG === 'zh' ? esc(p.en) + ' · ' : ''}${esc(ptN(p.pt))}${p.terms.length > 1 ? T(' · ' + p.terms.length + '段任期', ` · ${p.terms.length} terms`) : ''}</span></span><span class="y"><b>${p.terms.map(t => t.a.slice(0, 4) + '—' + (t.cur ? T('今', 'now') : t.b.slice(0, 4))).join(', ')}</b>${dTxt(p.days)}</span></button>`;
const drawPMs = () => {
  const q = $('pq').value.trim().toLowerCase(), so = $('ps').value;
  let list = PMS.filter(p => (!ppt || p.pt === ppt) && (!q || [p.n, p.en, p.note, p.ne].join(' ').toLowerCase().includes(q)));
  if (so === 'l') list = list.slice().sort((a, b) => b.days - a.days);
  $('pcount').textContent = T(`共 ${list.length} 位（含代理）`, `${list.length} (incl. acting)`);
  $('pmList').innerHTML = `<div class="rlist">${list.map(pRow).join('')}</div>`;
  $('ptable').tBodies[0].innerHTML = PMS.map(p => `<tr><td>${p.no ?? T('代', 'act.')}</td><td class="name"><button type="button" data-p="${p.i}">${NB(p.n, p.en)}</button></td><td><span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(ptN(p.pt))}</td><td>${p.terms.map(t => fdate(t.a) + ' — ' + (t.cur ? T('今', 'present') : fdate(t.b))).join('<br>')}</td><td>${dTxt(p.days)}</td></tr>`).join('');
};
$('pparty').onclick = e => { const b = e.target.closest('[data-pt]'); if (!b) return; ppt = b.dataset.pt; drawPMTab(); };
$('pq').addEventListener('input', drawPMs); $('ps').addEventListener('input', drawPMs);

// ===== 大事 =====
let ecat = '';
const evCard = e => { const d = D[e.p];
  return `<button type="button" class="ev" style="--c:${col(d)}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(pT(d))}</span><span class="tag">${esc(cat(e.c))}</span></div><div class="tt">${NB(e.t, e.te)}</div><div class="ds">${esc(DT(e.d, e.de))}</div></button>`; };
const drawEventTab = () => {
  const v = $('eg').value; $('eg').innerHTML = `<option value="">${T('全部阶段', 'All eras')}</option>` + GROUPS.map(g => `<option value="${g.id}">${esc(T(g.n, (EN.GROUPS || {})[g.id]))}</option>`).join(''); $('eg').value = v;
  $('ecats').innerHTML = ['', ...CATS].map(c => `<button type="button" class="chip${c === ecat ? ' sel' : ''}" data-c="${c}" aria-pressed="${c === ecat}">${c ? esc(cat(c)) : T('全部类别', 'All types')}</button>`).join('');
  drawEvents();
};
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), g = $('eg').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!g || D[e.p].g === g) && (!q || [e.t, e.d, e.te, e.de, D[e.p].n, e.pl].join(' ').toLowerCase().includes(q)));
  $('ecount').textContent = T(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = list.map(evCard).join('') || `<p class="small">${T('没有找到匹配的事件。', 'No matching events.')}</p>`;
};
$('ecats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; ecat = b.dataset.c; drawEventTab(); };
$('eq').addEventListener('input', drawEvents); $('eg').addEventListener('input', drawEvents);

// ===== 故事 =====
const drawStories = () => {
  $('storyList').innerHTML = `<div class="dgrid">${ST.map(s => { const d = D[s.p];
    return `<button type="button" class="dcard" style="--c:${col(d)}" data-s="${s.id}"><h4>${NB(s.zh, s.en)}</h4><div class="yr">${esc(fy(s.y, s.y < 0))} · ${esc(pT(d))}${s.legend ? ` <span class="tag lg">${T('传说', 'legend')}</span>` : ''}</div><div class="meta ds">${esc(DT(s.tzh, s.ten).split('\n')[0])}</div></button>`; }).join('')}</div>`;
  const byP = PER.filter(d => MD.some(m => m[0] === d.id));
  $('videoList').innerHTML = (IN_CLAUDE ? `<div class="note">${T('Claude 预览不允许在页面里播放视频，请点按钮在 YouTube 打开；在本页的网页版可以直接播放。', 'This Claude preview cannot play videos in the page. Use the buttons to open YouTube, or use a hosted web version of this page.')}</div>` : '') +
    byP.map(d => `<div class="ghead" style="--c:${col(d)}">${NB(d.full, d.E.full)}</div>${MD.filter(m => m[0] === d.id).map(vidBlock).join('')}`).join('');
};

// ===== 关系图 =====
let gi = 0;
const EK = {parent:['#57534e', '父母—子女', 'parent → child', ''], spouse:['#be185d', '夫妻', 'married', ''], sibling:['#0f766e', '兄弟姐妹', 'siblings', '6 4'], kin:['#8c6a2f', '亲属', 'relatives', '2 5'], succ:['#b7791f', '继位', 'succeeded by', '10 5'], rival:['#b8281f', '敌对／争位', 'rivals', '8 4'], killed:['#7f1d1d', '杀死／处死', 'killed / executed', '']};
const nodeAttr = n => { const r = byEn.get(n.en); if (r) return `data-r="${r.i}"`; const m = pmEn.get(n.en); if (m) return `data-p="${m.i}"`; const h = ppEn.get(n.en); if (h) return `data-h="${h.i}"`; return `data-wl="${LANG === 'en' ? 'en' : 'zh'}" data-wt="${esc(LANG === 'en' ? n.en : n.zh)}"`; };
const drawGraph = () => {
  const g = GR[gi]; if (!g) return;
  for (const b of $('graphPick').children) { const on = +b.dataset.gi === gi; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }
  const CW = 150, CH = 118, BW = 136, BH = 66, mx = Math.max(...g.nodes.map(n => n.x)) + 1, my = Math.max(...g.nodes.map(n => n.y)) + 1;
  const W = mx * CW + 10, H = my * CH + 10, pos = {};
  for (const n of g.nodes) pos[n.id] = {x: 5 + n.x * CW + (CW - BW) / 2, y: 5 + n.y * CH + 8, n};
  let s = `<svg class="gsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(PN(g.zh, g.en))}"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="context-stroke"/></marker></defs>`;
  const lab = [];
  for (const e of g.edges) { const a = pos[e.a], b = pos[e.b]; if (!a || !b) continue; const k = EK[e.t] || EK.kin;
    let d, lx, ly;
    if (e.t === 'parent' && b.y > a.y) { const x1 = a.x + BW / 2, y1 = a.y + BH, x2 = b.x + BW / 2, y2 = b.y, ym = y2 - 18; d = `M${x1},${y1}V${ym}H${x2}V${y2}`; lx = (x1 + x2) / 2; ly = ym - 4; }
    else if (a.y === b.y) { const L = a.x < b.x ? a : b, R = a.x < b.x ? b : a, yy = a.y + BH / 2 + (e.t === 'spouse' ? 0 : (e.t === 'rival' || e.t === 'killed') ? 16 : -16); d = `M${L.x + BW},${yy}H${R.x}`; lx = (L.x + BW + R.x) / 2; ly = yy - 5; }
    else { const x1 = a.x + BW / 2, y1 = a.y + (b.y > a.y ? BH : 0), x2 = b.x + BW / 2, y2 = b.y + (b.y > a.y ? 0 : BH); d = `M${x1},${y1}C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`; lx = (x1 + x2) / 2; ly = (y1 + y2) / 2; }
    s += `<path d="${d}" fill="none" stroke="${k[0]}" stroke-width="${e.t === 'spouse' ? 3 : 2.2}" ${k[3] ? `stroke-dasharray="${k[3]}"` : ''} ${['succ', 'killed', 'rival'].includes(e.t) ? 'marker-end="url(#ar)"' : ''}/>`;
    const tx = LANG === 'en' ? e.en : e.zh; if (tx) lab.push(`<text x="${lx.toFixed(0)}" y="${ly.toFixed(0)}" class="el" text-anchor="middle" fill="${k[0]}">${esc(tx)}</text>`); }
  s += lab.join('');
  for (const id in pos) { const {x, y, n} = pos[id]; const lk = byEn.get(n.en) || pmEn.get(n.en) || ppEn.get(n.en);
    s += `<g class="gn" ${nodeAttr(n)} role="button" tabindex="0" aria-label="${esc(PN(n.zh, n.en))}"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="10" class="gbx${n.k === 'm' ? ' km' : ''}${lk ? '' : ' kx'}"/><text x="${x + BW / 2}" y="${y + 22}" text-anchor="middle" class="nl">${esc(PN(n.zh, n.en).slice(0, 16))}</text>${LANG === 'bi' ? `<text x="${x + BW / 2}" y="${y + 38}" text-anchor="middle" class="ns">${esc(n.en.slice(0, 22))}</text>` : ''}<text x="${x + BW / 2}" y="${y + (LANG === 'bi' ? 55 : 44)}" text-anchor="middle" class="ns">${esc(DT(n.szh, n.sen).slice(0, 22))}</text></g>`; }
  s += '</svg>';
  $('graphBox').innerHTML = s;
  { const top = g.nodes.reduce((a, b) => (b.y < a.y || (b.y === a.y && b.x < a.x) ? b : a)); $('graphBox').scrollLeft = Math.max(0, pos[top.id].x + BW / 2 - $('graphBox').clientWidth / 2); }
  $('graphInfo').innerHTML = `<h3>${NB(g.zh, g.en)}</h3>${DESC(g.dzh, g.den)}<div class="legend">${Object.values(EK).map(v => `<span style="--c:${v[0]}">${esc(T(v[1], v[2]))}</span>`).join('')}<span style="--c:#a8a29e">${T('灰框：本页未收录，点开读维基', 'grey box: not in this page, opens Wikipedia')}</span></div>`;
  const nm = Object.fromEntries(g.nodes.map(n => [n.id, n]));
  $('graphRows').innerHTML = `<h3>${T('关系列表', 'All relationships')}</h3><div class="scroll"><table><thead><tr><th>${T('人物', 'Person')}</th><th>${T('关系', 'Relation')}</th><th>${T('人物', 'Person')}</th></tr></thead><tbody>${g.edges.map(e => `<tr><td class="name"><button type="button" ${nodeAttr(nm[e.a])}>${NB(nm[e.a].zh, nm[e.a].en)}</button></td><td>${esc(LANG === 'en' ? (e.en || EK[e.t][2]) : (e.zh || EK[e.t][1]))}</td><td class="name"><button type="button" ${nodeAttr(nm[e.b])}>${NB(nm[e.b].zh, nm[e.b].en)}</button></td></tr>`).join('')}</tbody></table></div>`;
};
$('graphPick').onclick = e => { const b = e.target.closest('[data-gi]'); if (!b) return; gi = +b.dataset.gi; drawGraph(); };
$('graphBox').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.gn')) { e.preventDefault(); e.target.closest('.gn').dispatchEvent(new MouseEvent('click', {bubbles: true})); } });

// ===== 法律 =====
let lc = '';
const LCOL = ['#b8281f', '#1e40af', '#6b4c9a', '#0f766e', '#b7791f', '#57534e', '#2f6f6a'];
const drawLawTab = () => { $('lcats').innerHTML = ['', ...LAWCATS].map(c => `<button type="button" class="chip${c === lc ? ' sel' : ''}" data-lc="${c}" aria-pressed="${c === lc}">${c ? esc(lcat(c)) : T('全部类别', 'All types')}</button>`).join(''); drawLaws(); };
const drawLaws = () => {
  const q = $('lq').value.trim().toLowerCase();
  const list = LW.filter(l => (!lc || l.c === lc) && (!q || [l.t, l.en, l.d, l.de].join(' ').toLowerCase().includes(q)));
  $('lcount').textContent = T(`共 ${list.length} 项`, `${list.length} items`);
  $('lawList').innerHTML = list.map(l => `<button type="button" class="ev" style="--c:${LCOL[LAWCATS.indexOf(l.c)]}" data-l="${l.i}"><div class="yr">${esc(fy(l.y))}<span class="tag">${esc(lcat(l.c))}</span><span class="tag">${esc(pT(D[l.p]))}</span></div><div class="tt">${LANG === 'en' ? esc(l.en) : esc(l.t) + ` <span class="small">${esc(l.en)}</span>`}</div><div class="ds">${esc(DT(l.d, l.de))}</div></button>`).join('') || `<p class="small">${T('没有找到。', 'Nothing found.')}</p>`;
};
$('lcats').onclick = e => { const b = e.target.closest('[data-lc]'); if (!b) return; lc = b.dataset.lc; drawLawTab(); };
$('lq').addEventListener('input', drawLaws);

// ===== 名人 =====
let hc = '';
const HCOL = ['#b8281f', '#57534e', '#0f766e', '#b7791f', '#6b4c9a', '#1e40af', '#2f6f6a', '#be185d', '#9a3412', '#8c6a2f', '#15803d', '#0369a1', '#a21caf'];
const drawPeopleTab = () => { $('hcats').innerHTML = ['', ...PCATS].map(c => `<button type="button" class="chip${c === hc ? ' sel' : ''}" data-hc="${c}" aria-pressed="${c === hc}">${c ? esc(hcat(c)) + `<span class="small"> ${PP.filter(h => h.c === c).length}</span>` : T('全部', 'All')}</button>`).join(''); drawPeople(); };
const drawPeople = () => {
  const q = $('hq').value.trim().toLowerCase();
  const list = PP.filter(h => (!hc || h.c === hc) && (!q || [h.n, h.en, h.d, h.de].join(' ').toLowerCase().includes(q)));
  $('hcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  $('peopleList').innerHTML = `<div class="dgrid">${list.map(h => `<button type="button" class="dcard" style="--c:${HCOL[PCATS.indexOf(h.c)]}" data-h="${h.i}"><h4>${NB(h.n, h.en)}</h4><div class="yr">${LANG === 'zh' ? esc(h.en) : ''}</div><div class="meta">${esc(life(h.b, h.dd))} · ${esc(hcat(h.c))}</div></button>`).join('')}</div>`;
};
$('hcats').onclick = e => { const b = e.target.closest('[data-hc]'); if (!b) return; hc = b.dataset.hc; drawPeopleTab(); };
$('hq').addEventListener('input', drawPeople);

// ===== 同期 =====
const drawWorldTab = () => {
  const v = $('wg').value || 'ayu';
  $('wg').innerHTML = GROUPS.map(g => `<option value="${g.id}">${esc(T(g.n, (EN.GROUPS || {})[g.id]))}</option>`).join(''); $('wg').value = v;
  drawWorld();
  $('cnTable').tBodies[0].innerHTML = PER.filter(d => d.s > -3000).map(d => { const e = d.e ?? NOW, ds = [...new Map([d.s, Math.round((d.s + e) / 2), e - 1].flatMap(cnDyn).map(x => [x[0], x])).values()];
    return `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(pT(d))}</button></td><td>${esc(span(d.s, d.e, d.approx, d.id === 'now'))}</td><td>${ds.length ? ds.map(x => cnName(x[0])).join(T('、', ', ')) : esc(d.s < -2070 ? T('新石器时代／传说时代', 'Neolithic / legendary age') : '—')}</td></tr>`; }).join('');
};
const drawWorld = () => {
  const g = $('wg').value, ds = PER.filter(d => d.g === g), a = Math.min(...ds.map(d => d.s)), b = Math.max(...ds.map(d => d.e ?? NOW));
  const items = [...EV.filter(e => D[e.p].g === g).map(e => ({y: e.s, k: 'in', e})), ...WD.filter(w => w.y >= a && w.y < b + (g === 'con' ? 1 : 0)).map(w => ({y: w.y, k: 'w', w}))].sort((x, y) => x.y - y.y || (x.k === 'in' ? -1 : 1));
  $('worldList').innerHTML = `<p class="small">${esc(span(a, b === NOW ? null : b, g === 'pre', true))}：${T(`泰国大事 ${items.filter(x => x.k === 'in').length} 件，同期中国与世界 ${items.filter(x => x.k === 'w').length} 件`, `${items.filter(x => x.k === 'in').length} Thai events, ${items.filter(x => x.k === 'w').length} in China and the world`)}</p>` + items.map(x => x.k === 'in'
    ? `<button type="button" class="wrow in" data-e="${x.e.i}"><b>${esc(evYear(x.e))}</b><span class="tag rin">${T('泰国', 'Thailand')}</span>${NB(x.e.t, x.e.te)}</button>`
    : wItem(x.w, 'wrow')).join('');
};
$('wg').addEventListener('input', drawWorld);

// ===== 地图 =====
const K = GEO.k, PX = (lon, lat) => [(lon - GEO.minLon) * K * 30, (GEO.maxLat - lat) * 30];
const MODERN = [['曼谷', 'Bangkok', 100.5, 13.75], ['清迈', 'Chiang Mai', 98.99, 18.79], ['呵叻', 'Korat', 102.1, 14.97], ['普吉', 'Phuket', 98.39, 7.89], ['合艾', 'Hat Yai', 100.47, 7.01], ['吉隆坡', 'Kuala Lumpur', 101.69, 3.14], ['金边', 'Phnom Penh', 104.92, 11.56], ['万象', 'Vientiane', 102.63, 17.97], ['仰光', 'Yangon', 96.16, 16.87], ['河内', 'Hanoi', 105.85, 21.03]];
const LAND = Object.values(GEO.p).join('');
const base = () => Object.entries(GEO.p).map(([k, d]) => `<path d="${d}" class="land${k === 'Thailand' ? ' in' : ''}"/>`).join('');
let mapI = MAPS.length - 1, showModern = true, showBorder = true, vb = [0, 0, GEO.w, GEO.h];
const plN = i => PN(PL[i][0], (EN.PL || [])[i]?.[0] || PL[i][1]), plM = i => PN(PL[i][2], (EN.PL || [])[i]?.[1] || PL[i][3]);
const mE = m => (EN.MAPS || {})[m.id] || {};
const svgOpen = (v, cls) => `<svg class="${cls}" viewBox="${v.join(' ')}" xmlns="http://www.w3.org/2000/svg" role="img">`;
const drawMap = () => {
  const m = MAPS[mapI], me = mE(m), box = $('mapBox'), W = box.clientWidth || 340, u = vb[2] / W;
  $('mapEras').innerHTML = MAPS.map((x, i) => `<button type="button" class="chip${i === mapI ? ' sel' : ''}" data-mi="${i}" aria-pressed="${i === mapI}">${esc(PN(x.n, mE(x).n))}</button>`).join('');
  const taken = [];
  const fit = (x, y, txt, size, mid) => { const w = [...String(txt)].reduce((t, c) => t + (c.charCodeAt(0) > 255 ? 1 : .56), 0) * size * u, hh = size * 1.15 * u;
    const r = [mid ? x - w / 2 : x, y - hh * .85, mid ? x + w / 2 : x + w, y + hh * .25];
    if (taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) return false; taken.push(r); return true; };
  const label = (x, y, txt, size, cls, mid) => fit(x, y, txt, size, mid) ? `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" class="${cls}" style="font-size:${(size * u).toFixed(1)}px;stroke-width:${(3 * u).toFixed(1)}px"${mid ? ' text-anchor="middle"' : ''}>${esc(txt)}</text>` : '';
  let s = svgOpen(vb, 'map') + `<defs><clipPath id="landclip"><path d="${LAND}"/></clipPath><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#57534e" stroke-width="2"/></pattern></defs>` + base();
  s += `<g clip-path="url(#landclip)">${m.areas.map(([c, , , pts]) => `<polygon points="${pts.map(p => PX(...p).map(v => v.toFixed(0)).join(',')).join(' ')}" fill="${c}" fill-opacity=".34" stroke="${c}" stroke-width="${(1.6 * u).toFixed(1)}"/>`).join('')}</g>`;
  if (GEO.rivers) s += `<path d="${GEO.rivers}" class="river" style="stroke-width:${(1.1 * u).toFixed(1)}px"/>`;
  if (showBorder) s += `<path d="${LAND}" class="border" style="stroke-width:${(.8 * u).toFixed(1)}px"/>`;
  if (GEO.disputed) s += `<path d="${GEO.disputed}" fill="url(#hatch)" opacity=".35"/>`;
  for (const id of m.lines || []) { const L = LINES[id]; if (!L) continue; s += `<polyline points="${L.pts.map(p => PX(...p).map(v => v.toFixed(0)).join(',')).join(' ')}" fill="none" stroke="${L.c}" stroke-width="${(2.4 * u).toFixed(1)}" stroke-linejoin="round" stroke-dasharray="${(7 * u).toFixed(1)} ${(4 * u).toFixed(1)}"/>`; }
  let text = '';
  for (const [, n, en, pts] of m.areas) { const P = pts.map(p => PX(...p)); let A = 0, cx = 0, cy = 0;
    for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length], f = x1 * y2 - x2 * y1; A += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f; }
    text += label(cx / (3 * A), cy / (3 * A), PN(n, en), 13, 'mlab', true); }
  const marks = (m.marks || []).map(([n, en, lon, lat]) => { const [x, y] = PX(lon, lat); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 * u).toFixed(1)}" class="mk"/>`; return [x, y, PN(n, en)]; });
  const ids = m.pts.split(',');
  const ps = PL.map((p, i) => ({p, i})).filter(({p}) => p[6].split(',').some(id => ids.includes(id)));
  let pins = '';
  for (const {p, i} of ps) { const [x, y] = PX(p[4], p[5]); pins += `<g class="mpin" data-x="${i}" role="button" tabindex="0" aria-label="${esc(plN(i) + ' → ' + plM(i))}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(9 * u).toFixed(1)}" fill="transparent"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3.6 * u).toFixed(1)}" class="pin" style="stroke-width:${(1.2 * u).toFixed(1)}px"/>${label(x + 5 * u, y - 3 * u, plN(i), 11, 'mold')}</g>`; }
  for (const [x, y, t] of marks) text += label(x + 5 * u, y + 11 * u, t, 10.5, 'mmod');
  if (showModern) for (const [n, en, lon, lat] of MODERN) { const [x, y] = PX(lon, lat); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2.2 * u).toFixed(1)}" class="mdot"/>`; text += label(x + 4 * u, y + 10 * u, PN(n, en), 10, 'mmod'); }
  const evs = EV.filter(e => e.pl && LOC[e.pl] && e.p === m.per);
  let marksE = ''; const seen = new Set();
  for (const e of evs) { if (seen.has(e.pl)) continue; seen.add(e.pl); const [x, y] = PX(LOC[e.pl][1], LOC[e.pl][2]), a = 3.6 * u; marksE += `<g class="mpin" data-e="${e.i}" role="button" tabindex="0" aria-label="${esc(eT(e))}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(9 * u).toFixed(1)}" fill="transparent"/><rect x="${(x - a).toFixed(1)}" y="${(y - a).toFixed(1)}" width="${(2 * a).toFixed(1)}" height="${(2 * a).toFixed(1)}" class="epin" style="stroke-width:${(1.2 * u).toFixed(1)}px" transform="rotate(45 ${x.toFixed(0)} ${y.toFixed(0)})"/>${label(x + 5 * u, y + 11 * u, eT(e), 10, 'mev')}</g>`; }
  s += text + marksE + pins + '</svg>';
  box.innerHTML = s;
  $('mapInfo').innerHTML = `<h3>${esc(PN(m.n, me.n))}：${esc(PN(m.t, me.t))}</h3>${DESC(m.d, me.d)}<div class="chips"><button type="button" class="chip" data-d="${m.per}">${esc(pF(D[m.per]))}</button></div>
<div class="legend" style="margin-top:8px">${m.areas.map(([c, n, en]) => `<span style="--c:${c}">${esc(PN(n, en))}</span>`).join('')}${(m.lines || []).filter(id => LINES[id]).map(id => `<span style="--c:${LINES[id].c}">${esc(PN(LINES[id].n, (EN.LINES || {})[id]))}</span>`).join('')}</div>
<p class="small">${T('色块是依据通行历史地图手绘的示意范围，不是精确疆界；今日国界与河流取自 Natural Earth，不代表任何领土立场。地图上放不下的名称可放大查看。', 'Coloured areas are hand-drawn approximations, not exact borders. Modern borders and rivers are from Natural Earth and imply no position on disputes. Zoom in to see more names.')}</p>
${ps.length ? `<h3>${T('本图古今地名', 'Old and modern place names')}（${ps.length}）</h3><div class="rlist">${ps.map(({p, i}) => `<button type="button" class="row" style="--c:#b8281f" data-x="${i}"><span><span class="t">${esc(plN(i))} <span class="small">${esc(LANG === 'en' ? '' : p[1])}</span></span><span class="s">${T('今：', 'Today: ')}${esc(plM(i))}</span></span><span class="y">›</span></button>`).join('')}</div>` : ''}
${evs.length ? `<h3>${T('本时期有地点的大事', 'Events of this period with a location')}</h3><div class="chips">${evs.map(e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`).join('')}</div>` : ''}`;
};
$('mapEras').onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; mapI = +b.dataset.mi; drawMap(); };
$('mModern').onchange = e => { showModern = e.target.checked; drawMap(); };
$('mBorder').onchange = e => { showBorder = e.target.checked; drawMap(); };
const clampVb = () => { vb[0] = Math.max(-40, Math.min(GEO.w - vb[2] + 40, vb[0])); vb[1] = Math.max(-40, Math.min(GEO.h - vb[3] + 40, vb[1])); };
const zoom = f => { const [x, y, w] = vb, cx = x + w / 2, cy = y + vb[3] / 2, nw = Math.min(GEO.w, Math.max(160, w * f)), nh = nw * GEO.h / GEO.w; vb = [cx - nw / 2, cy - nh / 2, nw, nh]; if (nw === GEO.w) vb = [0, 0, GEO.w, GEO.h]; else clampVb(); drawMap(); };
$('zIn').onclick = () => zoom(.6); $('zOut').onclick = () => zoom(1 / .6); $('zReset').onclick = () => { vb = [0, 0, GEO.w, GEO.h]; drawMap(); };
{ let drag = null; const box = $('mapBox');
  box.addEventListener('pointerdown', e => { if (vb[2] >= GEO.w || e.target.closest('.mpin')) return; drag = {x: e.clientX, y: e.clientY, v: vb.slice(), k: vb[2] / box.clientWidth}; box.setPointerCapture(e.pointerId); box.style.touchAction = 'none'; });
  box.addEventListener('pointermove', e => { if (!drag) return; vb[0] = drag.v[0] - (e.clientX - drag.x) * drag.k; vb[1] = drag.v[1] - (e.clientY - drag.y) * drag.k; clampVb(); box.querySelector('svg').setAttribute('viewBox', vb.join(' ')); });
  const end = () => { if (drag) { drag = null; drawMap(); } }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); }
$('mapBox').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mpin')) { e.preventDefault(); e.target.closest('.mpin').dispatchEvent(new MouseEvent('click', {bubbles: true})); } });
let mw = 0; new ResizeObserver(() => { const w = $('mapBox').clientWidth; if (w && w !== mw && $('v-map').classList.contains('on')) { mw = w; drawMap(); } }).observe($('mapBox'));
const miniMap = (lon, lat, lbl) => { const [x, y] = PX(lon, lat); return `<div class="mini">${svgOpen([0, 0, GEO.w, GEO.h], 'map small')}${base()}<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="14" class="pin" style="stroke-width:4px"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="40" fill="none" stroke="var(--red)" stroke-width="5"/></svg><div class="small">${esc(lbl)}</div></div>`; };
const drawPlTable = () => { $('plTable').tBodies[0].innerHTML = PL.map((p, i) => `<tr><td class="name"><button type="button" data-x="${i}">${esc(plN(i))}</button><div class="small">${esc(LANG === 'en' ? '' : p[1])}</div></td><td>${esc(plM(i))}</td><td>${p[6].split(',').slice(0, 3).map(id => esc(pT(D[id]))).join(T('、', ', '))}</td></tr>`).join(''); };

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
const OFF = [];
const RCOL = ['#1d4ed8', '#57534e', '#b7791f', '#0f766e', '#b8281f', '#6b4c9a'];
const drawCharts = () => {
  bars('c1', PER.filter(d => !d.period && d.e != null).map(d => ({l: pT(d), v: yrs(d.s, d.e), c: col(d), a: `data-d="${d.id}"`})));
  bars('c2', realRL.filter(r => !r.ap && !OFF.includes(r.p)).sort((a, b) => reign(b) - reign(a)).slice(0, 20).map(r => ({l: rS(r), v: reign(r), c: col(D[r.p]), a: `data-r="${r.i}"`})));
  bars('c3', PMS.filter(p => p.no).sort((a, b) => b.days - a.days).map(p => ({l: pmS(p), v: p.days, t: (p.days / 365.25).toFixed(1), c: ptC(p.pt), a: `data-p="${p.i}"`})));
  const byParty = {}; for (const t of termList) byParty[t.p.pt] = (byParty[t.p.pt] || 0) + dayN(t.b) - dayN(t.a);
  bars('c4', Object.entries(byParty).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({l: ptN(k), v, t: (v / 365.25).toFixed(1), c: ptC(k)})));
  bars('c5', RL.filter(r => (r.p === 'earlybkk' || r.p === 'reform' || r.p === 'lateabs' || r.p === 'ppl' || r.p === 'now') && r.s != null).map(r => ({l: rS(r), v: (r.e ?? NOW) - r.s, c: col(D[r.p]), a: `data-r="${r.i}"`})));
  bars('c6', GROUPS.map(g => ({l: T(g.n, (EN.GROUPS || {})[g.id]), v: EV.filter(e => D[e.p].g === g.id).length, c: g.c})));
  bars('c7', CATS.map((c, i) => ({l: cat(c), v: EV.filter(e => e.c === c).length, c: LCOL[i % LCOL.length]})));
  bars('c8', PCATS.map((c, i) => ({l: hcat(c), v: PP.filter(h => h.c === c).length, c: HCOL[i % HCOL.length]})));
  bars('c9', realRL.filter(r => r.b != null && r.dd != null && !r.ap && r.dd - r.b > 0 && !OFF.includes(r.p)).sort((a, b) => (b.dd - b.b) - (a.dd - a.b)).slice(0, 12).map(r => ({l: rS(r), v: r.dd - r.b, c: col(D[r.p]), a: `data-r="${r.i}"`})));
  $('dtable').tBodies[0].innerHTML = PER.map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(pF(d))}</button></td><td>${esc(span(d.s, d.e, d.approx, d.id === 'now'))}</td><td>${esc(nYrs(yrs(d.s, d.e)))}</td><td>${byPer(d.id).length || '—'}</td><td>${esc(DT(d.cap, d.E.cap))}</td><td>${esc(DT(d.f, d.E.f))}</td><td>${esc(DT(d.l, d.E.l))}</td></tr>`).join('');
};

// ===== 资料 =====
const SRC = [
  ['泰国政府公共关系厅（英文）', 'Thai Government Public Relations Department', 'https://thailand.prd.go.th/en'],
  ['泰国艺术厅（考古与博物馆）', 'Fine Arts Department of Thailand', 'https://www.finearts.go.th/'],
  ['英文维基百科：泰国历史', 'Wikipedia: History of Thailand', 'https://en.wikipedia.org/wiki/History_of_Thailand'],
  ['英文维基百科：泰国君主列表', 'Wikipedia: List of monarchs of Thailand', 'https://en.wikipedia.org/wiki/List_of_monarchs_of_Thailand'],
  ['英文维基百科：泰国总理列表', 'Wikipedia: List of prime ministers of Thailand', 'https://en.wikipedia.org/wiki/List_of_prime_ministers_of_Thailand'],
  ['马新社：2026年的泰国（年终回顾）', 'Bernama via The Star: Thailand in 2026', 'https://www.thestar.com.my/aseanplus/aseanplus-news/2026/12/20/2026-thailand-navigates-new-political-chapter-amid-economic-security-challenges'],
  ['中文维基百科：泰国历史', 'Chinese Wikipedia: History of Thailand', wikiUrl('zh', '泰国历史')],
  ['大英百科全书：泰国历史', 'Britannica: History of Thailand', 'https://www.britannica.com/search?query=history+of+Thailand'],
  ['联合国教科文组织：泰国世界遗产', 'UNESCO World Heritage: Thailand', 'https://whc.unesco.org/en/statesparties/th'],
  ['Natural Earth（地图底图，公共领域）', 'Natural Earth (base map, public domain)', 'https://www.naturalearthdata.com/']
];
const drawSources = () => {
  const rows = [['时期与王国', 'Periods & kingdoms', PER.length, '从史前到今天', 'Prehistory to today'],
    ['君主', 'Monarchs & rulers', RL.length, '素可泰、阿瑜陀耶、吞武里、却克里诸王基本收全；兰纳、清迈、北大年及早期王国只收代表人物', 'Near complete for Sukhothai, Ayutthaya, Thonburi and Chakri kings; representative for Lanna, Chiang Mai, Patani and early states'],
    ['总理', 'Prime ministers', PMS.length, '1932年以来，含部分代理总理', 'Since 1932, incl. some acting premiers'],
    ['大事 / 故事 / 关系图', 'Events / stories / charts', `${EV.length} / ${ST.length} / ${GR.length}`, '传说故事已标明', 'Legends are marked'],
    ['法律 / 人物 / 同期世界', 'Laws / people / world', `${LW.length} / ${PP.length} / ${WD.length}`, '人物不含君主与总理', 'People exclude monarchs and PMs'],
    ['古今地名 / 时代地图', 'Place names / maps', `${PL.length} / ${MAPS.length}`, '地图范围和河流为手绘示意', 'Map extents and rivers are approximate'],
    ['视频', 'Videos', MD.length, '链接与标题来自2026年12月的网页搜索，未逐个播放试看', 'From a December 2026 web search; not watched']];
  const table = `<div class="scroll"><table><thead><tr><th>${T('内容', 'Content')}</th><th>${T('数量', 'Count')}</th><th>${T('说明', 'Notes')}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(T(r[0], r[1]))}</td><td>${r[2]}</td><td>${esc(T(r[3], r[4]))}</td></tr>`).join('')}</tbody></table></div>`;
  const zh = `<div class="note"><b>核对情况与较薄弱的部分：</b><br>
· 现任职务、2026年大选与公投、近两年时事和总理任期日期查过网页来源（英文维基百科总理列表、马新社等）。<br>
· 古代年代、君主年份、人物简介、法律、故事和地名依据通行历史知识整理，没有逐条与来源核对。<br>
· 素可泰以前的年代多为约数；传说故事（如占末底维、乌通避疫、乃克侬东、鬼妻娜娜）已标明，不等于史实。<br>
· 王室相关内容只记通行的史实，不作评论。泰国有严格的冒犯君主法，在泰国转发或评论时请留意。<br>
· 页内维基阅读、维基图片和视频播放需要联网，在 Claude 预览里会被拦截；装成手机应用需要网页版。</div>`;
  const en = `<div class="note"><b>How it was checked:</b> current office-holders, the 2026 election and referendum, recent events and prime ministers’ term dates were checked against web sources (Wikipedia’s list of prime ministers, Bernama). Older dates, reign years, biographies, laws, stories and place names follow standard accounts and were not each checked. Dates before Sukhothai are mostly approximate. Legends are marked. Royal matters are limited to established facts without comment; Thailand has a strict law on defaming the monarchy, so take care when sharing or commenting there. The in-page Wikipedia reader, pictures and videos are blocked inside the Claude preview.</div>`;
  $('srcBody').innerHTML = `<h3>${T('本页收录范围', 'What this page covers')}</h3>${table}${LANG === 'en' ? en : zh}<h3>${T('资料链接', 'Sources')}</h3><ul class="srcs">${SRC.map(([z, e, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(T(z, e))}</a></li>`).join('')}</ul>`;
};

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; $('mBack').textContent = T('‹ 返回', '‹ Back'); $('mClose').setAttribute('aria-label', T('关闭', 'Close')); };
const after = () => { if (!IN_CLAUDE) body.querySelectorAll('.pics[data-pq]').forEach(loadPics); else body.querySelectorAll('.pics').forEach(b => b.remove()); };
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${esc(rS(r))}<span class="small"> ${esc(span(r.s, r.e, r.ap, r.e == null))}</span></button>`;
const pChip = p => `<button type="button" class="chip" data-p="${p.i}"><span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(pmS(p))}<span class="small"> ${p.s}—${p.cur ? T('今', 'now') : p.e}</span></button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(eT(e))}</button>`;
const nChip = p => `<button type="button" class="chip" data-n="${p.i}">${esc(PN(p.n, p.en))}<span class="small"> ${p.s}—${p.cur ? T('今', 'now') : p.e}</span></button>`;
const lChip = l => `<button type="button" class="chip" data-l="${l.i}">${esc(fy(l.y))} ${esc(lT(l))}</button>`;
const hChip = h => `<button type="button" class="chip" data-h="${h.i}">${esc(hN(h))}</button>`;
const sChip = s => `<button type="button" class="chip" data-s="${s.id}">📖 ${esc(PN(s.zh, s.en))}</button>`;
const sec = (z, e, arr, f, n) => arr.length ? `<h3>${T(z, e)}（${arr.length}）</h3><div class="chips">${arr.slice(0, n || 99).map(f).join('')}${arr.length > (n || 99) ? `<span class="small">……</span>` : ''}</div>` : '';
const nav = (attr, pv, nx, lp, ln) => `<div class="nav2"><button type="button" ${attr}="${pv ?? ''}" ${pv == null ? 'disabled' : ''}>‹ ${lp}</button><button type="button" ${attr}="${nx ?? ''}" ${nx == null ? 'disabled' : ''}>${ln} ›</button></div>`;
const subEn = (zh, en) => LANG === 'zh' || !en ? '' : `<div class="en big">${esc(LANG === 'en' ? zh : en)}</div>`;
const render = ([type, id]) => {
  let h = '';
  if (type === 'd') {
    const d = D[id], E = d.E, rs = byPer(id), es = EV.filter(e => e.p === id), ls = LW.filter(l => l.p === id), hs = PP.filter(x => x.p === id), idx = PER.indexOf(d), e = d.e ?? NOW;
    const pms = d.s >= 1932 ? pmAt(d.s, e) : [], prs = d.s >= 1932 ? prAt(d.s, e) : [];
    const hl = LANG === 'en' ? (E.h || d.h) : d.h;
    setHead(pF(d), col(d));
    h = `<h2>${esc(pF(d))}</h2>${subEn(d.full, E.full)}<div class="sub">${LANG === 'zh' ? esc(d.en) + '<br>' : ''}${gN(G[d.g])} · ${esc(span(d.s, d.e, d.approx, d.id === 'now'))}（${esc(apYrs(d, yrs(d.s, d.e)))}）</div>
<div class="facts"><div class="w"><span>${T('都城／中心', 'Capital / centre')}</span>${esc(DT(d.cap, E.cap))}</div>${d.f === '—' ? '' : `<div><span>${T('开创者', 'Founder')}</span>${esc(DT(d.f, E.f))}</div><div><span>${T('末代／末任', 'Last')}</span>${esc(DT(d.l, E.l))}</div>`}<div><span>${T('阶段', 'Era')}</span>${esc((KR[d.id] || []).map(kN).join(T('、', ', ')))}</div><div><span>${T('本页收录统治者', 'Rulers listed')}</span>${rs.length}</div></div>
${DESC(d.d, E.d)}<h3>${T('要点', 'Key points')}</h3><ul>${hl.map((x, k) => `<li>${esc(x)}${LANG === 'bi' && E.h ? ` <span class="en">${esc(E.h[k])}</span>` : ''}</li>`).join('')}</ul>
${sec('故事', 'Stories', ST.filter(s => s.p === id), sChip)}${sec('君主', 'Rulers', rs, rChip)}${sec('总理', 'Prime ministers', pms, pChip)}${sec('总统', 'Presidents', prs, nChip)}${sec('大事', 'Events', es, eChip)}${sec('法律与改革', 'Laws & reforms', ls, lChip)}${sec('名人', 'People', hs, hChip)}
${vids(MD.filter(m => m[0] === id))}${picBlock(d.en.replace(/\s*\(.*?\)/g, ''))}
${d.s > -3000 ? cnBox(d.s, e) + worldBox(d.s, e, 14) : ''}
${links(d.q, d.en.replace(/\s*\(.*?\)/g, ''))}${nav('data-d', PER[idx - 1]?.id, PER[idx + 1]?.id, esc(PER[idx - 1] ? pT(PER[idx - 1]) : ''), esc(PER[idx + 1] ? pT(PER[idx + 1]) : ''))}`;
  } else if (type === 'r') {
    const r = RL[id], d = D[r.p], sib = byPer(r.p), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1], e = r.e ?? NOW, off = OFF.includes(r.p);
    const es = r.s != null ? EV.filter(x => x.s >= r.s && x.s <= e && (off ? OFF.includes(x.p) : near(x.p, r.p))) : [];
    const ls = r.s != null ? LW.filter(l => l.y >= r.s && l.y <= e && (off ? OFF.includes(l.p) : near(l.p, r.p))) : [];
    const sts = ST.filter(s => (s.people || []).includes(r.en));
    const age = r.b != null && r.dd != null ? r.dd - r.b : null;
    setHead(rT(r), col(d));
    h = `<h2>${esc(rT(r))}</h2>${subEn(r.t, r.te)}<div class="sub">${LANG === 'zh' ? esc(r.en) + ' · ' : ''}<button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
<div class="facts"><div><span>${off ? T('任期', 'Term') : T('在位', 'Reign')}</span>${esc(span(r.s, r.e, r.ap, r.e == null))}</div><div><span>${T('时长', 'Length')}</span>${esc(reignTxt(r) || T('不详', 'unknown'))}</div>
<div><span>${T('生卒', 'Lived')}</span>${esc(life(r.b, r.dd))}</div><div><span>${T('享年', 'Age')}</span>${age != null && age > 0 ? T('约' + age + '岁', 'about ' + age) : r.e == null ? T('在世', 'living') : T('不详', 'unknown')}</div>
<div><span>${T('王朝／时期', 'Dynasty / period')}</span>${esc(pT(d))}，${T(`本页第${k + 1}位（共${sib.length}位）`, `no. ${k + 1} of ${sib.length} listed`)}</div><div><span>${T('阶段', 'Era')}</span>${esc((KR[r.p] || []).map(kN).join(T('、', ', ')))}</div></div>
${DESC(r.note, r.ne)}${sec('相关故事', 'Stories', sts, sChip)}
${sec('期间的大事', 'Events of the time', es, eChip, 20)}${sec('期间的法律与改革', 'Laws of the time', ls, lChip)}
${picBlock(short(r.en))}${r.s != null ? cnBox(r.s, e) + worldBox(r.s, e, 10) : ''}
${links(r.q, short(r.en))}${nav('data-r', pv?.i, nx?.i, T('前任', 'Previous') + (pv ? '：' + esc(rS(pv)) : ''), T('继任', 'Next') + (nx ? '：' + esc(rS(nx)) : ''))}`;
  } else if (type === 'p') {
    const p = PMS[id], pv = PMS[id - 1], nx = PMS[id + 1], a = p.s, b = p.e;
    const inT = y => p.terms.some(t => y >= +t.a.slice(0, 4) && y <= +t.b.slice(0, 4));
    const es = EV.filter(e => e.s >= 1932 && inT(e.s)), ls = LW.filter(l => l.y >= 1932 && inT(l.y));
    const prs = PR.filter(x => p.terms.some(t => x.a <= t.b && x.b >= t.a));
    setHead(pmN(p), ptC(p.pt));
    h = `<h2>${esc(pmN(p))}</h2>${subEn(p.n, p.en)}<div class="sub">${LANG === 'zh' ? esc(p.en) + ' · ' : ''}${p.no ? T(`第${p.no}位总理`, `${ord(p.no)} prime minister`) : T('代理总理', 'Acting prime minister')} · <span class="dot" style="--c:${ptC(p.pt)}"></span>${esc(ptN(p.pt))}</div>
<div class="facts"><div class="w"><span>${T('任期', 'Terms')}</span>${p.terms.map(t => fdate(t.a) + ' — ' + (t.cur ? T('今（在任）', 'present (in office)') : fdate(t.b))).join('<br>')}</div><div><span>${T('任期总长', 'Total time in office')}</span>${dTxt(p.days)}（${p.days}${T('天', ' days')}）</div><div><span>${T('生卒', 'Lived')}</span>${esc(life(p.b, p.dd))}</div></div>
${DESC(p.note, p.ne)}
${sec('任内总统', 'Presidents at the time', prs, nChip)}${sec('任内大事', 'Events in office', es, eChip)}${sec('任内法律与改革', 'Laws in office', ls, lChip)}
${picBlock(p.en)}${cnBox(a, b)}${worldBox(a, b, 8)}
${links(p.q, p.en)}${nav('data-p', pv?.i, nx?.i, T('前一位', 'Previous') + (pv ? '：' + esc(pmS(pv)) : ''), T('后一位', 'Next') + (nx ? '：' + esc(pmS(nx)) : ''))}`;
  } else if (type === 'n') {
    const p = PR[id], pv = PR[id - 1], nx = PR[id + 1];
    setHead(PN(p.n, p.en), '#1d3461');
    h = `<h2>${esc(PN(p.n, p.en))}</h2>${subEn(p.n, p.en)}<div class="sub">${LANG === 'zh' ? esc(p.en) + ' · ' : ''}${p.no ? T(`第${p.no}任总统`, `${ord(p.no)} president`) : T('代理总统', 'Acting president')}</div>
<div class="facts"><div class="w"><span>${T('任期', 'Term')}</span>${fdate(p.a)} — ${p.cur ? T('今（在任）', 'present (in office)') : fdate(p.b)}</div><div class="w"><span>${T('生卒', 'Lived')}</span>${esc(life(p.born, p.dd))}</div></div>
${DESC(p.note, p.ne)}${sec('任内总理', 'Prime ministers at the time', PMS.filter(m => m.terms.some(t => t.a <= p.b && t.b >= p.a)), pChip)}${sec('任内大事', 'Events in office', EV.filter(e => e.s >= 1932 && e.s >= p.s && e.s <= p.e), eChip, 20)}
${picBlock(p.en)}${cnBox(p.s, p.e)}${links(p.q, p.en)}${nav('data-n', pv?.i, nx?.i, T('前一位', 'Previous'), T('后一位', 'Next'))}`;
  } else if (type === 'e') {
    const e = EVi[id], d = D[e.p], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1], ye = e.e ?? e.s;
    const who = e.s < 1932 ? rulersAt(e.s, ye, e.p).slice(0, 8) : [];
    const pms = e.s >= 1932 ? pmAt(e.s, ye) : [];
    const ls = LW.filter(l => Math.abs(l.y - e.s) <= 1 && near(l.p, e.p));
    const sts = ST.filter(s => s.p === e.p && Math.abs(s.y - e.s) <= 3);
    const loc = e.pl && LOC[e.pl];
    setHead(eT(e), col(d));
    h = `<h2>${esc(eT(e))}</h2>${subEn(e.t, e.te)}<div class="sub">${esc(evYear(e))} · ${esc(cat(e.c))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
${DESC(e.d, e.de)}${loc ? miniMap(loc[1], loc[2], T('地点：' + loc[0] + '（' + e.pl + '）', 'Place: ' + e.pl)) : ''}
${sec('相关故事', 'Stories', sts, sChip)}${sec('当时的统治者', 'Rulers at the time', who, rChip)}${sec('当时的总理', 'Prime ministers at the time', pms, pChip)}${sec('同年前后的法律与改革', 'Laws around then', ls, lChip)}
${picBlock(e.te || e.q, e.te ? 'en' : 'zh')}${e.s > -3000 ? cnBox(e.s, ye) + worldBox(e.s - 10, ye + 10, 8) : ''}
${links(e.q, e.te)}${nav('data-e', pv?.i, nx?.i, T('上一件', 'Previous'), T('下一件', 'Next'))}`;
  } else if (type === 'l') {
    const l = LW[id], pv = LW[id - 1], nx = LW[id + 1], d = D[l.p];
    const who = l.y < 1932 ? rulersAt(l.y, l.y, l.p).slice(0, 8) : [], pms = l.y >= 1932 ? pmAt(l.y, l.y) : [];
    setHead(lT(l), LCOL[LAWCATS.indexOf(l.c) % LCOL.length]);
    h = `<h2>${esc(lT(l))}</h2><div class="sub">${LANG === 'en' ? '' : esc(l.en) + '<br>'}${esc(fy(l.y))} · ${esc(lcat(l.c))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button></div>
${DESC(l.d, l.de)}${sec('当时的统治者', 'Rulers at the time', who, rChip)}${sec('当时的总理', 'Prime ministers at the time', pms, pChip)}${sec('同年前后的大事', 'Events around then', EV.filter(e => Math.abs(e.s - l.y) <= 2 && near(e.p, l.p)), eChip)}
${picBlock(l.en)}${l.y > -3000 ? cnBox(l.y, l.y) : ''}${links(l.q, l.en)}${nav('data-l', pv?.i, nx?.i, T('上一项', 'Previous'), T('下一项', 'Next'))}`;
  } else if (type === 'h') {
    const x = PP[id], d = D[x.p], same = PP.filter(y => y.c === x.c && y !== x);
    const a = x.b ?? (x.dd != null ? x.dd - 50 : d.s), b = x.dd ?? (x.b != null && x.b > 1900 ? NOW : a + 60), sts = ST.filter(s => (s.people || []).includes(x.en));
    setHead(hN(x), HCOL[PCATS.indexOf(x.c) % HCOL.length]);
    h = `<h2>${esc(hN(x))}</h2>${subEn(x.n, x.en)}<div class="sub">${LANG === 'zh' ? esc(x.en) + ' · ' : ''}${esc(hcat(x.c))}</div>
<div class="facts"><div><span>${T('生卒', 'Lived')}</span>${esc(x.b == null && x.dd != null ? T('？—约', '? – c. ') + fy(x.dd) : life(x.b, x.dd))}</div><div><span>${T('享年', 'Age')}</span>${x.b != null && x.dd != null ? T('约' + (x.dd - x.b) + '岁', 'about ' + (x.dd - x.b)) : x.dd == null && x.b > 1900 ? T('在世', 'living') : T('不详', 'unknown')}</div><div class="w"><span>${T('主要活动时期', 'Main period')}</span><button type="button" class="lnk" data-d="${d.id}">${esc(pF(d))}</button></div></div>
${DESC(x.d, x.de)}${sec('相关故事', 'Stories', sts, sChip)}${a < 1932 ? sec('生前在位的统治者', 'Rulers in their lifetime', rulersAt(a, b, x.p), rChip, 12) : sec('生前的总理', 'Prime ministers in their lifetime', pmAt(a, b), pChip, 12)}
${sec('同类人物', 'Others in this field', same, hChip, 12)}${picBlock(x.en)}${a > -3000 ? cnBox(a, b) : ''}${links(x.q, x.en)}${nav('data-h', PP[id - 1]?.i, PP[id + 1]?.i, T('上一位', 'Previous'), T('下一位', 'Next'))}`;
  } else if (type === 's') {
    const s = STi[id], d = D[s.p], k = ST.indexOf(s), pv = ST[k - 1], nx = ST[k + 1];
    const ppl = (s.people || []).map(n => byEn.get(n) ? rChip(byEn.get(n)) : ppEn.get(n) ? hChip(ppEn.get(n)) : pmEn.get(n) ? pChip(pmEn.get(n)) : '').join('');
    const kw = (s.qen || '').toLowerCase() + ' ' + s.en.toLowerCase(), vs = MD.filter(m => m[0] === s.p || (m[5] && kw.includes(m[5])));
    setHead(PN(s.zh, s.en), col(d));
    h = `<h2>${esc(PN(s.zh, s.en))}</h2>${subEn(s.zh, s.en)}<div class="sub">${esc(fy(s.y, s.y < 0))} · <button type="button" class="chip" data-d="${d.id}">${esc(pF(d))}</button>${s.legend ? ` <span class="tag lg">${T('传说，不一定是史实', 'legend, not necessarily history')}</span>` : ''}</div>
${LANG === 'bi' ? `<div class="story">${esc(s.tzh)}</div><div class="story enp">${esc(s.ten)}</div>` : `<div class="story">${esc(LANG === 'en' ? s.ten : s.tzh)}</div>`}
${ppl ? `<h3>${T('故事中的人物', 'People in the story')}</h3><div class="chips">${ppl}</div>` : ''}
${vids(vs, 3)}${picBlock(s.qen)}${s.y > -3000 ? cnBox(s.y - 5, s.y + 5) : ''}
${links(s.q, s.qen)}${nav('data-s', pv?.id, nx?.id, T('上一个故事', 'Previous story'), T('下一个故事', 'Next story'))}`;
  } else if (type === 'x') {
    const p = PL[id], es = EV.filter(e => e.pl === p[3]), ms = MAPS.filter(m => p[6].split(',').some(i => m.pts.split(',').includes(i)));
    setHead(plN(id) + ' → ' + plM(id), '#b8281f');
    h = `<h2>${esc(plN(id))}</h2><div class="sub">${T('古称', 'Old name')} ${esc(p[1])} · ${T('今', 'Today')} ${esc(plM(id))}（${esc(p[3])}）</div>
${miniMap(p[4], p[5], T('今日位置：', 'Location today: ') + plM(id))}${DESC(p[7], (EN.PL || [])[id]?.[2])}
<div class="chips">${p[6].split(',').map(i => `<button type="button" class="chip" data-d="${i}">${esc(pT(D[i]))}</button>`).join('')}</div>
${sec('在此发生的大事', 'Events here', es, eChip)}${ms.length ? `<h3>${T('出现在这些时代地图上', 'On these maps')}</h3><div class="chips">${ms.map(m => `<button type="button" class="chip" data-mapgo="${MAPS.indexOf(m)}">${esc(PN(m.n, mE(m).n))}</button>`).join('')}</div>` : ''}
${picBlock(p[3].replace(/\s*\(.*?\)/g, ''))}${links(p[2].replace(/（.*?）/, ''), p[3].replace(/\s*\(.*?\)/g, '').split(',')[0])}`;
  } else if (type === 'img') {
    setHead(id.t, 'var(--ink2)');
    h = `<div class="bigimg"><img src="${esc(id.u)}" alt="${esc(id.t)}"></div><p>${esc(id.t)}</p><div class="links"><a class="alt" href="${esc(id.p)}" target="_blank" rel="noopener">${T('查看图片来源、作者与许可', 'File page, author and licence')} ↗</a></div>`;
  } else if (type === 'w') {
    const {l, q} = id;
    setHead(q, 'var(--ink2)');
    const ext = `<div class="links small2"><a class="alt" href="${wikiUrl(l, q)}" target="_blank" rel="noopener">${l === 'zh' ? '在新窗口打开中文维基' : 'Open in a new window'} ↗</a><button type="button" class="alt rd" data-wl="${l === 'zh' ? 'en' : 'zh'}" data-wt="${esc(q)}">${l === 'zh' ? '改读英文维基' : '改读中文维基'}</button></div>`;
    body.innerHTML = `<div class="wloading">${T('正在载入维基百科……', 'Loading Wikipedia…')}</div>`;
    const me = hist[hist.length - 1];
    loadArticle(l, q).then(res => {
      if (hist[hist.length - 1] !== me) return;
      setHead(res.title, 'var(--ink2)');
      body.innerHTML = `<div class="wsrc">${l === 'zh' ? '中文维基百科' : 'English Wikipedia'} · ${esc(res.title)}</div>${ext}<article class="wiki" lang="${l === 'zh' ? 'zh-CN' : 'en'}">${res.html}</article><p class="small">${l === 'zh' ? '内容来自维基百科，按 CC BY-SA 许可使用。' : 'Text from Wikipedia, CC BY-SA.'}</p>${ext}`;
      body.scrollTop = 0;
    }).catch(err => {
      if (hist[hist.length - 1] !== me) return;
      const nf = err && err.message === 'notfound';
      body.innerHTML = `<div class="note">${nf ? T('维基百科上没有找到这个条目。', 'No Wikipedia article was found for this term.') : IN_CLAUDE ? T('Claude 预览的安全设置不允许在页面里载入维基百科。请用下面的按钮在新窗口打开，或使用本页的网页版，那里可以直接在弹窗里阅读。', 'The Claude preview does not allow loading Wikipedia inside the page. Use the button below, or a hosted web version of this page.') : T('没能载入维基百科（网络被拦截或太慢），请用下面的按钮在新窗口打开。', 'Could not load Wikipedia (blocked or slow). Use the button below.')}</div>${ext}`;
    });
    return;
  }
  body.innerHTML = h; body.scrollTop = 0; after();
};
const open = (type, id) => {
  if (id === '' || id == null || Number.isNaN(id)) return;
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!modal.classList.contains('on')) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; $('mClose').focus({preventScroll: true}); }
};
const close = () => { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
const KEYS = ['d', 'r', 'p', 'n', 'e', 'l', 'h', 'x', 's'];
document.addEventListener('click', e => {
  const v = e.target.closest('.vplay'); if (v) { const b = v.closest('.vbox'); b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(b.dataset.vid)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; return; }
  const g = e.target.closest('[data-mapgo]'); if (g) { close(); mapI = +g.dataset.mapgo; location.hash = 'map'; show('map'); return; }
  const im = e.target.closest('[data-img]'); if (im) { open('img', {u: im.dataset.img, t: im.dataset.imgt, p: im.dataset.imgp}); return; }
  const w = e.target.closest('[data-wt]'); if (w) { e.preventDefault(); open('w', {l: w.dataset.wl || 'zh', q: w.dataset.wt}); return; }
  const b = e.target.closest('[data-d],[data-r],[data-p],[data-n],[data-e],[data-l],[data-h],[data-x],[data-s]'); if (!b || b.disabled) return;
  for (const k of KEYS) if (b.dataset[k] !== undefined) { const v2 = b.dataset[k]; open(k, k === 'd' || k === 's' ? v2 : v2 === '' ? '' : +v2); return; }
});

// ===== 全部重画（切换语言时）=====
const renderAll = () => {
  applyStatic(); setTheme(document.documentElement.classList.contains('dark'));
  const rk = $('rk').value; $('rk').innerHTML = `<option value="">${T('全部阶段', 'All eras')}</option>` + Object.keys(KN).map(k => `<option value="${k}">${esc(kN(k))}</option>`).join(''); $('rk').value = rk;
  $('graphPick').innerHTML = GR.map((g, i) => `<button type="button" class="chip" data-gi="${i}">${esc(PN(g.zh, g.en))}</button>`).join('');
  drawOverview(); drawPeriods(); drawRulers(); drawPMTab(); drawEventTab(); drawStories(); drawLawTab(); drawPeopleTab(); drawWorldTab(); drawCharts(); drawSources(); drawPlTable();
  show(curView);
  if (modal.classList.contains('on') && hist.length && hist[hist.length - 1][0] !== 'w') render(hist[hist.length - 1]);
};
$('langs').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; LANG = b.dataset.lang; try { localStorage.setItem('th-lang', LANG); } catch (er) {} renderAll(); };
curView = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
renderAll();
}
