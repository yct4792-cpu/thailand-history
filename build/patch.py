"""从印度页面的 app.js / index.html 改出泰国版（首次建站时运行一次）。"""
import re, os
here=os.path.dirname(os.path.abspath(__file__)); out=os.path.dirname(here); src=os.path.join(out,'..','india-history')
def R(s, a, b, n=None):
    c=s.count(a); assert c, ('missing', a[:80]); return s.replace(a,b) if n is None else s.replace(a,b,n)
def cut(s, start, end, new, keep_end=True):
    i=s.index(start); j=s.index(end,i); return s[:i]+new+(s[j:] if keep_end else s[j+len(end):])
a=open(os.path.join(src,'app.js'),encoding='utf-8').read()
a=cut(a,"// 地区\nconst KR = {};","\n// 君主\n",'''// 阶段
const KR = Object.fromEntries(PER.map(d => [d.id, [d.g]]));
const KN = Object.fromEntries(GROUPS.map(g => [g.id, [g.n, (EN.GROUPS || {})[g.id]]]));
const kN = k => T(...KN[k]);
''')
a=R(a,"const reign = r => (r.s == null ? null : r.e == null ? null : yrs(r.s, r.e));","const reign = r => (r.s == null ? null : yrs(r.s, r.e));")
a=R(a,"const realRL = RL.filter(r => r.s != null && r.e != null);","const realRL = RL.filter(r => r.s != null);")
a=R(a,"r.s <= b && r.e >= a","r.s <= b && (r.e ?? NOW) >= a")
a=a.replace("span(r.s, r.e, r.ap, false)","span(r.s, r.e, r.ap, r.e == null)").replace("esc(span(r.s, r.e, r.ap))","esc(span(r.s, r.e, r.ap, r.e == null))").replace("const e = r.e ?? r.s","const e = r.e ?? NOW").replace(", e = r.e ?? r.s,",", e = r.e ?? NOW,")
a=a.replace("esc((d.approx && LANG !== 'en' ? '约' : '') + nYrs(n))","esc(apYrs(d, n))").replace("esc((d.approx && LANG !== 'en' ? '约' : '') + nYrs(yrs(d.s, d.e)))","esc(apYrs(d, yrs(d.s, d.e)))")
a=a.replace("// 阶段\n","const apYrs = (d, n) => (d.approx && LANG !== 'en' && n < 10000 ? '约' : '') + nYrs(n);\n\n// 阶段\n",1)
a=R(a,"'in-lang'","'th-lang'"); a=R(a,"'in-theme'","'th-theme'"); a=R(a,"'modi'","'now'")
a=R(a,"T('印度历代全史', 'A Complete History of India')","T('泰国历代全史', 'A Complete History of Thailand')")
a=cut(a,"const LINE = [","\nconst drawOverview","const LINE = ['banchiang', 'funan', 'dvaravati', 'khmer', 'sukhothai', 'lanna', 'uthong', 'suphan', 'sukhodynasty', 'prasat', 'banphlu', 'thonburi', 'earlybkk', 'reform', 'lateabs', 'ppl', 'sarit', 'swing', 'reform97', 'color', 'ncpo', 'now'];")
a=R(a,"'位君主与总督', 'rulers & governors'","'位君主', 'monarchs & rulers'")
a=R(a,"PMS.filter(p => p.no).length + '+' + PR.filter(p => p.no).length, '总理＋总统', 'PMs + presidents'","PMS.filter(p => p.no).length, '位总理', 'prime ministers'")
a=cut(a,"  const curP = PMS.find(p => p.cur)","  $('groups').innerHTML",'''  const curP = PMS.find(p => p.cur), curK = RL.find(r => r.p === 'now' && r.e == null);
  $('today').innerHTML = `<h3>${T('今日泰国', 'Thailand today')}</h3><div class="facts">
<div><span>${T('国名', 'Country')}</span>${NB('泰王国', 'Kingdom of Thailand')}</div><div><span>${T('首都', 'Capital')}</span>${NB('曼谷', 'Bangkok')}</div>
<div><span>${T('国王（国家元首）', 'King (head of state)')}</span><button type="button" class="lnk" data-r="${curK.i}">${NB('拉玛十世', 'King Rama X')}</button>（${T('2016年起', 'since 2016')}）</div>
<div><span>${T('总理', 'Prime Minister')}</span><button type="button" class="lnk" data-p="${curP.i}">${NB(curP.n, curP.en)}</button>（${esc(ptN(curP.pt))}，${T('2025年9月起', 'since Sept 2025')}）</div>
<div><span>${T('下议院议长', 'Speaker of the House')}</span>${NB('梭蓬·沙仑', 'Sophon Saram')}</div><div><span>${T('行政区划', 'Divisions')}</span>${T('76个府和曼谷', '76 provinces and Bangkok')}</div></div>
<p class="small">${T('现任职务核对于2026年12月27日。', 'Office-holders checked 27 December 2026.')}</p>`;
''')
a=cut(a,"const SEG = [","\nconst Y = y =>","const SEG = [[-35000, -2000, .0012], [-2000, 600, .06], [600, 1238, .32], [1238, 1782, .8], [1782, 1932, 1.3], [1932, NOW + 1, 4.2]];")
a=cut(a,"const REG = [","\nconst LANES","const REG = [[['中部与全国主线', 'Central line'], 'forager banchiang funan dvaravati lavo khmer sukhothai uthong suphan sukhodynasty prasat banphlu thonburi earlybkk reform lateabs ppl sarit swing reform97 color ncpo now'], [['北部', 'North'], 'hariphun lanna burmalanna chiangmai'], [['南部', 'South'], 'srivijaya pattani']];")
a=cut(a,"const TICKS = [","\nconst drawGantt","const TICKS = [-35000, -2000, -500, 600, 1000, 1238, 1351, 1569, 1767, 1855, 1932, 1973, 2000, 2026];")
a=cut(a,"  $('vptable').tBodies[0].innerHTML","\n};\nconst pRow","",True)
a=cut(a,"  $('prList').innerHTML","\n};\nconst pRow","",True)
a=a.replace('1947','1932').replace("[1932, 1970, 1990, 2010]","[1932, 1950, 1970, 1990, 2010]")
a=R(a,"const OFF = ['company', 'raj', 'europe'];","const OFF = [];")
a=R(a,"(r.p === 'mughal1' || r.p === 'mughal2') && r.s != null && r.e != null).map(r => ({l: rS(r), v: r.e - r.s,","(r.p === 'earlybkk' || r.p === 'reform' || r.p === 'lateabs' || r.p === 'ppl' || r.p === 'now') && r.s != null).map(r => ({l: rS(r), v: (r.e ?? NOW) - r.s,")
a=cut(a,"const MODERN = [","\nconst LAND","const MODERN = [['曼谷', 'Bangkok', 100.5, 13.75], ['清迈', 'Chiang Mai', 98.99, 18.79], ['呵叻', 'Korat', 102.1, 14.97], ['普吉', 'Phuket', 98.39, 7.89], ['合艾', 'Hat Yai', 100.47, 7.01], ['吉隆坡', 'Kuala Lumpur', 101.69, 3.14], ['金边', 'Phnom Penh', 104.92, 11.56], ['万象', 'Vientiane', 102.63, 17.97], ['仰光', 'Yangon', 96.16, 16.87], ['河内', 'Hanoi', 105.85, 21.03]];")
a=R(a,"k === 'India' ? ' in' : ''","k === 'Thailand' ? ' in' : ''")
a,n=re.subn(r"<span style=\"--c:#a8a29e\">\$\{T\('斜线[^}]*\}</span>","",a); assert n==1,n
a=a.replace("印度大事","泰国大事").replace("Indian events","Thai events").replace("T('印度', 'India')","T('泰国', 'Thailand')")
a=R(a,"$('wg').value || 'mug'","$('wg').value || 'ayu'")
a=R(a,"g === 'rep' ? 1 : 0","g === 'con' ? 1 : 0")
a=a.replace("g.id === 'anc'","g.id === 'pre'").replace("g === 'anc'","g === 'pre'")
a=a.replace("君主与总督', 'Rulers'","君主', 'Rulers'").replace("T('全部地区', 'All regions')","T('全部阶段', 'All eras')").replace("T('地区', 'Region')","T('阶段', 'Era')")
a,n=re.subn(r", `<a class=\"alt\" href=\"https://www\.pmindia\.gov\.in/en/\".*?↗</a>`\)",")",a); assert n==1,n
a,n=re.subn(r", `<a class=\"alt\" href=\"https://presidentofindia\.gov\.in/\".*?↗</a>`\)",")",a); assert n==1,n
a,n=re.subn(r", l\.y >= \d+ \? `<a class=\"alt\" href=\"https://www\.indiacode\.nic\.in/\".*?` : ''\)",")",a); assert n==1,n
SRC='''// ===== 资料 =====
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

'''
a=cut(a,"// ===== 资料 =====","// ===== 弹窗 =====",SRC)
a=a.replace('本页的 GitHub 网页版','本页的网页版').replace('使用本页的 GitHub 网页版','使用本页的网页版').replace('use the GitHub version of this page','use a hosted web version of this page').replace('or the GitHub version of this page','or a hosted web version of this page')
a=R(a,"<span>${T('享年', 'Age')}</span>${age != null && age > 0 ? T('约' + age + '岁', 'about ' + age) : T('不详', 'unknown')}","<span>${T('享年', 'Age')}</span>${age != null && age > 0 ? T('约' + age + '岁', 'about ' + age) : r.e == null ? T('在世', 'living') : T('不详', 'unknown')}")
open(os.path.join(out,'app.js'),'w',encoding='utf-8').write(a)

h=open(os.path.join(src,'index.html'),encoding='utf-8').read()
h=cut(h,'<meta name="claude:search"','<link rel="preconnect"','''<meta name="claude:search" content="一个中英文切换的泰国通史网页，从史前班清、堕罗钵底、素可泰、阿瑜陀耶、曼谷王朝到2026年，有时间轴、君主、总理、大事、故事、人物关系图、古今地图、法律、名人和同期中国与世界等标签页。点开任何条目都有弹窗详情和资料链接。明亮的红白蓝配色，适合手机阅读。">
<meta name="description" content="泰国历代全史：从史前到2026年的时期、君主、总理、大事、故事、关系图、古今地图，中英文对照。A complete bilingual history of Thailand.">
''')
h=h.replace('印度历代全史','泰国历代全史').replace('content="印度史"','content="泰国史"').replace('A Complete History of India','A Complete History of Thailand')
h=h.replace('#8a3b12','#2d2a6e').replace('border-bottom:5px solid #138808','border-bottom:5px solid #c8102e')
def rx(pat, new):
    global h
    h,n=re.subn(pat,lambda m:new,h,flags=re.S); assert n==1,(pat,n)
rx(r'data-en="Indus Valley to today[^"]*">[^<]*','data-en="Ban Chiang to today · kingdoms, monarchs, premiers, events">从史前班清到今天 · 王朝、君主、总理、大事一览')
h=R(h,'data-en="PMs & presidents">总理总统','data-en="Prime ministers">总理')
rx(r'data-en="Nine thousand years, all on one line">[^<]*','data-en="From Ban Chiang to Bangkok">从班清到曼谷，一条线串起来')
h=R(h,'data-en="Seven eras">七大历史阶段','data-en="Six eras">六大历史阶段')
rx(r'data-en="Arranged in seven eras. Tap a card to read more.">按七个历史阶段排列','data-en="Arranged in six eras. Tap a card to read more.">按六个历史阶段排列')
rx(r'data-en="Time runs from top to bottom;[^"]*">[^<]*','data-en="Time runs from top to bottom; the north and south sit beside the central line. Early ages are compressed. Striped bars are periods rather than single dynasties. Tap a bar for details; swipe sideways on a phone.">纵向从上到下为时间，北部和南部政权排在中部主线旁边。早期年代按比例压缩。斜纹表示“时期”而非单一王朝。点色条看详情，手机上可左右滑动。')
rx(r'data-en="Rulers, sultans, emperors and viceroys">[^<]*','data-en="Kings, queens and local rulers">历代国王、女王与地方君主')
rx(r'data-en="Filter by region or search by name[^"]*">[^<]*','data-en="Filter by era or search by name (e.g. Naresuan, Narai, 拉玛五世).">可按历史阶段筛选，或搜索中英文名字（例如“纳黎萱”“Narai”“拉玛五世”）。')
h=R(h,'aria-label="地区"','aria-label="阶段"')
h=R(h,'data-en="Prime ministers and presidents since 1947">1947年以来的总理与总统','data-en="Prime ministers since 1932">1932年以来的总理')
h=R(h,'<span role="none"></span>','') if '<span role="none"></span>' in h else h
h=cut(h,'    <h3 data-en="Presidents">历任总统','    <h3 data-en="Table of prime ministers">','')
h=cut(h,'    <h3 data-en="Vice presidents">','  </section>\n  <section class="view" id="v-events">','')
rx(r'data-ph-en="Search, e.g. Ashoka, Partition"','data-ph-en="Search, e.g. coup, treaty"'); h=R(h,'搜索事件，例如“阿育王”“分治”','搜索事件，例如“政变”“条约”')
h=R(h,'data-en="Stories of Indian history">印度历史故事','data-en="Stories from Thai history">泰国历史故事')
rx(r'data-en="From Ashoka\'s edicts[^"]*">[^<]*','data-en="From the Ramkhamhaeng stone and the Three Seals Law to the constitutions since 1932.">从兰甘亨碑、《三印法典》到1932年以来的历部宪法。')
h=R(h,'data-en="India, China and the world">同期印度、中国与世界','data-en="Thailand, China and the world">同期泰国、中国与世界')
rx(r'data-en="Indian events mixed[^"]*">把印度大事','data-en="Thai events mixed in date order with what was happening in China and the rest of the world.">把泰国大事')
rx(r'data-en="Each Indian period and the Chinese dynasties of its time">印度各时期','data-en="Each Thai period and the Chinese dynasties of its time">泰国各时期')
h=R(h,'<th data-en="India">印度</th>','<th data-en="Thailand">泰国</th>')
h=R(h,'data-en="Years in power by party since 1947">1947年以来各政党执政年数','data-en="Years in office by party since 1932">1932年以来各政党（阵营）执政年数')
h=R(h,'data-en="Reigns of the Mughal emperors (years)">莫卧儿皇帝在位年数','data-en="Reigns of the Chakri kings (years)">曼谷王朝历代国王在位年数')
h=h.replace('视频链接与标题于2026年12月查证，没有逐个播放试看。','视频链接与标题来自2026年12月的网页搜索，没有逐个播放试看。').replace('data-en="Video links and titles were checked in December 2026; not every video was watched."','data-en="Video links and titles come from a December 2026 web search; they were not watched."')
h=h.replace('师承、亲属与继位关系','亲属与继位关系')
h=h.replace('(rulers and prime ministers have their own tabs)','(monarchs and prime ministers have their own tabs)')
rx(r'data-en="Sages, scientists, poets[^"]*">[^<]*','data-en="Monks, scholars, artists, queens, reformers, athletes and more (monarchs and prime ministers have their own tabs).">高僧、学者、艺术家、王后、改革者、运动员等（君主与总理另见各自标签）。')
h=R(h,':root{--landin:#efe4d0}',':root{--landin:#f4d6a0}').replace('footer{padding-right:64px}','footer{padding-right:72px;padding-bottom:56px}')
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(h)
left=[l for l in (h+a).split('\n') if re.search('印度(?!洋|尼西亚|教|商人|僧|的文字|文|支那|史诗)|India(?!n Ocean)|莫卧儿|Mughal|阿育王|总统(?!府)',l)]
print('leftover lines:',len(left)); [print(' ',x[:180]) for x in left]
