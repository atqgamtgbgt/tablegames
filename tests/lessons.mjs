// 教材の検算（画面なし・Nodeだけで動く）
//   node tests/lessons.mjs
//   ・章の番号が順番どおりで、レッスンのIDが重なっていないか。コーチがすすめるレッスンがあるか
//   ・似たレッスンの案内（くわしくは◯章・◯章の復習）の、進む先・章の番号・何の話かが合っているか。1つのレッスンに、まったく同じ問題が2回ないか
//   ・言葉の説明（words.js）の図が、説明のとおりか（詰み・動けるマス・取れる石・待ち・役を、ルールで計算する）。レッスンの文の中で、別の言葉の一部に点線がつかないか。習うレッスンに、本当に出てくるか
//   ・チェス「タダで取られない・タダで取る」の答えが、エンジンの読みでもはっきり得か。タップする駒が、取り合いを最後まで数えた結果と同じか。選択問題の説明が、盤の上でも本当か
//   ・チェス「勝ちきる」の答えと、まちがいの手1つずつへのひとことを、全部の局面を計算した表（アプリの表とは別に、ここで作る）と照らし合わせる
//   ・チェス「はじめの10手」の答えが、問題の文の条件に合って損をしない手の全部か（利きと取り合いは、ここで数え直す）。まちがいの手1つずつへのひとことが本当で、見せる黒の手が良い手か。対局のあとの点検が、正しく数えるか
//   ・チェス「キングを攻める」の詰みを、アプリのルールとは別に書いたルールで、全部の受けを読んで確かめる（答えの手だけが、その手数で詰むか）。得をする手・守る手は、アプリの読みでも、ほかの手よりはっきり良いか。文に出てくる駒が盤にいるか、まちがいのあとに見せる黒の手とひとことが本当か、練習の11局面が書いたとおりの形か
//   ・4つのゲーム「人と対局するまえに」：時計を1秒ずつ進めて数えたものと、アプリの計算・画面の数字・問題の答えをくらべる。見直しの対局は、手順が指せるか、原因の手だけが大きな損かを、アプリの読みと、ここで書いた数え方の2つで確かめる。さわった駒の問題は、答えの手だけがはっきり良いか。文の中の式・駒・マス・牌・手の番号が、本当か
//   ・将棋「駒得の手筋」の答えが、エンジンの読みでもいちばん得か。続きのある問題は、相手の応手と次の答えが指せるか
//   ・将棋「玉の守り方」の答えなら、5手先まで詰まされないか。ほかの手は全部、相手に詰まされるところまで見せられるか
//   ・将棋「1手詰め」の詰む手が、答えの1つだけか（アプリのルールと、ここに書いた別の数え方の、2通りで確かめる）。まちがいのあとに見せる相手の手が、良い手か。説明に出てくる駒とマスが、盤と合っているか
//   ・将棋「3手詰め」の1手目が、答えの1つだけか（アプリのルールと、別の数え方の、2通りで。相手が残りの駒を全部持っていても）。どの受けにも、とどめが書いてあるか。まちがいのあとに見せる受けと、説明の駒・マス・持ち駒が、盤と合っているか。3手詰めのある終盤からの対局も調べる
//   ・将棋「合駒のある3手詰め」の詰む初手が、1つだけか。相手がどの駒をどこに打って防いでも、次の1手で詰むか（アプリのルールは使わない）
//   ・将棋「囲いと攻めの組み立て」の答えが、問題の文の条件に合って損をしない手の全部か（利きと取り合いは、ここで数え直す）。まちがいの手1つずつへのひとことが本当で、見せる相手の手が良い手か。15手のあとの点検が、正しく数えるか
//   ・麻雀「何を切る？の基本」の答え・手が進む牌・残りの枚数・点の高さを、アプリの受け入れの計算を使わずに（あがりの形まで、足りない牌を数えて）確かめる。2番目の切り方と、はっきり差があるか。切った牌1つずつへのひとことと、説明の中の数が本当か
//   ・麻雀「鳴く？鳴かない？」の選択肢が、対局エンジンでできる鳴きと同じか。答えが、アプリの「つよい」CPU の判断・役の有無・点数の計算と合っているか
//   ・麻雀「リーチされたときの守り方」の答えが、捨て牌の順番から数え直した安全な牌・スジ・壁と合っているか。リーチから始まる練習の場面が、書いたとおりに進むか
//   ・麻雀「迷いやすい判断」の答え（待ち・残りの枚数・フリテン・テンパイを守る切り方・流局の点）を、ここで数え直す。ロンできるか・何点かは、対局エンジンにも聞く。コーチの判断が教材と同じか、練習の26場面を最後まで打てるか
//   ・麻雀「鳴いた人への守り方」の答え（役・現物・いま通った牌・見えている枚数・翻）を、アプリの読み（NS_FUURO）を使わずに数え直す。文の中の回数・親・風・翻・枚数・スジが、場面と合っているか。鳴いた人から始まる練習で、コーチが「100%」と言うのは、本当に当たらない牌だけか
//   ・囲碁「石の生き死に」の答えとまちがいの手を、アプリの死活の読みでも最後まで読んで確かめる。まちがえたあとに盤で見せる手順が、本当に打てて、書いたとおりの結果になるか。形の説明（あぶない形は3つだけ・四死六活など）が本当か
//   ・囲碁「攻め合い」の答えとまちがいの手を、アプリの読みとは別の読み（取り返しのくり返しがあってもまちがえない）で最後まで確かめる。数えた結果と読んだ結果が同じ形か、「2つから4つに」などの文の数が盤と合っているか。対局の盤でも、2つの読みが同じか。コーチの攻め合いのひとことが正しいか
//   ・囲碁「終わり方と、地の数え方」の地の数・死んだ石・勝ち負けを、別の数え方と乱打ちで照らし合わせる。終わりの局面の答えと目数の損を、さかい目の読み切りと、乱打ちの読みの2通りで確かめる
//   ・囲碁「19路盤の始め方」の答え（シマリ・カカリ・受け・押さえ・ヒラキ・ハサミ・大場・急場）を、アプリの計算を使わずに、隅から見た絵を重ねて求め直す。まちがいの点1つずつへのひとこと・あいている本数・白の手が、盤と合っているか。対局の相手が、隅から打つか。20手のあとの点検が、正しく数えるか
//   ・囲碁「コウ争い」を、アプリの読み（NS_KOU）とは別の読みで最後まで読み、正解の手・まちがいの手・相手の返事をくらべる。文の中の石の数と場所、選ぶ問題の勝ち負けが、盤と合っているか
//   ・囲碁「中盤の打ち方」の答えが、エンジンの読みでもいちばん良いか。盤に並べて見せる手（相手の応手・続きの手順）が、本当に打てるか
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const get = (f) => readFileSync(new URL(`../assets/${f}`, import.meta.url), 'utf8');
const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), set: () => true });
const box = { console, setTimeout, clearTimeout, structuredClone, TextEncoder, TextDecoder, performance, Date, Math,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false }),
  navigator: { userAgent: 'node' }, location: { search: '', hash: '', protocol: 'https:' },
  document: { documentElement: { style: {}, dataset: {} }, createElement: any, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], body: any() } };
box.window = box.self = box.globalThis = box;
vm.createContext(box);
vm.runInContext(`${get('core.js')}\n${get('curriculum.js')}\n;globalThis.__t = { S: NS_SHOGI, C: NS_CHESS, GO: NS_GO, M: NS_MAHJONG, AI: NS_MJAI, MJ4: NS_MJ4, setups: NS_PLAY.GO_SETUPS, K: NS_COACH, checkGoals: NS_GOALS.checkGoals, games: [NS_DCHESS.chess, NS_DSHOGI.shogi, NS_DGO.go, NS_DMAHJONG.mahjong], koma: NS_DSHOGI_KOMA.lessons, tada: NS_DCHESS_TADA.lessons, waza: NS_DCHESS_WAZA.lessons, kachi: NS_DCHESS_KACHI.lessons, open: NS_DCHESS_HAJIME.lessons, seCourse: NS_DCHESS_SEME.lessons, hito: { chess: NS_DCHESS_HITO.lessons, shogi: NS_DSHOGI_HITO.lessons, go: NS_DGO_HITO.lessons, mahjong: NS_DMAHJONG_HITO.lessons }, P: NS_PLAY, seTool: NS_LESSON, chessScenes: NS_PLAY.CHESS_SCENES, chessScene: NS_PLAY.chessScene, openScore: NS_PLAY.openScore, kumi: NS_DSHOGI_KUMI.lessons, kumiScore: NS_PLAY.kumiScore, KXK: NS_KXK, wazaTool: { ...NS_LESSON, chessTactic: NS_GOALS.chessTactic }, riichiMamori: NS_DMAHJONG_MAMORI.lessons, yakuCourse: NS_DMAHJONG_YAKU.lessons, kiru: NS_DMAHJONG_KIRU.lessons, ykTool: NS_LESSON, reachScene: NS_LESSON.reachScene, P4: NS_PLAY4, iki: NS_DGO_IKI.lessons, seme: NS_DGO_SEME.lessons, raceWhy: NS_LESSON.raceWhy, lifeErrors: NS_LESSON.lifeErrors, endErrors: NS_LESSON.endErrors, mayoi: NS_DMAHJONG_MAYOI.lessons, mayoiAnswer: NS_LESSON.mayoiAnswer, mayoiErrors: NS_LESSON.mayoiErrors, fuuro: NS_DMAHJONG_FUURO.lessons, FU: NS_FUURO, fuuroAnswer: NS_LESSON.fuuroAnswer, fuuroScene: NS_LESSON.fuuroScene, fuuroErrors: NS_LESSON.fuuroErrors, kou: NS_DGO_KOU.lessons, KOU: NS_KOU, fuseki: NS_DGO_FUSEKI.lessons, fusekiScore: NS_PLAY.fusekiScore, tsumi: NS_DSHOGI_TSUMI.lessons, san: NS_DSHOGI_SAN.lessons, sanEnds: NS_PLAY.SHUBAN.shuban3.list, shuban: NS_PLAY.SHOGI_SHUBAN, shubanStart: NS_PLAY.shubanStart, toKIF: NS_PLAY.toKIF, similar: NS_SIMILAR };`, box);
const { S, C, GO, M, AI, MJ4, setups, K, checkGoals, games, koma, tada, waza, kachi, open, seCourse, hito, P, seTool, chessScenes, chessScene, openScore, kumi, kumiScore, KXK, wazaTool, riichiMamori, yakuCourse, kiru, ykTool, reachScene, P4, iki, seme, raceWhy, lifeErrors, endErrors, mayoi, mayoiAnswer, mayoiErrors, fuuro, FU, fuuroAnswer, fuuroScene, fuuroErrors, kou, KOU, fuseki, fusekiScore, tsumi, san, sanEnds, shuban, shubanStart, toKIF, similar } = box.__t;

// ── 章の番号とレッスンのID ──
const KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const kanji = (n) => (n < 10 ? KANJI[n] : `${n >= 20 ? KANJI[Math.floor(n / 10)] : ''}十${KANJI[n % 10]}`);
const ids = new Set();
for (const g of games) {
  g.chapters.forEach((c, i) => assert.ok(c.title.startsWith(`${kanji(i + 1)}　`), `${g.name}：${i + 1}番目の章が「${c.title}」`));
  for (const c of g.chapters) for (const l of c.lessons) { assert.ok(!ids.has(l.id), `IDが重なっている：${l.id}`); ids.add(l.id); }
}
// コーチがすすめるレッスンが、ほんとうにあるか
for (const g of games) for (const kind of Object.keys(K.KIND_JA)) { const id = K.lessonFor(g.id, kind); assert.ok(!id || ids.has(id), `コーチのすすめるレッスンがない：${g.id} ${kind} → ${id}`); }
for (const f of ['core.js', 'app.js', 'curriculum.js']) for (const [link, id] of get(f).matchAll(/#\/(?:chess|shogi|go|mahjong)\/((?:chess|shogi|go|mahjong)\.[a-z0-9-]+)/g)) assert.ok(ids.has(id), `${f}：${link} のレッスンがない`);

// ── 似たレッスンの案内（くわしくは◯章・◯章の復習） ──
let notes = 0;
{
  const strip = (t) => String(t || '').replace(/<[^>]+>/g, ''), NUM_OF = (i) => kanji(i + 1), used = new Set();
  // 「何の話か」が文のままでは出てこないもの：両方のレッスンに出てくるはずの言葉
  const KEY = { 'chess.routine': '取られ 守', 'chess.tac-remove': '守 どか', 'chess.pat-back': 'バックランク', 'chess.mid-plan': '迷 質問', 'chess.discovered': 'ディスカバード 後ろの駒', 'chess.defense': '逃げ 取', 'chess.pat-support': 'クイーン キング 守', 'chess.endgame-rook': 'ルーク 向かい合', 'shogi.check': '詰み 逃げ', 'shogi.pat-atama': '金 詰', 'shogi.pat-shiri': '金 詰', 'shogi.pat-hara': '金 詰', 'shogi.pat-ryu': '竜 詰', 'shogi.pat-kei': '桂 詰', 'shogi.dojo-3': '王手 逃げ', 'go.territory': '囲んだ 目', 'go.end': 'アゲハマ', 'go.opening': '隅 少ない石', 'go.board19': '隅 辺 中央', 'go.kyuba': '大場 急場 弱い石', 'go.joseki': '三々 押さえ|オサえ 広い',
    'mahjong.nanikiru': '切 タネ', 'mahjong.tartsu': '弱い 外', 'mahjong.naki': '役牌 鳴', 'mahjong.betaori': '安全 降り', 'mahjong.situation': 'トップ リーチ', 'mahjong.pat-nanikiru': 'テンパイ 孤立|ひとり', 'mahjong.judge': '役牌 鳴', 'mahjong.oshihiki2': 'オーラス トップ', 'mahjong.somete': 'ホンイツ 色', 'mahjong.riichi': 'リーチ 役がない|役のない|役なし' };
  /** レッスンの文ぜんぶ（題名・説明・問題文・解説） */
  const textOf = (l) => strip([l.title, l.desc, ...l.steps.flatMap((x) => [x.title, x.body, x.prompt, x.why, x.hint, ...(x.choices || []).map((c) => (typeof c === 'string' ? c : Object.values(c).join()))])].join('／'));
  for (const g of games) {
    const all = g.chapters.flatMap((c, i) => c.lessons.map((l) => ({ l, i }))), at = Object.fromEntries(all.map((x) => [x.l.id, x]));
    for (const { l, i } of all) {
      const x = similar.of(g, l.id); if (!x) continue;
      const id = `${l.id}「${x.tag}」`, list = x.kind === 'more' ? [...similar.MORE[l.id]] : [similar.BACK[l.id]]; notes++; used.add(l.id);
      assert.ok(!(similar.MORE[l.id] && similar.BACK[l.id]) && list.length <= 2 && x.to.length === list.length, `${id}：案内は1つだけ`);
      list.forEach(([topic, key], k) => {
        const to = at[key], t = x.to[k]; assert.ok(to && t.lesson === to.l, `${id}：進む先（${key}）`);
        assert.ok(x.kind === 'more' ? to.i > i : to.i < i, `${id}：${key} は、${x.kind === 'more' ? 'あと' : '前'}の章にない`);
        assert.ok(x.kind === 'more' || !similar.BACK[key], `${id}：もどる先も、復習のレッスン（${key}）`);
        // 章の番号と名前は、いまの並びから数え直したものと同じか
        assert.deepEqual([t.no, t.name], [NUM_OF(to.i), g.chapters[to.i].title.slice(NUM_OF(to.i).length + 1)], `${id}：章の番号と名前`);
        assert.ok(x.text.includes(`${NUM_OF(to.i)}章「${t.name}」`) && x.text.includes(topic) && !/<|undefined/.test(x.text + x.tag), `${id}：文「${x.text}」`);
        // 「何の話か」が、両方のレッスンに、本当に出てくるか
        const a = textOf(l), b = textOf(to.l), both = (w) => [a, b].every((t2) => new RegExp(w).test(t2)), words = topic.split(/[・（）のやと、]|など/).filter((w) => w.length > 1 || '役眼壁翻符'.includes(w)).filter(Boolean);
        assert.ok(KEY[l.id] ? KEY[l.id].split(' ').every(both) : words.some(both), `${id}：「${topic}」の話が、両方のレッスンに出てこない`);
      });
      assert.equal(x.tag, x.kind === 'more' ? `くわしくは${x.to.map((t) => t.no).join('・')}章` : `${x.to[0].no}章の復習`, id);
    }
    // 題名が同じレッスンは、どちらかに案内があるか（対局と総復習はのぞく）
    for (const { l, i } of all) for (const o of all) if (o.i > i && o.l.title === l.title && !/コーチつき|総復習|最後まで打ちきる/.test(l.title)) assert.ok(used.has(l.id) || used.has(o.l.id), `題名が同じ：${l.id} と ${o.l.id}`);
  }
  for (const k of ['MORE', 'BACK']) for (const id of Object.keys(similar[k])) assert.ok(used.has(id), `案内のもとのレッスンがない：${id}`);
}
// 1つのレッスンに、まったく同じ問題が2回ないか（毎回ちがう問題を作る形はのぞく）
for (const g of games) for (const c of g.chapters) for (const l of c.lessons) {
  const seen = new Map(), TEXT = new Set(['prompt', 'hint', 'why', 'misses', 'title', 'body', 'note', 'notes', 'choices']);
  l.steps.forEach((s, i) => {
    const pos = s.board || s.state || s.go || s.tiles || s.hand; if (!pos || s.type === 'teach' || s.type === 'quiz') return;
    const key = JSON.stringify(s, (k, v) => (TEXT.has(k) ? undefined : v)); assert.ok(!seen.has(key), `${l.id}：${seen.get(key)}番目と${i + 1}番目が、同じ問題`); seen.set(key, i + 1);
  });
}

// ── 言葉の説明（用語集） ──
const W = vm.runInNewContext(`${get('words.js')}\n;NS_WORDS`, { NS_SETTINGS: { settings: { get: () => true } } });
let wordCount = 0, wordFigs = 0;
{
  const lessonAt = Object.fromEntries(games.flatMap((g) => g.chapters.flatMap((c) => c.lessons)).map((l) => [l.id, l])), names = { chess: 'チェス', shogi: '将棋', go: '囲碁', mahjong: '麻雀' };
  /** 言葉の図（レッスンの図を使うときは、その図） */
  const figOf = (e) => { if (typeof e.f !== 'string') return e.f; const [id, n] = e.f.split('#'), s = lessonAt[id]?.steps[n]; assert.ok(s?.type === 'teach' && (s.board || s.go || s.tiles || s.kiru), `${e.w}：図のもと（${e.f}）がない`); return s; };
  const fig = (game, w) => figOf(W.get(game, w)), found = (game, text) => [...W.find(game, text)].map((h) => `${text.slice(h.at, h.at + h.len)}→${h.e.w}`).join(' ');
  for (const game of Object.keys(names)) {
    const all = [...W.all(game)], forms = all.flatMap((e) => [e.w, ...(e.a || [])]), used = new Set();
    assert.equal(new Set(forms).size, forms.length, `${names[game]}：同じ言葉が2つある（${forms.filter((x, i) => forms.indexOf(x) !== i).join('・')}）`);
    for (const e of all) {
      const id = `${names[game]}「${e.w}」`;
      wordCount++;
      assert.ok(/。$/.test(e.m) && e.m.length <= 82 && !/<|さっき|前の(?:章|問題)|この章/.test(`${e.m}${e.c || ''}`), `${id}：説明の書き方（${e.m.length}文字）`);
      assert.ok(e.r ? /^[ぁ-ゖァ-ヶー]+$/.test(e.r) : !/[一-鿿]/.test(e.w), `${id}：よみ`);
      assert.ok(!e.l || (lessonAt[e.l] && e.l.startsWith(`${game}.`)), `${id}：習うレッスン（${e.l}）がない`);
      // そのレッスンの文に、本当に出てくるか（考え方だけを習うものは、のぞく）
      if (e.l && !e.re && !['shogi 寄せ', 'shogi 定跡', 'go 二眼', 'go 死活', 'mahjong 数牌', 'mahjong 牌効率', 'mahjong 愚形', 'mahjong 押し引き'].includes(`${game} ${e.w}`)) { const all = JSON.stringify([lessonAt[e.l].title, lessonAt[e.l].desc, lessonAt[e.l].steps]).replace(/<[^>]*>/g, ''); assert.ok([e.w, ...(e.a || [])].some((x) => all.includes(x)), `${id}：習うレッスン（${e.l}）に出てこない`); }
      assert.ok(!e.c || e.f, `${id}：図がないのに、図の説明がある`);
      if (e.f) { figOf(e); wordFigs++; }
    }
    // レッスンの文から、ちゃんと見つかるか（点線をつけない言葉と、題名にだけ出てくる言葉をのぞく）
    const texts = [], walk = (v, k) => { if (typeof v === 'string') { if (!/^(?:game|desc|title|type)$/.test(k)) texts.push(...v.split(/<[^>]*>/)); } else if (v && typeof v === 'object') for (const [q, x] of Object.entries(v)) walk(x, Array.isArray(v) ? k : q); };
    for (const l of games.find((g) => g.id === game).chapters.flatMap((c) => c.lessons)) for (const s of l.steps) walk(s, '');
    for (const t of texts) for (const h of W.find(game, t)) used.add(h.e.w);
    assert.deepEqual(all.filter((e) => !used.has(e.w) && !(e.q && !e.a)).map((e) => e.w), { chess: ['ギャンビット'], shogi: [], go: [], mahjong: [] }[game], `${names[game]}：文の中で見つからない言葉`);
  }
  // 長い言葉から先に当てて、別の言葉の一部には当てない
  for (const [game, text, want] of [
    ['chess', 'ルークをオープンファイルへ', 'オープンファイル→オープンファイル'], ['chess', '1手待ちます。相手番です', ''], ['chess', 'この手は成り立ちません', ''], ['chess', 'ディスカバードチェックで王手', 'ディスカバードチェック→ディスカバードチェック 王手→チェック'],
    ['chess', 'フィリドールの遺産', ''], ['chess', '2手で詰ませてください', '詰ませて→チェックメイト'],
    ['shogi', '飛車と金の両取り。桂馬を打つと金に取られます', '両取り→両取り'], ['shogi', '4二歩成で「と金」を作る', 'と金→と金'], ['shogi', '王手飛車をかける', '王手飛車→王手飛車'], ['shogi', '金を支えています。支えの駒', '支え→支え'], ['shogi', '角が成って、馬になる', '成って→成る 馬→馬'],
    ['shogi', '玉を囲い終わった。囲いはじめて、囲います。囲いたい', ''], ['shogi', '囲いは、高美濃', '囲い→囲い 高美濃→高美濃'],
    ['go', '白の陣地と、黒の地', '地→地'], ['go', 'コウダテを打つ。シチョウアタリの石', 'コウダテ→コウダテ シチョウアタリ→シチョウアタリ'], ['go', '3つ目の手。8目の損で、6目半', '8目→1目'], ['go', 'この辺の、上の辺', '辺→辺'], ['go', '欠け眼と眼', '欠け眼→欠け眼 眼→眼'],
    ['mahjong', 'プラスでストップ。ラス', 'ラス→ラス'], ['mahjong', 'カンチャンとチートイツ', 'カンチャン→カンチャン チートイツ→七対子'], ['mahjong', '双ポン待ちに役立つ', '双ポン→シャンポン 待ち→待ち'], ['mahjong', '役割と、役に立つ手。役満と役', '役満→役満 役→役'], ['mahjong', 'ノーテン罰符と40符', 'ノーテン罰符→ノーテン罰符 符→符'], ['mahjong', 'できあがり。ツモであがる', 'ツモ→ツモ あがる→アガリ'],
  ]) assert.equal(found(game, text), want, `${names[game]}：「${text}」の点線`);
  // さがす欄：ひらがな・カタカナ・ほかの書き方・説明の文でも引ける
  const hit = (game, q) => [...W.search(game, q)].map((e) => e.w);
  assert.deepEqual([hit('chess', 'ぴん'), hit('mahjong', 'いーぺーこー'), hit('mahjong', 'ﾄｲﾂ').slice(0, 1), hit('chess', 'フォーク'), hit('go', 'ジグザグ'), hit('shogi', 'ぬるぽ').length], [['ピン'], ['一盃口'], ['対子'], ['両取り'], ['シチョウ'], 0], 'さがす欄');
  assert.equal(hit('chess', '').length, W.all('chess').length);
  // 選ぶ問題で、説明を読むと答えが分かる言葉には、点線をつけない
  const quizAt = (id, re) => lessonAt[id].steps.find((s) => s.choices && re.test(s.prompt));
  assert.deepEqual([[...W.answers('go', quizAt('go.katachi', /どんな形/))], [...W.answers('mahjong', quizAt('mahjong.score', /満貫は何点/))], [...W.answers('go', quizAt('go.shicho', /成功/))]], [['空き三角'], ['満貫'], []], '答えが分かる言葉');

  // ── 図が、説明のとおりか（アプリのルールで確かめる） ──
  const board = (game, w) => fig(game, w).board, pos = (game, w) => board(game, w).position, marked = (game, w, kind) => Object.entries(board(game, w).marks).filter(([, k]) => k === kind).map(([q]) => q).sort().join(' ');
  // チェス：はじめの指し方は、手を1つずつ指して、同じ形になるか
  for (const e of W.all('chess')) {
    if (!e.f?.moves) continue;
    let b = { ...C.START_POSITION }, turn = 'w';
    for (const m of e.f.moves.split(' ')) { assert.ok(C.colorOf(b[m.slice(0, 2)]) === turn && C.legalMoves(b, m.slice(0, 2)).includes(m.slice(2)), `${e.w}：${m} は指せない`); b = C.applyMove(b, m.slice(0, 2), m.slice(2)); turn = turn === 'w' ? 'b' : 'w'; }
    assert.deepEqual({ ...b }, { ...e.f.board.position }, `${e.w}：図の形`);
  }
  const stuck = (b) => !C.allLegalMoves(b, 'b').length;
  assert.ok(C.inCheck(pos('chess', 'チェック'), 'b') && !stuck(pos('chess', 'チェック')), '図：チェック');
  for (const w of ['チェックメイト', 'バックランクメイト', '窒息詰め', 'アラビアンメイト', 'ボーデンの詰み']) assert.ok(C.inCheck(pos('chess', w), 'b') && stuck(pos('chess', w)), `図：${w}`);
  assert.ok(!C.inCheck(pos('chess', 'ステイルメイト'), 'b') && stuck(pos('chess', 'ステイルメイト')), '図：ステイルメイト');
  assert.equal(marked('chess', '利き', 'move'), [...C.pseudoMoves(pos('chess', '利き'), 'd4')].sort().join(' '), '図：利き');
  { const p = pos('chess', '両取り'); assert.ok(['a8', 'e8'].every((q) => C.pseudoMoves(p, 'c7').includes(q)) && p.a8 === 'r' && p.e8 === 'k', '図：両取り'); }
  assert.ok(!C.legalMoves(pos('chess', 'ピン'), 'e5').length && pos('chess', 'ピン').e5 === 'n', '図：ピン');
  { const p = pos('chess', '串刺し'), q = { ...p }; delete q.e8; assert.ok(C.inCheck(p, 'b') && C.pseudoMoves(q, 'a8').includes('h8'), '図：串刺し'); }
  for (const [w, from] of [['ディスカバードアタック', 'e4'], ['ディスカバードチェック', 'e4']]) { const p = pos('chess', w), q = { ...p }; delete q[from]; assert.ok(!C.isAttacked(p, 'e8', 'w') && C.isAttacked(q, 'e8', 'w'), `図：${w}`); }
  assert.ok(C.pseudoMoves(pos('chess', 'ディスカバードチェック'), 'e4').includes('b7'), '図：ディスカバードチェック（b7）');
  { const p = pos('chess', '両王手'); assert.equal(['e1', 'f6'].filter((q) => C.pseudoMoves(p, q).includes('e8')).length, 2, '図：両王手'); }
  assert.ok(marked('chess', 'オポジション', 'kiki') === 'd6 e6 f6' && !C.legalMoves(pos('chess', 'オポジション'), 'e7').some((q) => ['d6', 'e6', 'f6'].includes(q)), '図：オポジション');
  const files = (w, c, p) => Object.entries(pos('chess', w)).filter(([, x]) => x === p).map(([q]) => q[0]).filter((x) => c.includes(x)).length;
  assert.deepEqual([files('パスポーン', 'cde', 'p'), files('二重ポーン', 'e', 'P'), files('孤立ポーン', 'ce', 'p'), files('孤立ポーン', 'd', 'p'), files('オープンファイル', 'e', 'p') + files('オープンファイル', 'e', 'P')], [0, 2, 0, 1, 0], '図：ポーンの形');
  { const p = pos('chess', '悪いビショップ'), dark = (q) => (q.charCodeAt(0) + Number(q[1])) % 2 === 0; assert.ok(Object.entries(p).filter(([, x]) => x === 'P').every(([q]) => dark(q) === dark('c1')), '図：悪いビショップ'); }
  {
    // キングの攻めと守り：壁が守る3マス・穴・番人・奥の段・捨て駒
    const has = (p, f, t) => C.attacks(p, f, { w: 8, h: 8 }).includes(t), by = (p, t, k) => Object.keys(p).filter((q) => p[q] === k && has(p, q, t)), [wall, hole, guard, back, gift] = ['壁', '穴', '番人', '奥の段', '捨て駒'].map((w) => pos('chess', w)), mv = (p, x) => C.applyMove(p, x.slice(0, 2), x.slice(2, 4), { w: 8, h: 8 });
    assert.ok(['f6', 'g6', 'h6'].every((t) => by(wall, t, 'p').length) && ['f7', 'g7', 'h7'].every((q) => wall[q] === 'p') && wall.g8 === 'k', '図：壁');
    assert.ok(['f6', 'h6'].every((t) => !by(hole, t, 'p').length) && hole.g6 === 'p' && hole.f6 === 'B' && hole.h6 === 'Q', '図：穴');
    assert.ok(by(guard, 'h7', 'n').join() === 'f6' && !stuck(mv(guard, 'd3h7')) && stuck(mv((({ f6, ...o }) => o)(guard), 'd3h7')), '図：番人');
    assert.ok(back.e8 === 'R' && C.inCheck(back, 'b') && stuck(back) && ['f7', 'g7', 'h7'].every((q) => back[q] === 'p'), '図：奥の段');
    const g1 = mv(gift, 'h3h7'); assert.ok(gift.h3 === 'R' && C.inCheck(g1, 'b') && C.allLegalMoves(g1, 'b').map((m) => m.from + m.to).join() === 'h8h7' && stuck(mv(mv(g1, 'h8h7'), 'g4h5')), '図：捨て駒');
  }

  // 将棋：動けるマス・王手・詰みの形
  const five = { w: 5, h: 5 }, kingAt = (p) => Object.keys(p).find((q) => p[q] === 'k');
  const hits = (p, q, sh) => Object.keys(p).filter((x) => S.colorOf(p[x]) !== S.colorOf(p[q]) && S.pseudoMoves(p, x, sh).includes(q));
  for (const w of ['利き', 'と金', '竜', '馬', '成銀']) { const p = pos('shogi', w), [q] = Object.keys(p); assert.equal(marked('shogi', w, 'move'), [...S.pseudoMoves(p, q, { ...S.BIG, ...five })].sort().join(' '), `図：${w}`); }
  for (const w of ['王手', '合駒']) assert.ok(hits(pos('shogi', w), kingAt(pos('shogi', w)), S.BIG).length === 1, `図：${w}`);
  { const p = pos('shogi', '合駒'); for (const q of marked('shogi', '合駒', 'ok').split(' ')) assert.ok(!hits({ ...p, [q]: 'p' }, '31', S.BIG).length, `図：合駒（${q}）`); }
  const mated = (p) => S.isMate({ board: { ...p }, hands: { b: {}, w: {} }, turn: 'w' }, S.BIG);
  for (const w of ['詰み', '支え', '頭金', '腹金', '尻金', '打ち歩詰め']) assert.ok(mated(pos('shogi', w)), `図：${w}`);
  assert.ok(mated({ ...pos('shogi', '詰めろ'), 22: 'G' }) && !hits(pos('shogi', '詰めろ'), '21', S.BIG).length, '図：詰めろ');
  { const { 43: gold, ...rest } = pos('shogi', '開き王手'); assert.ok(gold === 'G' && hits({ ...rest, 43: gold }, '31', S.BIG).join() === '35' && !hits({ ...rest, 33: gold }, '31', S.BIG).length, '図：開き王手（3三の金がどくと、飛車の王手）'); }
  assert.ok(pos('shogi', '捨て駒')[41] === 'G' && /^\d1 \d1 \d1$/.test(marked('shogi', '下段', 'target')), '図：捨て駒・下段');
  assert.equal(Object.keys(pos('shogi', '両王手')).filter((q) => ['47', '53'].includes(q) && S.pseudoMoves(pos('shogi', '両王手'), q, S.BIG).includes('59')).length, 2, '図：両王手');
  for (const w of ['両取り', '割り打ちの銀', 'ふんどしの桂', '王手飛車', '十字飛車']) { const f = board('shogi', w), from = f.arrows[0].from; assert.ok(f.arrows.length === 2 && f.arrows.every((a) => a.from === from && S.pseudoMoves(f.position, from, S.BIG).includes(a.to) && S.colorOf(f.position[a.to]) === 'w'), `図：${w}`); }
  assert.ok(marked('shogi', '二歩', 'ng') === '32 33 35' && pos('shogi', '二歩')[34] === 'P', '図：二歩');
  { const p = { ...pos('shogi', '焦点の歩') }; assert.equal(['41', '21'].filter((q) => S.pseudoMoves(p, q, S.BIG).includes('32')).length, 2, '図：焦点の歩'); }
  { const p = pos('shogi', '角道'); assert.ok(S.pseudoMoves(p, '88', S.BIG).includes('33'), '図：角道'); }
  { const p = pos('shogi', '一間竜'); assert.ok(p[31] === '+R' && p[51] === 'k' && !p[41], '図：一間竜'); }
  for (const [w, q] of [['居飛車', '28'], ['四間飛車', '68'], ['中飛車', '58'], ['振り飛車', '68']]) assert.equal(pos('shogi', w)[q], 'R', `図：${w}`);
  { const f = board('shogi', '高美濃'), p = f.position; assert.ok(['28K', '38S', '49G', '47G'].every((x) => p[x.slice(0, 2)] === x[2]) && !p[58] && S.pseudoMoves({ 58: 'G' }, '58', S.BIG).includes('47') && f.arrows[0].from + f.arrows[0].to === '5847', '図：高美濃'); }
  assert.ok(marked('shogi', '角の頭', 'target') === '87' && pos('shogi', '角の頭')[88] === 'B', '図：角の頭');
  for (const w of ['居玉', '居飛車', '振り飛車', '四間飛車', '中飛車', '舟囲い', '穴熊', '矢倉', '高美濃']) { const p = pos('shogi', w), c = {}; for (const x of Object.values(p)) c[x] = (c[x] || 0) + 1; assert.ok(c.K === 1 && (c.G || 0) <= 2 && (c.S || 0) <= 2 && (c.P || 0) <= 9 && new Set(Object.keys(p).filter((q) => p[q] === 'P').map((q) => q[0])).size === (c.P || 0), `図：${w}（駒の数）`); }

  // 囲碁：呼吸点・取れる形・地の数
  const goFig = (w) => { const f = fig('go', w).go, p = GO.parse(f.board), at = (x, y) => (y - 1) * p.n + x - 1; return { ...p, f, at, a: p.labels.a }; };
  const libs = (s, n, i) => GO.group(s, n, i).libs.length;
  { const { s, n, at } = goFig('呼吸点'); assert.equal(libs(s, n, at(3, 3)), 4, '図：呼吸点'); }
  { const g = goFig('アタリ'), [w] = GO.groups(g.s, g.n, 'O'); assert.equal(w.libs.length, 1, '図：アタリ'); }
  { const g = goFig('着手禁止点'); assert.equal(GO.play(g.s, g.n, g.a, 'O').illegal, 'suicide', '図：着手禁止点'); }
  { const g = goFig('コウ'), r = GO.play(g.s, g.n, g.a, 'X'); assert.ok(r.captured.length === 1 && r.ko === r.captured[0] && GO.play(r.s, g.n, r.ko, 'O').captured.length === 1, '図：コウ'); }
  { const g = goFig('シチョウ'), w = GO.groups(g.s, g.n, 'O'); assert.ok(w.length === 1 && w[0].libs.length === 1, '図：シチョウ'); }
  for (const w of ['ゲタ', 'オイオトシ']) {   // A に打つと、白がどう受けても取れる
    const g = goFig(w), r = GO.play(g.s, g.n, g.a, 'X'), t = w === 'ゲタ' ? g.at(5, 5) : g.at(4, 8);
    assert.ok(g.s[t] === 'O' && !r.illegal && libs(r.s, g.n, t) === (w === 'ゲタ' ? 2 : 1), `図：${w}`);   // ゲタは、アタリにせずに、はなれた所から
    for (const i of [...GO.legalMoves(r.s, g.n, 'O', r.ko)]) { const q = GO.play(r.s, g.n, i, 'O', r.ko); assert.ok(q.s[t] !== 'O' || GO.canCapture(q.s, g.n, t, q.ko), `図：${w}（白が ${GO.ptName(g.n, i)} に受けたとき）`); }
  }
  { const g = goFig('ウッテガエシ'), r = GO.play(g.s, g.n, g.a, 'X'), [i] = GO.group(r.s, g.n, g.a).libs, q = GO.play(r.s, g.n, i, 'O', r.ko), z = GO.play(q.s, g.n, g.a, 'X', q.ko); assert.ok(q.captured.length === 1 && z.captured.length === 5, '図：ウッテガエシ'); }
  { const g = goFig('両アタリ'), r = GO.play(g.s, g.n, g.a, 'X'); assert.equal([...GO.groups(r.s, g.n, 'O')].map((x) => x.libs.length).join(), '1,1', '図：両アタリ'); }
  { const g = goFig('カケツギ'), r = GO.play(g.s, g.n, g.a, 'O'); assert.equal(libs(r.s, g.n, g.a), 1, '図：カケツギ'); }
  for (const w of ['切れ目', 'つなぎ', 'カケツギ']) { const g = goFig(w), r = GO.play(g.s, g.n, g.a, 'X'); assert.ok(GO.groups(g.s, g.n, 'X').length > 1 && GO.groups(r.s, g.n, 'X').length === 1, `図：${w}`); }
  const room = (g, i) => { const seen = new Set([i]); for (const k of seen) for (const [x, y] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const X = (k % g.n) + x, Y = Math.floor(k / g.n) + y, j = Y * g.n + X; if (X >= 0 && Y >= 0 && X < g.n && Y < g.n && g.s[j] === '.') seen.add(j); } return seen.size; };
  for (const [w, x, stones] of [['隅', 1, 4], ['辺', 4, 6]]) { const g = goFig(w); assert.deepEqual([room(g, g.at(x, 1)), [...g.s].filter((c) => c === 'X').length], [4, stones], `図：${w}`); }
  { const g = goFig('ダメ'), near = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => g.s[g.a + x + y * g.n]); assert.ok(near.includes('X') && near.includes('O'), '図：ダメ'); }
  { const g = goFig('天元'); assert.equal(g.s[g.at(5, 5)], 'X', '図：天元'); }

  // 麻雀：待ち・役・牌の数
  const flat2 = (sets) => sets.flat(), rowsAt = (w) => Object.fromEntries(fig('mahjong', w).rows.map(([k, sets]) => [k, [...flat2(sets)]]));
  for (const w of ['両面', 'カンチャン', 'ペンチャン', 'シャンポン', '単騎', 'ノベタン', '亜両面', '3面張']) {
    // 足りない分を、字牌の組でうめて13枚にする
    const r = rowsAt(w), have = r['持っている牌'], left = 13 - have.length, fill = [...['z1', 'z2', 'z3', 'z4'].slice(0, Math.floor(left / 3)).flatMap((t) => [t, t, t]), ...(left % 3 === 2 ? ['z5', 'z5'] : [])];
    assert.equal(have.length + fill.length, 13, `図：${w}`);
    assert.deepEqual([...M.waits(M.sortTiles([...have, ...fill]))].filter((t) => t[0] !== 'z').sort(), [...r['待ち']].sort(), `図：${w}の待ち`);
  }
  const allRows = W.all('mahjong').filter((e) => e.f?.rows);
  for (const e of allRows) for (const [, sets] of e.f.rows) for (const n of M.toCounts([...flat2(sets)])) assert.ok(n <= 4, `図：${e.w}（同じ牌が5枚）`);
  const yakuOf = (tiles, melds = []) => [...M.evaluateHand(M.sortTiles(tiles), { winTile: tiles[tiles.length - 1], seatWind: 'z2', roundWind: 'z1', melds }).list].join(' ');
  for (const [w, key] of [['タンヤオ', 'tanyao'], ['ホンイツ', 'honitsu'], ['チンイツ', 'chinitsu'], ['七対子', 'chiitoi']]) { const t = rowsAt(w)['']; assert.ok(t.length === 14 && M.isWin(t) && yakuOf(t).split(' ').includes(key), `図：${w}（${yakuOf(t)}）`); }
  assert.ok(yakuOf(rowsAt('トイトイ')['手の中'], [rowsAt('トイトイ')['ポンした組']]).split(' ').includes('toitoi'), '図：トイトイ');
  { const r = rowsAt('ピンフ'); assert.deepEqual([...M.waits(M.sortTiles(r['']))].sort(), [...r['待ち']].sort(), '図：ピンフの待ち'); assert.ok(yakuOf([...r[''], 's2']).split(' ').includes('pinfu'), '図：ピンフ'); }
  { const t = rowsAt('国士無双')['']; assert.ok(t.length === 14 && M.isKokushi(t), '図：国士無双'); }
  assert.deepEqual([rowsAt('スジ')['捨ててある'], rowsAt('スジ')['スジ']].map((x) => x.join()), ['p4', 'p1,p7'], '図：スジ');
  assert.ok(rowsAt('ヤオチュー牌')[''].every((t) => M.isYaochu(t)) && new Set(rowsAt('ヤオチュー牌')['']).size === 13, '図：ヤオチュー牌');
  { const t = fig('mahjong', 'テンパイ').tiles; assert.equal([...M.waits(M.sortTiles(t))].join(), 's6,s9', '図：テンパイ'); }
  assert.equal([...K.isolated(fig('mahjong', '孤立牌').kiru)].join(), 'z1', '図：孤立牌'); assert.equal([...K.kiruSplit(fig('mahjong', '5ブロック').kiru)].filter((b) => b.kind !== 'one').length, 6, '図：5ブロック');
  { const r = rowsAt('フリテン'); assert.deepEqual([...M.waits(M.sortTiles([...r['持っている牌'], 'z1', 'z1', 'z1', 'z2', 'z2', 'z2', 'z3', 'z3', 'z3', 'z5', 'z5']))].sort(), ['m3', 'm6'], '図：フリテン'); }
}

// ── チェス「タダで取られない・タダで取る」「両取り・ピン・串刺し」 ──
const OPT = { w: 8, h: 8 }, worth = (p) => ({ P: 1, N: 3, B: 3, R: 5, Q: 9, K: 99 })[p.toUpperCase()], rival = (c) => (c === 'w' ? 'b' : 'w');
const legal = (b, side) => C.allLegalMoves(b, side, OPT), go2 = (b, x) => C.applyMove(b, x.slice(0, 2), x.slice(2, 4), OPT), name = (m) => m.from + m.to;
/** 深さを決めて読む（時間ではなく深さなので、結果は毎回同じ）。ポーン1枚＝1点 */
const read = (b, side, only) => C.deep.think(b, side, OPT, { depth: 8, timeMs: 120000, only }).score / 100;
/** そのマスでの取り合いを、指せる手だけで最後まで数えた得（side が先に取る。取らなくてもよい） */
const swap = (b, q, side) => Math.max(0, ...Object.keys(b).filter((f) => C.colorOf(b[f]) === side && C.legalMoves(b, f, OPT).includes(q)).map((f) => worth(b[q]) - swap(C.applyMove(b, f, q, OPT), q, rival(side))));
/** そのマスに届いている side の駒（守りを数えるときは、そこの駒が相手の駒に変わったと考える） */
const reach = (b, q, side) => K.realAttackers('chess', b[q] && C.colorOf(b[q]) === side ? { ...b, [q]: side === 'w' ? 'p' : 'P' } : b, q, side, OPT).map((a) => a.from).sort().join(' ');
const mates = (b, x) => C.gameStatus(go2(b, x), rival(C.colorOf(b[x.slice(0, 2)])), OPT) === 'checkmate';
const can = (b, x) => C.legalMoves(b, x.slice(0, 2), OPT).includes(x.slice(2, 4));
// 選択問題の説明が、盤の上でも本当か（レッスンの何番目のステップか）
const FACTS = {
  'chess.tada-nani 5': (b) => reach(b, 'd5', 'b') === 'e6' && swap(b, 'd5', 'w') === 0,
  'chess.tada-nerai 5': (b) => mates(b, 'h4f2') && reach(b, 'e4', 'w') === 'c3 d3' && reach(b, 'h2', 'w') === 'h1',
  'chess.tada-mamoru 3': (b) => reach(b, 'c3', 'b') === 'd4' && reach(b, 'c3', 'w') === 'b2' && swap(b, 'c3', 'b') === 2,
  'chess.tada-kazu 2': (b) => reach(b, 'e5', 'w') === 'e1 f3' && reach(b, 'e5', 'b') === 'd6',
  'chess.tada-kazu 6': (b) => reach(b, 'd5', 'w') === 'b3 c3' && reach(b, 'd5', 'b') === 'e6 f6' && swap(b, 'd5', 'w') === 0,
  'chess.tada-kazu 7': (b) => reach(b, 'e4', 'b') === 'b7 f6' && reach(b, 'e4', 'w') === 'd3' && swap(b, 'e4', 'b') === 3,
  'chess.tada-wana 4': (b) => { const a = go2(b, 'f3e5'); return can(a, 'g4d1') && !can(b, 'g4d1') && reach(a, 'e5', 'b') === ''; },
  'chess.tada-wana 5': (b) => { const a = go2(b, 'e3a7'), c = go2(a, 'b7b6'); return reach(a, 'a7', 'b') === '' && can(a, 'b7b6') && C.legalMoves(c, 'a7', OPT).every((q) => reach(go2(c, `a7${q}`), q, 'b') !== '') && can(c, 'c8b7'); },
  'chess.tada-wana 6': (b) => { const a = go2(b, 'e2e5'), c = go2(a, 'f8e8'); return reach(a, 'e5', 'b') === '' && can(a, 'f8e8') && reach(c, 'e5', 'b') === 'e8' && C.legalMoves(c, 'e5', OPT).every((q) => q[0] === 'e'); },
  'chess.tada-kakunin 4': (b) => { const a = go2(b, 'f3g5'); return mates(a, 'd6h2') && !mates(b, 'd6h2') && reach(a, 'g5', 'b') === ''; },
  'chess.tada-kakunin 5': (b) => can(go2(b, 'f3h4'), 'g4d1') && can(go2(b, 'c4e6'), 'f7e6') && !K.hanging('chess', go2(b, 'h2h3'), 'w', OPT).length && reach(go2(b, 'h2h3'), 'h3', 'w') === 'g2',
};
/** side の駒が、そこから届いている相手の駒（ポーンは数えない） */
const aims = (b, q) => C.pseudoMoves(b, q, OPT).filter((x) => b[x] && C.colorOf(b[x]) !== C.colorOf(b[q]) && !/p/i.test(b[x])).sort().join(' ');
Object.assign(FACTS, {
  // 両取り・ピン・串刺し：守られた駒2枚をねらっても得にならない／ルークが逃げながらビショップを守る／クイーンの後ろにルーク
  'chess.kachi-rooks2 3': (b) => { const a = go2(b, 'b5b7'); return C.inCheck(a, 'b', OPT) && can(a, 'c7b7') && reach(a, 'b7', 'w') === '' && C.legalMoves(a, 'c7', OPT).some((q) => q[1] === '8'); },
  'chess.kachi-trade 6': () => ['N', 'B'].every((p) => C.insufficientMaterial({ e1: 'K', d4: p, e8: 'k' })) && !C.insufficientMaterial({ e1: 'K', d4: 'P', e8: 'k' }),
  'chess.waza-tashika 2': (b) => aims(b, 'd4') === 'c6 e6' && reach(b, 'c6', 'b') === 'b7' && reach(b, 'e6', 'b') === 'f7' && reach(b, 'd4', 'b') === '' && !swap(b, 'c6', 'w') && !swap(b, 'e6', 'w'),
  'chess.waza-tashika 3': (b) => { const a = go2(b, 'a6b7'), c = go2(a, 'a8d8'); return aims(a, 'b7') === 'a8 d7' && !reach(b, 'a8', 'b') && !reach(b, 'd7', 'b') && !reach(a, 'b7', 'b') && can(a, 'a8d8') && reach(c, 'd7', 'b') === 'd8' && !swap(c, 'd7', 'w') && !swap(c, 'd8', 'w'); },
  'chess.waza-kushi 2': (b) => { const { d5: q, ...rest } = b; return aims(b, 'e4') === 'd5' && q === 'q' && aims(rest, 'e4') === 'a8' && b.a8 === 'r'; },
});
/** 答えの手が、ほかのどの手よりも need 点以上得か。説明つきの間違い（misses）は、いちばん良い答えよりは悪いか */
function chessBest(id, b, s, need) {
  const ans = s.answers.map(name), miss = Object.keys(s.misses || {}), all = legal(b, 'w').map(name);
  for (const a of ans) assert.ok(all.includes(a), `${id}：答え ${a} が指せない`);
  for (const a of miss) assert.ok(all.includes(a) && !ans.includes(a), `${id}：説明つきの間違い ${a} がおかしい`);
  if (s.practice) {
    // やり方を指定した練習：pawn＝ポーンを動かして守る手、retake＝直前に動いた駒を取る手が、全部答えに入っているか
    const to = s.reply?.to, want = all.filter((a) => (s.practice === 'pawn' ? b[a.slice(0, 2)] === 'P' && !b[a.slice(2)] && !K.hanging('chess', go2(b, a), 'w', OPT).length : a.slice(2) === to));
    assert.equal([...ans].sort().join(), want.sort().join(), `${id}：練習の答え`);
    return Infinity;
  }
  const mv = (a) => ({ from: a.slice(0, 2), to: a.slice(2) }), got = ans.map((a) => read(b, 'w', [mv(a)])), rest = all.filter((a) => !ans.includes(a) && !miss.includes(a)).map(mv);
  const gap = rest.length ? Math.min(...got) - read(b, 'w', rest) : Infinity;
  assert.ok(gap >= need, `${id}：ほかの手との差が ${gap.toFixed(1)}点しかない`);
  for (const a of miss) assert.ok(Math.max(...got) - read(b, 'w', [mv(a)]) >= 0.5, `${id}：間違いとした ${a} が、答えとほとんど同じ`);
  return gap;
}
// 盤を押して答える問題の、答えのマス（下で、アプリの計算とも、ここでの数え直しとも合うかを見る）
const TAPS = { 'chess.waza-nani 2': 'a8 e8', 'chess.waza-knight 2': 'f7', 'chess.waza-queen 2': 'a5 e8', 'chess.waza-pin 2': 'c6 e7', 'chess.waza-fusegu 2': 'f2', 'chess.waza-hazusu 2': 'e2' };
let chessProblems = 0, chessLow = [Infinity, ''], chessReplies = 0;
for (const l of [...tada, ...waza, ...kachi]) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}`, b = s.board?.position || s.board;
  if (s.type === 'quiz') { chessProblems++; assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：答えの番号か、はずれの理由`); assert.ok(FACTS[id]?.(b), `${id}：説明が盤と合わない`); }
  if (!b) return;
  // 局面として正しいか：駒の数・端の段のポーン・動かし終わった側への王手
  const n = {}; for (const [q, p] of Object.entries(b)) { n[p] = (n[p] || 0) + 1; assert.ok(!(/p/i.test(p) && /[18]/.test(q[1])), `${id}：端の段にポーン ${q}`); }
  for (const [k, m] of Object.entries({ K: 1, Q: 1, R: 2, B: 2, N: 2, P: 8 })) for (const c of [k, k.toLowerCase()]) assert.ok((n[c] || 0) <= m && (k !== 'K' || n[c] === 1), `${id}：${c} が ${n[c] || 0}枚`);
  if (s.type === 'danger') {
    chessProblems++;
    // 答えになる駒（コーチの判定）が、取り合いを最後まで数えた結果と同じか。取ったあとに、思わぬ損（詰まされるなど）がないか
    const side = s.take ? 'b' : 'w', by = rival(side), mine = Object.keys(b).filter((q) => C.colorOf(b[q]) === side && !/k/i.test(b[q])), real = mine.map((q) => [q, swap(b, q, by)]).filter((x) => x[1] > 0);
    assert.ok(!C.inCheck(b, by, OPT) || !s.take, `${id}：王手がかかっている`);
    assert.equal(K.hanging('chess', b, side, OPT).map((h) => h.sq).sort().join(), real.map((x) => x[0]).sort().join(), `${id}：危ない駒の判定が、取り合いを数えた結果とちがう`);
    assert.ok(real.length, `${id}：答えの駒がない`);
    const lead = Object.values(b).reduce((v, p) => v + (/k/i.test(p) ? 0 : (C.colorOf(p) === by ? 1 : -1) * worth(p)), 0);
    for (const [q, g] of real) { const v = read(b, by, legal(b, by).filter((m) => m.to === q)); assert.ok(v >= lead + g - 2, `${id}：${q} を取ると、あとで損をする（${v.toFixed(1)}点）`); }
  }
  if (l.id.startsWith('chess.waza-') || (l.id.startsWith('chess.kachi-') && s.type === 'bestmove')) {
    // 図や問題の形に、気づいていない1手詰めが残っていないか（矢印の手を指したあとも見る）
    const shown = [b, ...(s.board.arrows || []).filter((a) => a.c === 'tone' && b[a.from] && C.colorOf(b[a.from]) === 'w' && can(b, a.from + a.to)).map((a) => go2(b, a.from + a.to))];
    for (const x of shown) assert.ok(!C.findMateIn1(x, 'b', OPT).length, `${id}：黒に1手詰めがある`);
    assert.ok(!C.findMateIn1(b, 'w', OPT).length, `${id}：白に1手詰めがある`);
  }
  if (s.type === 'scan') {
    // 行き先を1つずつ調べる問題：2枚以上に届いて、取られないマスが、ちょうど1つか。自分の駒なら、それがいちばん良い手か
    chessProblems++;
    const me = C.colorOf(b[s.from]), to = C.legalMoves(b, s.from, OPT), ok = to.filter((q) => { const a = go2(b, s.from + q); return aims(a, q).includes(' ') && !reach(a, q, rival(me)); });
    assert.equal(ok.join(' '), TAPS[id], `${id}：両取りになるマス`); assert.ok(to.length >= 5, `${id}：行けるマスが少ない`);
    assert.equal(Object.entries(wazaTool.scanSpots(s, OPT)).filter((x) => x[1].fork).map((x) => x[0]).join(' '), TAPS[id], `${id}：アプリの計算`);
    if (me === 'w') chessBest(id, b, { answers: [{ from: s.from, to: ok[0] }] }, 1);
    return;
  }
  if (s.type === 'cpick') {
    chessProblems++;
    const side = s.side || 'b', own = Object.keys(b).filter((q) => C.colorOf(b[q]) === side), king = own.find((q) => /k/i.test(b[q]));
    const ok = s.find === 'hit' ? aims(b, s.by).split(' ') : own.filter((q) => (s.find === 'pinned' ? q !== king && !C.inCheck(b, side, OPT) && C.inCheck(Object.fromEntries(Object.entries(b).filter((x) => x[0] !== q)), side, OPT) : !/[pk]/i.test(b[q]) && !reach(b, q, side)));
    assert.equal(ok.sort().join(' '), TAPS[id], `${id}：答えの駒`); assert.equal([...wazaTool.pickAnswer(s, OPT)].sort().join(' '), TAPS[id], `${id}：アプリの計算`);
    return;
  }
  if (s.type !== 'bestmove') return;
  chessProblems++;
  assert.ok(!C.inCheck(b, 'b', OPT), `${id}：黒に王手がかかっている`);
  if (s.show) wazaCheck(id, b, s);
  const gap = chessBest(id, b, s, 1); if (gap < chessLow[0]) chessLow = [gap, id];
  const f = s.follow; if (!f) return;
  for (const a of s.answers) {
    // 続きのある問題：相手の応手が、相手のいちばん良い手か、それに近いか。次の答えも、はっきり得か
    const mid = go2(b, name(a)); assert.ok(can(mid, name(f.reply)), `${id}：相手の応手が指せない`);
    const loss = read(mid, 'b') - read(mid, 'b', [f.reply]); assert.ok(loss <= 1, `${id}：相手の応手が、いちばん良い手より ${loss.toFixed(1)}点悪い`);
    const next = go2(mid, name(f.reply)), ok = f.answers.filter((q) => next[q.from] && C.colorOf(next[q.from]) === 'w' && can(next, name(q))); assert.ok(ok.length, `${id}：続きの答えが指せない`);
    chessBest(`${id}の続き`, next, { ...f, answers: ok }, 0.6);
    if (s.show) wazaCheck(`${id}の続き`, next, { ...s, ...f, answers: ok });
  }
});
/**
 * まちがいのあとに、黒の応手を盤の上で見せる問題（show）：
 *   説明つきの間違いのあとに見せる手が、黒のいちばん良い手とほとんど同じ良さか。説明に書いた「どの駒に取られるか」と合っているか。
 *   黒のねらい（threat）は、ほんとうに両取りか。両取りの問題（aim: 'fork'）の答えは、コーチの判定でも両取りか
 */
function wazaCheck(id, b, s) {
  const NAME = { K: 'キング', Q: 'クイーン', R: 'ルーク', B: 'ビショップ', N: 'ナイト', P: 'ポーン' };
  for (const [k, text] of Object.entries(s.misses || {})) {
    const m = { from: k.slice(0, 2), to: k.slice(2) }, after = go2(b, k), r = wazaTool.chessReply(s, m, b, after, 'w', OPT);
    if (s.replies?.[k]) assert.equal(r && r.from + r.to, s.replies[k], `${id}：${k} のあとの応手`);
    if (!r) continue;
    chessReplies++;
    assert.ok(can(after, r.from + r.to), `${id}：${k} のあとの応手が指せない`);
    const loss = read(after, 'b') - read(after, 'b', [{ from: r.from, to: r.to }]);
    assert.ok(loss <= 1, `${id}：${k} のあとに見せる手が、黒のいちばん良い手より ${loss.toFixed(1)}点悪い`);
    const said = [...text.replace(/<[^>]+>/g, '').matchAll(/(キング|クイーン|ルーク|ビショップ|ナイト|ポーン)(?:に(?:取|、)|が(?:まっすぐ)?届いて)/g)].map((x) => x[1]);
    if (r.kind === 'take' && said.length) assert.ok(said.includes(NAME[after[r.from].toUpperCase()]), `${id}：${k} の説明は「${said.join('・')}」、盤で取るのは${NAME[after[r.from].toUpperCase()]}`);
  }
  if (s.threat) {
    const a = go2(b, s.threat); assert.ok(can(b, s.threat) && aims(a, s.threat.slice(2)).includes(' ') && !reach(a, s.threat.slice(2), 'w'), `${id}：黒のねらいが両取りではない`);
    for (const q of s.answers) { const c = go2(b, name(q)), t = s.threat.slice(2); assert.ok(!can(c, s.threat) || !aims(go2(c, s.threat), t).includes(' ') || reach(go2(c, s.threat), t, 'w'), `${id}：答えのあとも、両取りが残る`); }
  }
  const want = s.aim === 'fork' ? '両取り' : id.startsWith('chess.waza-pin ') && !id.endsWith('続き') ? 'ピン' : id.startsWith('chess.waza-kushi') && !id.endsWith('続き') ? '串刺し' : null;
  if (want) for (const q of s.answers) assert.equal(wazaTool.chessTactic(b, go2(b, name(q)), q, 'w', OPT)?.name, want, `${id}：コーチの判定`);
}
{
  // コーチの判定：取られるだけの手・前からの形・守られた駒をねらっただけの手を、技とは言わない
  const pos = (t) => Object.fromEntries(t.split(' ').map((x) => [x.slice(1), x[0]])), tac = (t, m) => { const b = pos(t); return wazaTool.chessTactic(b, go2(b, m), { from: m.slice(0, 2), to: m.slice(2) }, 'w', OPT)?.name || null; };
  for (const [t, m, want, what] of [
    ['Kg1 Nd5 kg8 qc8 pg7 ph7', 'd5e7', '両取り', 'キングとクイーン'], ['Kg1 Nd5 kg8 qc8 bd6 pg7', 'd5e7', null, '着いたマスで取られる'],
    ['Kg1 Nb3 kg8 bc6 be6 pb7 pf7', 'b3d4', null, '守られた駒2枚'], ['Kg1 Nb3 kg8 bc6 be6', 'b3d4', '両取り', '守りのない駒2枚'],
    ['Kg1 Ra1 ke8 ne5 pd6', 'a1e1', 'ピン', '後ろにキング'], ['Kg1 Re2 ke8 ne5', 'e2e1', null, '前からピンしていた'], ['Kg1 Ra1 ke8 pe5', 'a1e1', null, '前がポーン'],
    ['Kg1 Bc4 Qf3 ke8 ne7 bf8 rh8 pf7 pg7', 'f3f7', null, 'チェックだが、ほかの2枚は守られている'], ['Kg1 Ra1 kc8 rh8 bg7', 'a1a8', null, 'キングの後ろのルークが、守られている'],
    ['Kg1 Rb1 kc8 rh8', 'b1b8', null, 'となりに来たルークを、キングに取られる'], ['Kg1 Ra1 kc8 rh8', 'a1a8', '串刺し', 'キングの後ろにルーク'], ['Kg1 Bh4 qf4 ke8 pg7', 'h4g3', null, '1枚だけ'],
  ]) assert.equal(tac(t, m), want, `コーチの判定：${what}`);
}

// ── チェス「勝ちきる」 ──
// 駒の少ない終盤は、全部の局面を最後まで計算して、答えを決めてある。ここでは、アプリの表とは別の書き方で、もう1つの表を作って確かめる。
// マスは 0〜63（a1＝0、b1＝1、a2＝8）。値＝白があと何手で詰ませられるか（黒番で、もう詰んでいる局面は 0）。NONE＝詰ませられない
const NONE = 99, xOf = (q) => q & 7, yOf = (q) => q >> 3, nextTo = (a, b) => a !== b && Math.abs(xOf(a) - xOf(b)) < 2 && Math.abs(yOf(a) - yOf(b)) < 2;
const SQ64 = [...Array(64).keys()], NEAR8 = SQ64.map((a) => SQ64.filter((b) => nextTo(a, b))), num = (q) => 'abcdefgh'.indexOf(q[0]) + (q[1] - 1) * 8, sqOf64 = (n) => 'abcdefgh'[xOf(n)] + (yOf(n) + 1);
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]], RAYS = { R: STRAIGHT, Q: [...STRAIGHT, [1, 1], [1, -1], [-1, 1], [-1, -1]] };
/** マス q の駒 k が、t に届くか。a・b（ほかの駒のマス）は通りぬけられない */
const hitsOn = (k, q, t, a, b) => {
  const dx = xOf(t) - xOf(q), dy = yOf(t) - yOf(q);
  if (k === 'P') return dy === 1 && Math.abs(dx) === 1;
  if (q === t || !(dx === 0 || dy === 0 || (k === 'Q' && Math.abs(dx) === Math.abs(dy)))) return false;
  const step = Math.sign(dy) * 8 + Math.sign(dx);
  for (let c = q + step; c !== t; c += step) if (c === a || c === b) return false;
  return true;
};
/** 黒のキングが動けるマス（取る手もふくむ）。ps＝白の駒のマス（1つか2つ） */
const blackTo = (set, wk, bk, [p, r]) => NEAR8[bk].filter((t) => t !== wk && !nextTo(t, wk) && !(t !== p && hitsOn(set[0], p, t, wk, r)) && !(r !== undefined && t !== r && hitsOn(set[1], r, t, wk, p)));
/** 白の手を1つずつ fn(もとのマス, 行き先) に渡す。fn が true を返したら、そこで止める */
function eachWhite(set, wk, bk, ps, fn) {
  for (const t of NEAR8[wk]) if (t !== bk && !nextTo(t, bk) && !ps.includes(t) && fn(wk, t)) return true;
  for (let i = 0; i < ps.length; i++) {
    const q = ps[i], o = ps[1 - i];
    // ポーンは1つ前へ（はじめの場所からは2つも）
    if (set[i] === 'P') { for (const t of q < 16 ? [q + 8, q + 16] : [q + 8]) { if (t === wk || t === bk) break; if (fn(q, t)) return true; } continue; }
    for (const [dx, dy] of RAYS[set[i]]) for (let x = xOf(q) + dx, y = yOf(q) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy) { const t = y * 8 + x; if (t === wk || t === bk || t === o) break; if (fn(q, t)) return true; }
  }
  return false;
}
// 盤を回したり裏返したりして、黒のキングを左下の三角（10マス）に写す。ポーンの表は、左右の裏返しだけ
const FOLD = [...Array(8).keys()].map((m) => SQ64.map((q) => { let x = xOf(q), y = yOf(q); if (m & 1) x = 7 - x; if (m & 2) y = 7 - y; return m & 4 ? x * 8 + y : y * 8 + x; }));
const CORNER = SQ64.filter((q) => xOf(q) < 4 && yOf(q) <= xOf(q)), HOW = SQ64.map((q) => FOLD.findIndex((f) => CORNER.includes(f[q]))), LEFT = SQ64.filter((q) => xOf(q) < 4), ENDINGS = {};
/** 局面の番号（白のキング・黒のキング・白の駒） */
function spotOf(set, wk, bk, [p, r]) {
  const f = FOLD[set === 'P' ? xOf(bk) >> 2 : HOW[bk]], home = (set === 'P' ? LEFT : CORNER).indexOf(f[bk]) * 64 + f[wk], a = f[p], b = f[r];
  return r === undefined ? home * 64 + a : (home * 64 + Math.min(a, b)) * 64 + Math.max(a, b);
}
const lookUp = (set, side, wk, bk, ps) => (ENDINGS[set] || makeEnding(set))[side][spotOf(set, wk, bk, ps)];
/** 白が a から t へ指したあとの値。8段目に着いたポーンは、クイーンになる */
const afterWhite = (set, wk, bk, ps, a, t) => (a === wk ? lookUp(set, 'b', t, bk, ps) : set === 'P' && t > 55 ? lookUp('Q', 'b', wk, bk, [t]) : lookUp(set, 'b', wk, bk, ps.map((q) => (q === a ? t : q))));
/** 黒が t の駒を取ったあとの値（残りの駒の表で見る） */
const afterTake = (set, wk, t, ps) => (ps.length === 1 ? NONE : lookUp(set[1 - ps.indexOf(t)], 'w', wk, t, [ps[1 - ps.indexOf(t)]]));
function makeEnding(set) {
  for (const less of set === 'P' ? ['Q'] : set === 'RR' ? ['R'] : []) if (!ENDINGS[less]) makeEnding(less);
  const bks = set === 'P' ? LEFT : CORNER, size = bks.length * 64 ** (set.length + 1), T = (ENDINGS[set] = { w: new Int8Array(size).fill(NONE), b: new Int8Array(size).fill(NONE) }), wait = [], turn = [];
  const places = set === 'RR' ? SQ64.flatMap((a) => SQ64.filter((b) => b > a).map((b) => [a, b])) : SQ64.filter((q) => set !== 'P' || (q > 7 && q < 56)).map((q) => [q]);
  for (const bk of bks) for (const wk of SQ64) if (wk !== bk && !nextTo(wk, bk)) for (const ps of places) {
    if (ps.includes(wk) || ps.includes(bk)) continue;
    const at = spotOf(set, wk, bk, ps), check = ps.some((q, i) => hitsOn(set[i], q, bk, wk, ps[1 - i])), go = blackTo(set, wk, bk, ps);
    // 黒の行き先：局面の番号。駒を取る手は、取ったあとの値を、負の数にして入れておく
    if (go.length) wait.push([at, Int32Array.from(go, (t) => (ps.includes(t) ? -1 - afterTake(set, wk, t, ps) : spotOf(set, wk, t, ps)))]); else if (check) T.b[at] = 0;
    if (!check) turn.push([at, wk, bk, ps]);
  }
  // 短い詰みから順に決めていく（n＝白の手数）。成ったあとの値が使われるあいだは、変化がなくても続ける
  for (let n = 1, still = 0; still < (set === 'P' ? 12 : 1); n++) {
    let ch = 0;
    for (const [at, wk, bk, ps] of turn) if (T.w[at] === NONE && eachWhite(set, wk, bk, ps, (a, t) => afterWhite(set, wk, bk, ps, a, t) < n)) { T.w[at] = n; ch++; }
    for (const [at, go] of wait) if (T.b[at] === NONE && go.every((j) => (j < 0 ? -1 - j : T.w[j]) <= n)) { T.b[at] = n; ch++; }
    still = ch ? 0 : still + 1;
  }
  return T;
}
/** 盤（{ e4: 'Q', … }）を読む：{ set, wk, bk, ps }。表のない形なら null */
function endingOf(b) {
  const at = (p) => Object.keys(b).filter((q) => b[q] === p).map(num), set = Object.values(b).filter((p) => !/k/i.test(p)).sort().join('');
  return ['Q', 'R', 'RR', 'P'].includes(set) ? { set, wk: at('K')[0], bk: at('k')[0], ps: at(set[0]) } : null;
}
/** 白番の手と、その値：{ c1c8: 1, … }。1＝その手で詰み、NONE＝引き分け */
function whiteMoves(b) {
  const { set, wk, bk, ps } = endingOf(b), out = {};
  eachWhite(set, wk, bk, ps, (a, t) => { const v = afterWhite(set, wk, bk, ps, a, t); out[sqOf64(a) + sqOf64(t)] = v === NONE ? NONE : v + 1; });
  return out;
}
/** 黒番の手と、そのあと白があと何手で詰ませるか */
const blackMoves = (b) => { const { set, wk, bk, ps } = endingOf(b); return Object.fromEntries(blackTo(set, wk, bk, ps).map((t) => [sqOf64(bk) + sqOf64(t), ps.includes(t) ? afterTake(set, wk, t, ps) : lookUp(set, 'w', wk, t, ps)])); };
/** 囲い：黒のキングが歩けるマス。守られていない白の駒は、取って通りぬけられる（駒のあったマスは入れない） */
function walk(b) {
  const { set, wk, bk, ps } = endingOf(b), seen = [bk];
  for (const q of seen) for (const t of blackTo(set, wk, q, ps)) if (!seen.includes(t)) seen.push(t);
  return seen.filter((q) => !ps.includes(q)).map(sqOf64);
}
const room = (b) => walk(b).length;
const boardAt = (wk, bk, set, ps) => ({ [sqOf64(wk)]: 'K', [sqOf64(bk)]: 'k', ...Object.fromEntries(ps.map((q, i) => [sqOf64(q), set[i]])) });
let kachiProblems = 0, kachiSpots = 0, kachiWrong = 0;
/** kachi の問題を、続きの最後までたどって確かめる */
function kachiWalk(id, s) {
  const b = s.board, e = endingOf(b), all = legal(b, 'w').map(name), plain = (t) => t.replace(/<[^>]+>/g, '');
  kachiSpots++;
  assert.equal([...wazaTool.kachiErrors(s)].join('／'), '', id);
  assert.ok(!nextTo(num(Object.keys(b).find((q) => b[q] === 'K')), num(Object.keys(b).find((q) => b[q] === 'k'))), `${id}：キングどうしが、となりにいる`);
  const R = Object.fromEntries(all.map((m) => [m, wazaTool.kachiJudge(s, m)]));
  for (const m of all) assert.ok(!/undefined|NaN|null/.test(R[m].text), `${id}：${m} のひとこと`);
  if (s.opts) {
    // A・B・C から選ぶ問題：引き分けになるのは1つだけ。ほかの2つは、書いてあるとおりか
    for (const t of s.opts) { const m = s.from + t, r = R[m], st = C.gameStatus(go2(b, m), 'b', OPT); assert.equal(r.ok, st === 'stalemate', `${id}：${m}`); if (!r.ok) assert.equal(/チェックメイト/.test(r.text), st === 'checkmate', `${id}：${m} の説明`); if (e) assert.equal(whiteMoves(b)[m] === NONE, r.ok, `${id}：${m} の結果`); }
    return;
  }
  // 正解が、表のうえでもいちばん良い手か。同じだけ良い手は、全部入っているか
  const v = whiteMoves(b), best = Math.min(...Object.values(v)), top = all.filter((m) => v[m] === best).sort().join(), ok = all.filter((m) => R[m].ok).sort(), after = Object.fromEntries(all.map((m) => [m, e.set === 'P' && m[3] === '8' ? null : go2(b, m)]));
  assert.equal(Object.keys(v).sort().join(), [...all].sort().join(), `${id}：指せる手が、ルールとちがう`);
  const hang = (m) => after[m] && Object.keys(blackMoves(after[m])).some((x) => after[m][x.slice(2)]), size = Object.fromEntries(all.filter((m) => after[m]).map((m) => [m, room(after[m])]));
  assert.equal(C.kingArea(b, 'b', OPT).length, room(b), `${id}：囲いの広さ`);
  for (const m of all) if (after[m]) assert.equal(R[m].L.area.length, size[m], `${id}：${m} のあとの囲いの広さ`);
  if (s.goal === 'mate') assert.equal(ok.join(), all.filter((m) => v[m] === 1).sort().join(), `${id}：詰む手`);
  else if (s.goal === 'box') {
    const safe = all.filter((m) => v[m] < NONE && !hang(m)), limit = s.max || Math.min(...safe.map((m) => size[m]));
    assert.equal(ok.join(), safe.filter((m) => size[m] <= limit).sort().join(), `${id}：いちばんせまくなる手`);
    assert.ok(ok.every((m) => v[m] <= best + 1), `${id}：せまくなっても、遠まわりになる手が正解（${ok.map((m) => v[m])}、いちばん早いと ${best}）`);
  } else if (e.set === 'P' && !/クイーンに/.test(s.prompt)) assert.equal(ok.join(), all.filter((m) => v[m] < NONE).sort().join(), `${id}：勝てる手`);
  else assert.equal(ok.join(), top, `${id}：いちばん早く詰む手`);
  if (s.goal === 'king') assert.ok(ok.every((m) => b[m.slice(0, 2)] === 'K'), `${id}：キングを近づける問題`);
  // まちがいの手のひとことが、盤のうえでも本当か
  for (const m of all.filter((x) => !ok.includes(x))) {
    kachiWrong++;
    const t = plain(R[m].text), a = after[m] || go2(b, m), st = C.gameStatus(a, 'b', OPT), says = (re) => re.test(t);
    assert.equal(says(/ステイルメイト）/), st === 'stalemate', `${id}：${m} ${t}`);
    assert.equal(says(/取られてしまいました/), C.allLegalMoves(a, 'b', OPT).some((x) => a[x.to]), `${id}：${m} ${t}`);
    if (says(/引き分け/)) assert.equal(v[m], NONE, `${id}：${m} は、引き分けではない`);
    if (says(/まだ勝てます/)) assert.ok(v[m] < NONE, `${id}：${m} は、もう勝てない`);
    if (v[m] === NONE) assert.ok(says(/引き分け/), `${id}：${m} は引き分けなのに、書いていない（${t}）`);
    // 「壁がくずれて、下へ出られる」：正解の手のあとには行けない下のマスへ、行けるようになるか
    const way = /壁のルークが、動いて|壁が、(くずれ|なくなり)|壁をこわして/.test(t) && /黒のキング(?:が|は)、(上|下|左|右|外)へ/.exec(t)?.[1];
    if (way) { const k = Object.keys(b).find((q) => b[q] === 'k'), shut = walk(after[ok[0]]), out = walk(a).filter((q) => !shut.includes(q)); assert.ok(out.some((q) => ({ 上: q[1] > k[1], 下: q[1] < k[1], 左: q[0] < k[0], 右: q[0] > k[0], 外: true })[way]), `${id}：${m} のあとも、${way}へは出られない`); }
    if (says(/^まだ、押せていません.*チェックではない/)) assert.ok(!C.inCheck(a, 'b', OPT), `${id}：${m} はチェック`);
    if (says(/^(まだ、近すぎます)/)) { const k = num(Object.keys(b).find((q) => b[q] === 'k')), to = num(m.slice(2)); assert.ok(NEAR8[k].some((q) => nextTo(q, to)) || NEAR8[k].some((q) => NEAR8[q].some((w) => nextTo(w, to))), `${id}：${m} は、もう遠い`); }
    if (says(/2枚が、?同じ(列|段)/)) { const [x, y] = Object.keys(a).filter((q) => a[q] === 'R'); assert.ok(t.includes('同じ列') ? x[0] === y[0] : x[1] === y[1], `${id}：${m} 並んでいない`); }
    // ポーンの問題：見せる黒の手のあとも、引き分けのままか
    if (R[m].x && !a[R[m].x.to]) assert.equal(blackMoves(a)[name(R[m].x)], NONE, `${id}：${m} のあとに見せる ${name(R[m].x)} では、白がまだ勝てる`);
  }
  if (!s.next) return;
  for (const m of s.good) {
    // 続き：黒の手が、いちばんねばる手か（ポーンを追いかける手は、1手ちがいまで）。書いたマスと同じか
    const bm = blackMoves(after[m]), r = s.next.reply, said = /[a-h][1-8]/.exec(plain(s.next.say || ''));
    assert.ok(bm[r] >= Math.max(...Object.values(bm)) - (e.set === 'P' ? 1 : 0), `${id}：${m} のあとの ${r} は、ねばっていない`);
    assert.ok(!said || said[0] === r.slice(2), `${id}：黒の行き先が、文とちがう`);
const lead = plain(s.next.lead || ''), way = /(上の段|右の列)へ行くしか/.exec(lead)?.[1], just = /([a-h][1-8]) (?:だけです|へ(?:動く|戻る)しか)/.exec(lead)?.[1];
    if (way) assert.ok(Object.keys(bm).every((x) => (way === '上の段' ? x[3] > x[1] : x[2] > x[0])), `${id}：${m} のあと、黒は${way}以外へも行ける`);
    if (just) assert.equal(Object.keys(bm).map((x) => x.slice(2)).join(), just, `${id}：${m} のあと、黒が行けるのは1マスだけではない`);
    kachiWalk(`${id}＞${m}`, wazaTool.kachiNext(s, m));
  }
}
for (const l of kachi) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}`;
  if (s.type !== 'teach' && s.type !== 'play') kachiProblems++;
  if (s.type === 'kachi') kachiWalk(id, s);
  // 1問だけ見ても、意味が通るか（「今日の1問」で、1問だけ出るため）
  if (s.prompt) assert.ok(!/さっき|前の問題|いま見つけた|同じ局面|今度は/.test(s.prompt), `${id}：1問だけでは、意味が通らない`);
});
{
  // 説明の図
  const fig = (n, i) => kachi.find((l) => l.id === `chess.kachi-${n}`).steps[i - 1], pos = (n, i) => fig(n, i).board.position, arrow = (n, i, k = 0) => name(fig(n, i).board.arrows[k]);
  const quick = (b, m) => { const v = whiteMoves(b); return v[m] === Math.min(...Object.values(v)); }, says = (n, i, re) => assert.match(fig(n, i).body.replace(/<[^>]+>/g, ''), re, `${n} ${i}`);
  assert.equal(C.gameStatus(pos('stale', 1), 'b', OPT), 'stalemate'); assert.equal(C.gameStatus(pos('stale', 4), 'b', OPT), 'checkmate'); assert.equal(C.gameStatus(pos('qmate', 1), 'b', OPT), 'checkmate');
  for (const [n, k] of [['rooks1', 0], ['rooks2', 1], ['rface', 0], ['qstop', 0]]) assert.ok(quick(pos(n, 1), arrow(n, 1, k)), `${n} の図の矢印が、いちばん早い手ではない`);
  assert.ok(!quick(pos('rooks2', 1), 'a5g5') && blackMoves(go2(pos('rooks2', 1), 'g4g3')).b6a5 !== undefined, 'rooks2 の図');
  assert.equal(room(pos('qbox', 1)), 6); says('qbox', 1, /もう6マス/); assert.equal(room(pos('qstop', 1)), 2); says('qstop', 1, /2マスだけ/);
  assert.equal(C.gameStatus(go2(pos('qstop', 1), 'e7f7'), 'b', OPT), 'stalemate');
  assert.ok(nextTo(num('e3'), num('f2')) && pos('rwall', 1).e3 === 'K' && pos('rwall', 1).f2 === 'R', 'rwall の図');
  const pawn = pos('pawn', 1), pv = whiteMoves(pawn); assert.equal(Object.keys(pv).filter((m) => pv[m] < NONE).join(), 'h5h6', 'pawn の図：走る手だけが勝ち');
  const tr = pos('trade', 1); assert.ok(can(tr, 'd2d5') && can(go2(tr, 'g1h1'), 'd5d2') && reach(tr, 'd2', 'w') === 'd1' && !C.findMateIn1(tr, 'w', OPT).length && !C.findMateIn1(tr, 'b', OPT).length, 'trade の図');
  // ポーンの歩数と、キングの歩数
  for (const [n, i, p, steps, k, far] of [['pawn', 2, 'a5', 3, 'a8', 4]]) { const b = fig(n, i).board, king = num(Object.keys(b).find((q) => b[q] === 'k')), t = num(k); assert.equal(8 - p[1], steps); assert.equal(Math.max(Math.abs(xOf(king) - xOf(t)), Math.abs(yOf(king) - yOf(t))), far); says(n, 1, /白の番なら、ポーンの歩数が少なければ/); }
}
{
  // アプリの表（キング＋クイーン・ルーク）と、ここの表が、でたらめな局面でも同じか。通しの練習で、黒がいちばんねばる手を選ぶか
  let r = 7; const rnd = (n) => (r = (r * 1103515245 + 12345) % 2147483648) % n;
  for (let k = 0, n = 0; n < 1500; k++) {
    const set = 'QR'[k % 2], wk = rnd(64), bk = rnd(64), p = rnd(64), b = boardAt(wk, bk, set, [p]);
    if (wk === bk || nextTo(wk, bk) || p === wk || p === bk || C.inCheck(b, 'b', OPT)) continue;
    n++;
    const v = whiteMoves(b), app = KXK.moves(b);
    assert.deepEqual(Object.fromEntries(app.map((m) => [name(m), m.n || NONE]).sort()), Object.fromEntries(Object.entries(v).sort()), JSON.stringify(b));
    const a = go2(b, name(app[rnd(app.length)])), x = KXK.reply(a), bm = blackMoves(a), worst = Math.max(...Object.values(bm));
    assert.ok(x ? bm[name(x)] === worst : !Object.keys(bm).length, `黒のねばる手：${JSON.stringify(a)}`);
  }
  const start = kachi.flatMap((l) => l.steps).filter((s) => s.type === 'kachiplay').map((s) => Math.min(...Object.values(whiteMoves(s.board))));
  assert.equal(start.join(), '4,8,8,12', '通しの練習の、詰みまでの手数');
}

// ── チェス「はじめの10手」 ──
let openProblems = 0, openReplies = 0, openNotes = 0, openLow = [0, ''];
{
  const FULL = { w: { k: true, q: true }, b: { k: true, q: true } }, MID = ['d4', 'e4', 'd5', 'e5'], clean = (t) => String(t).replace(/<[^>]+>/g, ''), num = (q) => [q.charCodeAt(0) - 97, Number(q[1]) - 1];
  const optOf = (s) => ({ ...OPT, ...(s.castle ? { castle: s.castle } : {}) }), play = (b, x, o = OPT) => C.applyMove(b, x.slice(0, 2), x.slice(2, 4), o);
  /** 自分で数える利き（アプリの計算は使わない）：f の駒が、t に届いているか */
  const hits = (b, f, t) => {
    const [x, y] = num(f), [u, v] = num(t), dx = u - x, dy = v - y, p = b[f], k = p?.toUpperCase();
    if (!p || (!dx && !dy)) return false;
    if (k === 'N') return Math.abs(dx * dy) === 2;
    if (k === 'P') return Math.abs(dx) === 1 && dy === (p === 'P' ? 1 : -1);
    if (k === 'K') return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
    const line = dx === 0 || dy === 0, slant = Math.abs(dx) === Math.abs(dy);
    if (!(line && k !== 'B') && !(slant && k !== 'R')) return false;
    for (let i = 1, n = Math.max(Math.abs(dx), Math.abs(dy)); i < n; i++) if (b[String.fromCharCode(97 + x + Math.sign(dx) * i) + (y + 1 + Math.sign(dy) * i)]) return false;
    return true;
  };
  const men = (b, side) => Object.keys(b).filter((q) => C.colorOf(b[q]) === side), on = (b, t, side) => men(b, side).filter((q) => hits(b, q, t));
  const isHome = (b, q) => ({ b1: 'N', g1: 'N', c1: 'B', f1: 'B', b8: 'n', g8: 'n', c8: 'b', f8: 'b' })[q] === b[q], asleep = (b, side) => (side === 'w' ? ['b1', 'c1', 'f1', 'g1'] : ['b8', 'c8', 'f8', 'g8']).filter((q) => isHome(b, q));
  const roads = (b, f) => { let n = 0; for (const x of 'abcdefgh') for (let y = 1; y < 9; y++) if (hits(b, f, x + y) && !(b[x + y] && C.colorOf(b[x + y]) === C.colorOf(b[f]))) n++; return n; };
  const edge = (t) => 'ah'.includes(t[0]), centre = (q) => Math.abs(num(q)[0] - 3.5), kingAt = (b, side) => men(b, side).find((q) => /k/i.test(b[q])), mated = (a, by) => C.findMateIn1(a, by, OPT).length > 0;
  const pts = (b) => Object.values(b).reduce((t, p) => t + (C.colorOf(p) === 'w' ? 1 : -1) * (p.toUpperCase() === 'K' ? 0 : worth(p)), 0);   // 白から見た、駒の点の差
  /** その手のあと、タダで取られる（取り合いで損をする）駒があるか。取った駒のぶんは引く */
  const loses = (b, a, x, side) => Math.max(0, ...men(a, side).filter((q) => !/k/i.test(a[q])).map((q) => swap(a, q, rival(side)))) - (b[x.slice(2, 4)] ? worth(b[x.slice(2, 4)]) : 0) >= 1;
  const free = (b, t) => b[t] && !on({ ...b, [t]: 'P' }, t, 'b').length, castles = (m) => m.p === 'K' && Math.abs(num(m.f)[0] - num(m.t)[0]) === 2;
  // 問題の文に書いた条件（m ＝ { f 出発, t 到着, p 駒, home まだ出ていない駒か }）。この条件に合って、損をしない手が、ちょうど答えになっているか
  const WANT = {
    'mannaka 3': (m) => m.p === 'P' && MID.includes(m.t), 'mannaka 5': (m, b, a) => m.p === 'P' && MID.filter((q) => a[q] === 'P').length === 2, 'mannaka 6': (m, b, a) => m.p === 'P' && MID.includes(m.t) && hits(a, m.t, 'e5'),
    'mannaka 8': (m) => m.p === 'P' && m.t === 'g3' && centre(m.t) < centre(m.f),
    'knight 4': (m, b, a) => m.p === 'N' && m.home && hits(a, m.t, 'e5'), 'knight 5': (m, b, a) => m.p === 'N' && hits(a, m.t, 'e4'), 'knight 6': (m) => m.p === 'N' && m.t === 'd4', 'knight 7': (m, b, a) => m.f === 'b1' && MID.some((q) => hits(a, m.t, q)),
    'bishop 4': (m, b, a) => m.p === 'B' && hits(a, m.t, 'f7'), 'bishop 5': (m, b, a) => m.f[0] === 'd' && m.p === 'P' && roads(a, 'c1') > 0, 'bishop 6': (m) => m.f === 'c1' && '45'.includes(m.t[1]), 'bishop 7': (m) => m.f === 'f1',
    'ikkai 2': (m) => m.home && !edge(m.t), 'ikkai 5': (m) => m.f === 'b5' && m.t !== 'f1' && m.t !== 'd3',
    'tempo 2': (m, b, a) => m.home && hits(a, m.t, 'd5'), 'tempo 3': (m, b, a) => m.home && m.p === 'N' && hits(a, m.t, 'g5') && hits(a, m.t, 'e5'), 'tempo 4': (m) => m.home && m.p === 'B', 'tempo 4の続き': (m, b, a) => m.home && m.p === 'N' && hits(a, m.t, 'e5'),
    'tempo 5': (m, b, a) => m.p === 'P' && hits(a, m.t, 'f6'), 'tempo 5の続き': (m, b, a) => m.home && hits(a, m.t, 'd5'), 'tempo 6': (m, b, a) => m.p === 'P' && hits(a, 'f1', 'c4'), 'tempo 7': (m, b, a) => m.home && m.p === 'B' && hits(a, m.t, 'd4'),
    'queen 2': (m, b, a) => { if (m.p !== 'Q') return false; const c = play(a, 'd7d5'), e = play(a, 'c6d4'); return !(on(c, m.t, 'b').length && on(c, 'c4', 'b').length) && (!hits(e, 'd4', m.t) || mated(e, 'w')); }, 'queen 3': (m, b, a) => m.home && m.p === 'B' && hits(a, m.t, 'c6'), 'queen 3の続き': (m) => m.t === 'b5',
    'queen 4': (m, b, a) => m.home && m.p === 'B' && hits(a, m.t, 'a5'), 'queen 5': (m, b, a) => b[m.t] === 'p' && free(b, m.t) && hits(a, m.t, 'g6'),
    '4te 3': (m, b, a) => !mated(a, 'w'), '4te 4': (m, b, a) => m.home && m.p === 'N' && !edge(m.t) && !mated(a, 'w'), '4te 5': (m, b, a) => !mated(a, 'b'), '4te 6': (m, b, a) => m.home && m.p === 'N' && !edge(m.t) && !mated(a, 'b'),
    'castle 4': (m, b, a) => !a.f1 && !a.g1 && !edge(m.t), 'castle 4の続き': castles, 'castle 6': (m, b, a) => m.p === 'P' && !hits(a, 'a6', 'f1'), 'castle 6の続き': castles,
    'king 3': (m, b, a) => m.p === 'R' && hits(a, m.t, 'e7'), 'king 3の続き': (m) => m.t === 'e1', 'king 4': (m, b, a) => m.p === 'N' && C.inCheck(a, 'b', OPT) && hits(a, m.t, 'd8'), 'king 4の続き': (m) => m.t === 'd8',
    '10te 2': castles, '10te 3': (m) => m.home && !edge(m.t), '10te 4': (m) => m.p === 'P' && MID.includes(m.t),
    'drill 3': (m, b, a) => m.p === 'P' && MID.filter((q) => a[q] === 'P').length === 2, 'drill 4': (m, b, a) => m.p === 'P' && hits(a, m.t, 'e4') && roads(a, 'c1') > 0, 'drill 5': (m, b) => b[m.t] === 'p' && free(b, m.t), 'drill 6': (m, b, a) => m.p === 'N' && hits(a, m.t, 'd5'),
    'drill 7': (m, b, a) => m.home && m.p === 'N' && !edge(m.t) && !mated(a, 'b'), 'drill 8': (m, b) => m.p === 'N' && MID.includes(m.t) && free(b, m.t), 'drill 9': castles, 'drill 10': (m) => m.p !== 'K' && (m.home || m.p === 'P'),
  };
  // 条件に合わない手に出す、駒ごとのひとこと（other）が、そのときの盤で本当か
  const TRUE = {
    'mannaka 3 P': (m) => !MID.includes(m.t), 'mannaka 3 N': (m) => m.home && !edge(m.t), 'mannaka 5 P': (m) => !MID.includes(m.t), 'mannaka 6 P': (m, b, a) => !hits(a, m.t, 'e5'), 'knight 4 N': (m, b, a) => !hits(a, m.t, 'e5'), 'bishop 4 B': (m, b, a) => !hits(a, m.t, 'f7'),
    'bishop 5 P': (m) => m.f !== 'd2', 'bishop 6 B': (m) => m.f === 'c1' && Number(m.t[1]) < 4, 'tempo 2 N': (m, b, a) => !hits(a, m.t, 'd5'), 'tempo 3 N': (m, b, a) => !hits(a, m.t, 'g5'),
    'tempo 5 P': (m, b, a) => !hits(a, m.t, 'f6'), 'tempo 5の続き N': (m, b, a) => !hits(a, m.t, 'd5'), 'tempo 5の続き B': (m, b, a) => !hits(a, m.t, 'd5'), 'tempo 5の続き P': () => true, 'tempo 6 P': (m, b, a) => !hits(a, 'f1', 'c4'),
    'castle 6 P': (m, b, a) => hits(a, 'a6', 'f1'), 'king 4 N2': (m, b, a) => C.inCheck(a, 'b', OPT) && !hits(a, m.t, 'd8'), '10te 4 P': (m) => !MID.includes(m.t), 'drill 3 P': (m) => !MID.includes(m.t), 'drill 6 N2': (m, b, a) => !hits(a, m.t, 'd5') && swap(a, m.t, 'b') < 1, 'drill 6 Q': () => true,
    'drill 8 N2': (m, b) => hits(b, m.f, 'd5'), 'drill 10 N2': (m) => m.f === 'f3',
    'knight 6 any': (m, b, a) => pts(a) === -1, 'knight 7 *': (m) => m.f !== 'b1', 'bishop 6 *': (m) => m.f !== 'c1', 'bishop 7 *': (m) => m.f !== 'f1', 'castle 4 *': (m, b, a) => a.f1 || a.g1,
    'queen 3 any': (m, b) => b.c6 === 'q' && b.e8 === 'k' && !b.d7, 'queen 3の続き any': (m, b) => b.b5 === 'q' && on(b, 'b5', 'w').length, 'queen 5 any': (m, b) => free(b, 'e5') && hits(play(b, 'f3e5'), 'e5', 'g6'), 'king 3 any': (m, b) => b.e7 === 'q' && b.e8 === 'k', 'king 4 any': (m, b) => b.e5 === 'N' && b.e2 === 'Q' && b.e8 === 'k',
    'king 4の続き any': (m, b) => b.d8 === 'q' && on(b, 'd8', 'w').length, 'drill 5 any': (m, b) => free(b, 'e5'), 'drill 8 any': (m, b) => free(b, 'd5') && hits(b, 'c3', 'd5'), ...Object.fromEntries(['castle 4の続き', 'castle 6の続き', '10te 2', 'drill 9'].map((k) => [`${k} any`, (m, b) => C.legalMoves(b, 'e1', { ...OPT, castle: FULL }).includes('g1')])),
  };
  const flat = open.flatMap((l) => l.steps.map((s, i) => ({ s, l, id: `${l.id.replace('chess.hajime-', '')} ${i + 1}`, b: s.board?.position || s.board })));
  /** 次の一手：条件に合う手＝答え。読みでも損をしない。まちがいの手に出るひとことと、見せる黒の手も確かめる */
  const check = (id, b, s) => {
    openProblems++;
    const side = s.side || 'w', o = optOf(s), all = C.allLegalMoves(b, side, o), info = (m) => ({ f: m.from, t: m.to, p: b[m.from].toUpperCase(), home: isHome(b, m.from) }), ans = s.answers.map(name).sort();
    assert.ok(WANT[id], `${id}：条件が書かれていない`);
    const fit = all.filter((m) => { const a = play(b, name(m), o); return WANT[id](info(m), b, a) && !loses(b, a, name(m), side); }).map(name).sort();
    assert.equal(fit.join(' '), ans.join(' '), `${id}：条件に合う手と、答え`);
    const think = (x, who, only) => C.deep.think(x, who, o, { depth: 6, timeMs: 60000, ...(only ? { only } : {}) }).score / 100, best = think(b, side);
    for (const m of s.answers) { const v = think(b, side, [m]), d = best - v; if (d > openLow[0]) openLow = [d, id]; assert.ok(d <= 0.9 || v >= -0.5, `${id}：答え ${name(m)} が、いちばん良い手より ${d.toFixed(2)}点悪い（${v.toFixed(2)}点）`); }
    for (const k of Object.keys(s.misses || {})) assert.ok(all.some((m) => name(m) === k) && !ans.includes(k), `${id}：説明つきのまちがい ${k}`);
    for (const k of Object.keys(s.replies || {})) assert.ok(s.misses?.[k], `${id}：見せる手 ${k} に、説明がない`);
    const told = new Set();
    for (const m of all) {
      if (ans.includes(name(m))) continue;
      const a = play(b, name(m), o), r = wazaTool.chessReply(s, m, b, a, side, o), own = s.misses?.[name(m)];
      if (r) {
        openReplies++;
        assert.ok(C.legalMoves(a, r.from, OPT).includes(r.to), `${id}：${name(m)} のあとに見せる手が指せない`);
        const d = think(a, rival(side)) - think(a, rival(side), [{ from: r.from, to: r.to }]);
        assert.ok(d <= 1.3, `${id}：${name(m)} のあとに見せる ${r.from}${r.to} が、いちばん良い手より ${d.toFixed(2)}点悪い`);
        continue;
      }
      const said = own || wazaTool.openNote(b, a, m, side, o, s.other), i = info(m), key = `${i.p}${'NB'.includes(i.p) && !i.home ? '2' : ''}`;
      assert.ok(said, `${id}：${name(m)} に、ひとことがない`); openNotes++;
      // 損な手なら、取られるところを見せる。見せないのは、取る手が黒にとって良い手ではないときだけ
      if (!own && loses(b, a, name(m), side)) { const foe = rival(side), d = think(a, foe) - think(a, foe, C.allLegalMoves(a, foe, OPT).filter((x) => a[x.to])); assert.ok(d > 0.6, `${id}：${name(m)} は損な手なのに、取られるところを見せていない（${d.toFixed(2)}）`); }
      const used = own ? null : [key, '*', 'any'].find((k) => said === s.other?.[k]);
      if (used) { told.add(used); assert.ok(used === '*' && i.home && 'NB'.includes(i.p) && !edge(i.t) && (TRUE[`${id} *`]?.(i, b, a) ?? true) || used !== '*' && TRUE[`${id} ${used}`]?.(i, b, a), `${id}：${name(m)} に「${said}」は合わない（または、${used} の確かめ方がない）`); }
      if (/良い手です|悪くありません|悪くはありません|良い場所です|良い形です/.test(said)) { const d = best - think(b, side, [m]); assert.ok(d <= 1, `${id}：${name(m)} をほめすぎ（${d.toFixed(2)}点の損）`); }
      if (/もうキャスリングができません/.test(said)) assert.ok(i.p === 'K' && i.f === (side === 'w' ? 'e1' : 'e8'), `${id}：${name(m)} のキングのひとこと`);
      if (/の前に立ったので/.test(said)) assert.ok(i.p === 'B' && b[`${i.t[0]}2`] === 'P' && !roads(a, 'c1'), `${id}：${name(m)} は道をふさいでいない`);
      const n = /行けるマスが(\d+)つ/.exec(said); if (n) assert.ok(i.p === 'N' && edge(i.t) && roads(a, i.t) === Number(n[1]), `${id}：${name(m)} の行けるマスの数`);
    }
    assert.equal(Object.keys(s.other || {}).filter((k) => !told.has(k)).join(' '), '', `${id}：使われないひとこと`);
  };
  const SPOT = { 'nani 2': 'b1 c1', 'mannaka 2': 'd4 d5 e4 e5', 'mannaka 4': 'd1 f1', 'knight 2': 'd4 e5', 'bishop 2': 'b2 d2', '4te 2': 'c4 f3', 'castle 2': 'f1 g1', 'castle 3': 'b1 c1 d1', 'drill 2': 'b1 f1 g1' };
  const spot = {
    home: (s, b) => asleep(b, 'w'), mid: () => MID, aim: (s, b) => MID.filter((q) => hits(b, s.from, q) && !(b[q] && C.colorOf(b[q]) === 'w')), hit: (s, b) => on(b, s.at, 'w'),
    path: (s, b) => (s.wing === 'k' ? ['f1', 'g1'] : ['b1', 'c1', 'd1']).filter((q) => b[q]), opens: (s, b) => men(b, 'w').filter((q) => b[q] === 'P' && (() => { const { [q]: x, ...r } = b; return roads(r, s.from) > roads(b, s.from); })()),
    road: (s, b) => { const { [s.last.slice(2)]: p, ...r } = b; r[s.last.slice(0, 2)] = p; return men(b, 'w').filter((q) => 'BRQ'.includes(b[q]) && roads(b, q) > roads(r, q)); },
  };
  const swept = (b, side) => { const k = kingAt(b, side); return side === 'w' ? k === 'g1' && b.f1 === 'R' : k === 'g8' && b.f8 === 'r'; }, out = (b, side) => 4 - asleep(b, side).length;
  // 選ぶ問題と説明カードの図が、書いてあるとおりか
  const OPENFACTS = {
    'nani 1': (b) => out(b, 'w') === 4 && swept(b, 'w') && b.e4 === 'P', 'nani 4': (b) => out(b, 'w') === 3 && swept(b, 'w') && !out(b, 'b'), 'nani 5': (b) => !out(b, 'w') && out(b, 'b') === 3 && swept(b, 'b') && b.f3 === 'Q', 'nani 6': () => true,
    'mannaka 1': (b) => roads(b, 'a1') === 2 && roads(b, 'e5') === 8, 'mannaka 7': (b) => b.c3 === 'b' && hits(b, 'b2', 'c3') && hits(b, 'd2', 'c3') && centre('c3') < centre('b2') && centre('c3') > centre('d2'),
    'knight 1': (b) => MID.filter((q) => hits(b, 'c3', q)).join() === 'e4,d5' && !MID.some((q) => hits(b, 'h3', q)) && MID.filter((q) => hits({ ...b, f3: 'N' }, 'f3', q)).length === 2, 'knight 3': (b) => roads(b, 'h3') === 4 && roads({ h1: 'N' }, 'h1') === 2 && roads({ e4: 'N' }, 'e4') === 8,
    'bishop 1': (b) => b.d3 === 'B' && b.d2 === 'P' && !roads(b, 'c1') && !C.legalMoves(b, 'd2', OPT).length,
    'bishop 3': (b) => ['c4', 'd3', 'a6'].every((q) => can(b, `f1${q}`)) && hits(play(b, 'f1c4'), 'c4', 'f7') && b.d2 === 'P' && on(play(b, 'f1a6'), 'a6', 'b').includes('b7'),
    'ikkai 1': (b) => out(b, 'b') === 1 && b.b6 === 'n' && b.d4 === 'P' && b.e5 === 'P' && b.f3 === 'N', 'ikkai 3': (b) => can(b, 'b1c3') && can(b, 'c4b3') && can(b, 'h2h3') && isHome(b, 'b1') && !on(b, 'c4', 'b').length,
    'ikkai 4': (b) => { const a = play(b, 'f3g5'); return on(a, 'g5', 'b').join() === 'd8' && !on(a, 'g5', 'w').length && hits(a, 'g5', 'f7') && hits(a, 'c4', 'f7'); },
    'tempo 1': (b) => hits(b, 'f3', 'h4') && b.h4 === 'q' && !on(b, 'f3', 'b').length, 'queen 1': (b) => !out(b, 'w') && out(b, 'b') === 3 && hits(b, 'g4', 'f3') && b.f3 === 'Q', 'queen 6': () => true,
    '4te 1': (b) => on(b, 'f7', 'w').sort().join() === 'c4,h5' && on(b, 'f7', 'b').join() === 'e8' && mates(b, 'h5f7'), '4te 7': () => true, 'castle 1': (b) => !b.f1 && !b.g1 && b.e1 === 'K' && b.h1 === 'R',
    'castle 5': (b) => { const o = { ...OPT, castle: FULL }, { a6: x, ...r } = b; return !b.f1 && !b.g1 && hits(b, 'a6', 'f1') && !C.legalMoves(b, 'e1', o).includes('g1') && C.legalMoves(r, 'e1', o).includes('g1'); },
    'king 1': (b) => swept(b, 'w') && b.e8 === 'k' && !Object.keys(b).some((q) => q[0] === 'e' && q !== 'e8') && can(b, 'f1e1'), 'king 2': (b) => swept(b, 'w') && b.e8 === 'k' && !b.f7 && !b.g7 && !b.h7 && ['f2', 'g2', 'h2'].every((q) => b[q] === 'P'), 'king 5': () => true,
    '10te 1': (b) => asleep(b, 'w').join() === 'c1' && swept(b, 'w'), '10te 5': (b) => out(b, 'w') === 4 && b.d4 === 'P' && C.legalMoves(b, 'e1', { ...OPT, castle: FULL }).includes('g1'), '10te 6': (b) => out(b, 'w') === 3 && swept(b, 'w') && !out(b, 'b'),
    'drill 11': (b) => asleep(b, 'w').join() === 'b1,c1' && swept(b, 'w') && ['b1c3', 'c4b5', 'd1e2', 'a2a4'].every((x) => can(b, x)),
  };
  for (const { s, id, b } of flat) {
    const text = JSON.stringify(s);
    assert.ok(!/さっき|いま見つけた|前の問題/.test(text), `${id}：1問だけ見ると、分からない文`);
    if (b) for (const side of ['w', 'b']) if ((s.side || 'w') !== side && kingAt(b, side)) assert.ok(!C.inCheck(b, side, OPT), `${id}：動かし終わった側に、チェックがかかっている`);
    if (s.type === 'teach') { if (b) assert.ok(OPENFACTS[id]?.(b), `${id}：図が、説明とちがう`); continue; }
    if (s.type === 'play') continue;
    if (s.type === 'quiz') { openProblems++; assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：はずれの理由`); assert.ok(OPENFACTS[id]?.(b), `${id}：盤が、説明とちがう`); continue; }
    if (s.type === 'line') { openProblems++; let x = { ...C.START_POSITION }; for (const m of s.line) { assert.ok(C.legalMoves(x, m.slice(0, 2), { ...OPT, castle: FULL }).includes(m.slice(2, 4)), `${id}：${m}`); x = play(x, m, { ...OPT, castle: FULL }); } assert.ok(out(x, 'w') === 4 && swept(x, 'w') && s.line.length === 13 && Object.keys(s.notes).length === 7, `${id}：お手本の形`); continue; }
    if (s.type === 'spots') { openProblems++; assert.equal(spot[s.rule](s, b).slice().sort().join(' '), SPOT[id], `${id}：答え`); assert.equal([...wazaTool.spotAnswer(s, OPT)].sort().join(' '), SPOT[id], `${id}：アプリの計算`); if (s.rule === 'hit') assert.ok(C.findMateIn1(b, 'w', OPT).some((m) => m.to === s.at), `${id}：${s.at} で詰みになる`); continue; }
    assert.equal(s.type, 'bestmove', `${id}：種類`);
    check(id, b, s);
    const f = s.follow; if (!f) continue;
    for (const [k, a] of [...s.answers].entries()) {
      const o = optOf(s), mid = play(b, name(a), o), next = play(mid, name(f.reply), OPT); assert.ok(can(mid, name(f.reply)), `${id}：黒の応手が指せない`);
      if (!k) check(`${id}の続き`, next, { ...(({ follow, marks, note, ...rest }) => rest)(s), ...f });   // 画面と同じ作り方
      else for (const x of f.answers) assert.ok(C.legalMoves(next, x.from, o).includes(x.to), `${id}：${name(a)} のあとの続きの答え`);
    }
  }
  assert.deepEqual([open.length, openProblems, open.find((l) => l.id === 'chess.hajime-drill').steps.filter((s) => s.type !== 'teach').length, open.at(-1).steps.at(-1).variant], [13, 74, 10, 'open10']);
  // 文に書いた、チェックしながらの両取りなど
  const at = (id) => flat.find((x) => x.id === id).b;
  { const a = play(play(at('tempo 2'), 'b2b3'), 'd5e5'); assert.ok(C.inCheck(a, 'w', OPT) && hits(a, 'e5', 'a1')); const c = play(play(play(at('tempo 2'), 'g1h3'), 'c8h3'), 'g2h3'); assert.ok(can(c, 'd5h1')); }
  { const a = play(play(at('10te 2'), 'd3d4'), 'e5d4'); assert.ok(hits(a, 'd4', 'c3') && hits(a, 'd4', 'e3')); const c = play(play(at('4te 5'), 'g2g3'), 'h4e4'); assert.ok(C.inCheck(c, 'w', OPT) && hits(c, 'e4', 'h1')); }
  { const a = play(at('drill 8'), 'c3d5'); assert.ok(can(a, 'd5c7') && hits(play(a, 'd5c7'), 'c7', 'e8') && hits(play(a, 'd5c7'), 'c7', 'a8')); }

  { const b = { e1: 'K', e8: 'k', f1: 'B', e4: 'P' }; assert.ok(!/ナイト/.test(wazaTool.openNote(b, play(b, 'f1a6'), { from: 'f1', to: 'a6' }, 'w', OPT)), '端へ出たビショップのひとこと'); }

  // はじめの10手の点検：手順から、5つの仕事を正しく数えるか
  const frames = (line) => { let x = { ...C.START_POSITION }; const o = { ...OPT, castle: FULL }; return [{ pos: x }, ...line.split(' ').map((m, i) => { const f = m.slice(0, 2), t = m.slice(2, 4), piece = x[f], took = x[t] || null; assert.ok(C.legalMoves(x, f, o).includes(t), m); x = play(x, m, o); return { pos: x, mover: i % 2 ? 'b' : 'w', mv: { from: f, to: t, piece, took } }; })]; };
  const score = (line) => openScore(frames(line), 'w').map((x) => (x.ok ? '○' : '×')).join('');
  for (const [line, want] of [
    ['e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4 e1g1 e8g8 d2d3 d7d6 c1g5', '○○○○○'], ['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 d2d3 d7d6', '○×○○○'], ['e2e4 e7e5 d1h5 b8c6 f1c4 g7g6 h5f3 g8f6', '○×××○'], ['a2a3 e7e5 h2h3 d7d5 a3a4 g8f6', '×××○○'],
    ['e2e4 d7d5 e4d5 d8d5 b1c3 d5e5 f1e2 g8f6 g1f3 e5a5 e1g1 c7c6 d2d4 e7e6 c1f4 f8e7', '○○○○○'], ['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 f3e5 c6e5 d2d3 e5c4 d3c4 d8f6', '○××○×'], ['e2e4 d7d5 e4d5 d8d5 d1f3 d5f3 g1f3 e7e5', '○×××○'],
    ['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b1c3 g8f6 d2d3 c6d4 c1e3 d4f3', '○○×○○'],   // 取られたばかりのナイトは、すぐ取り返せるので、損に数えない
  ]) assert.equal(score(line), want, `点検：${line}`);
  assert.deepEqual(['e2e4 d7d5 e4d5 g8f6', 'e2e4 e7e5 f2f4 e5f4', 'e2e4 e7e5 g1f3 b8c6'].map((x) => openScore(frames(x), 'w').at(-1).text), ['駒の点で、1点得している', '駒の損は、ポーン1つだけ', '駒を損していない'], '点検：駒の点の文');
  assert.deepEqual([...openScore(frames('e2e4 e7e5 g1f3 b8c6'), 'b').map((x) => x.ok)], [true, false, false, true, true], '点検：黒の側');
}

const ownChess = (() => {
  /* アプリのルールを使わずに書いた、チェスの動き方。盤は64個のならび（a1＝0、h8＝63）。キャスリングは、ここには入れていない */
  const sqOf = (i) => 'abcdefgh'[i & 7] + ((i >> 3) + 1), no = (q) => 'abcdefgh'.indexOf(q[0]) + 8 * (Number(q[1]) - 1);
  const step = (i, dx, dy) => { const x = (i & 7) + dx, y = (i >> 3) + dy; return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : x + 8 * y; };
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], JUMP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], all64 = [...Array(64).keys()];
  const RAY = all64.map((i) => DIR.map(([dx, dy]) => { const out = []; for (let j = step(i, dx, dy); j >= 0; j = step(j, dx, dy)) out.push(j); return out; })), NEAR = all64.map((i) => DIR.map(([dx, dy]) => step(i, dx, dy)).filter((j) => j >= 0)), HOP = all64.map((i) => JUMP.map(([dx, dy]) => step(i, dx, dy)).filter((j) => j >= 0));
  const white = (p) => p !== '' && p < 'a', mine = (p, w) => p !== '' && white(p) === w, arr = (b) => { const a = Array(64).fill(''); for (const [q, p] of Object.entries(b)) if (p) a[no(q)] = p; return a; }, key = (b) => arr(b).join('.');
  /** w の駒が、i のマスに届いているか（駒のマスを全部返す） */
  const reach = (a, i, w) => {
    const out = [], is = (j, k) => mine(a[j], w) && a[j].toUpperCase() === k;
    for (const j of HOP[i]) if (is(j, 'N')) out.push(j);
    for (const j of NEAR[i]) if (is(j, 'K')) out.push(j);
    for (const dx of [-1, 1]) { const j = step(i, dx, w ? -1 : 1); if (j >= 0 && is(j, 'P')) out.push(j); }
    RAY[i].forEach((ray, d) => { const j = ray.find((x) => a[x]); if (j !== undefined && (is(j, 'Q') || is(j, d < 4 ? 'R' : 'B'))) out.push(j); });
    return out;
  };
  const kingOf = (a, w) => a.indexOf(w ? 'K' : 'k'), inCheck = (a, w) => reach(a, kingOf(a, w), !w).length > 0;
  const play = (a, [f, t, up, ep]) => { const n = a.slice(); n[t] = up || n[f]; n[f] = ''; if (ep !== undefined) n[ep] = ''; return n; };
  /** ルールどおりに指せる手 [出発, 到着, 昇格の駒, アンパッサンで取る駒のマス]。two ＝ いま2マス進んだポーンのマス */
  const legal = (a, w, two = -1) => {
    const out = [], add = (f, t, ...o) => { const m = [f, t, ...o]; if (!inCheck(play(a, m), w)) out.push(m); };
    for (let i = 0; i < 64; i++) {
      const p = a[i]; if (!mine(p, w)) continue; const k = p.toUpperCase();
      if (k === 'P') {
        const up = w ? 1 : -1, last = w ? 7 : 0, go = (t, ep) => (t >> 3 === last ? ['Q', 'N'].forEach((z) => add(i, t, w ? z : z.toLowerCase(), ep)) : add(i, t, undefined, ep)), one = step(i, 0, up);
        if (!a[one]) { go(one); if (i >> 3 === (w ? 1 : 6) && !a[one + 8 * up]) go(one + 8 * up); }
        for (const dx of [-1, 1]) { const t = step(i, dx, up); if (t < 0) continue; if (a[t] && !mine(a[t], w)) go(t); else if (!a[t] && two === step(i, dx, 0)) go(t, two); }
      } else if (k === 'N' || k === 'K') { for (const t of k === 'N' ? HOP[i] : NEAR[i]) if (!mine(a[t], w)) add(i, t); }
      else RAY[i].forEach((ray, d) => { if (k === 'R' ? d > 3 : k === 'B' && d < 4) return; for (const t of ray) { if (!mine(a[t], w)) add(i, t); if (a[t]) break; } });
    }
    return out;
  };
  const twoOf = (a, [f, t]) => (a[f].toUpperCase() === 'P' && Math.abs(f - t) === 16 ? t : -1), name = (m) => sqOf(m[0]) + sqOf(m[1]), find = (a, w, x) => legal(a, w).find((m) => name(m) === x), stuck = (a, w, two) => !legal(a, w, two).length;
  return { sqOf, no, step, DIR, JUMP, all64, RAY, NEAR, HOP, white, mine, arr, key, reach, kingOf, inCheck, play, legal, twoOf, name, find, stuck };
})();
// ── チェス「キングを攻める」 ──
let seProblems = 0, seMoves = 0, seReplies = 0, seTexts = 0;
{
  const { semeWays, semeNo, semeStop, semeWrong, semeErrors, spotAnswer } = seTool;
  const { sqOf, no, step, DIR, JUMP, all64, RAY, NEAR, HOP, white, mine, arr, key, reach, kingOf, inCheck, play, legal, twoOf, name, find, stuck } = ownChess;
  /** m を指すと、どう受けても、あと n 手（m を入れて）までに詰むか */
  let hot = null;
  const wins = (a, w, m, n) => {
    const b = play(a, m), two = twoOf(a, m), chk = inCheck(b, !w);
    if (n === 1 && !chk) return false;
    const rs = legal(b, !w, two); if (!rs.length) return chk; if (n === 1) return false;
    const h = hot, i = h ? rs.findIndex((r) => r[0] === h[0] && r[1] === h[1]) : -1; if (i > 0) rs.unshift(rs.splice(i, 1)[0]);
    return rs.every((r) => { const c = play(b, r), ok = legal(c, w, twoOf(b, r)).some((x) => wins(c, w, x, n - 1)); if (!ok) hot = r; return ok; });
  };
  const mates = (a, w, n, two) => legal(a, w, two).filter((m) => wins(a, w, m, n)).map(name), threat = (a) => (inCheck(a, true) ? [] : [...new Set(mates(a, false, 1).map((x) => x.slice(2)))].sort());

  const clean = (t) => String(t || '').replace(/<[^>]+>/g, ''), JA = { キング: 'K', クイーン: 'Q', ルーク: 'R', ビショップ: 'B', ナイト: 'N', ポーン: 'P' }, KIND = 'キング|クイーン|ルーク|ビショップ|ナイト|ポーン', SQ = '[a-h][1-8]', worthOf = (p) => ({ P: 1, N: 3, B: 3, R: 5, Q: 9 })[p.toUpperCase()] || 0;
  const think = (b, depth, only) => C.deep.think(b, 'w', OPT, { depth, timeMs: 20000, only }), app = (b, m) => C.applyMove(b, m.slice(0, 2), m.slice(2, 4), OPT);
  /** 駒の数が、ふつうの対局でありえる数か（ビショップは、マスの色ちがいで1枚ずつまで） */
  const sane = (a) => [true, false].every((w) => { const own = all64.filter((i) => mine(a[i], w)), n = (k, f = () => true) => own.filter((i) => a[i].toUpperCase() === k && f(i)).length, dark = (i) => ((i & 7) + (i >> 3)) % 2 === 0; return n('K') === 1 && n('P') <= 8 && n('Q') <= 1 && n('R') <= 2 && n('N') <= 2 && n('B', dark) <= 1 && n('B', (i) => !dark(i)) <= 1 && !n('P', (i) => i < 8 || i > 55); });
  /** 文に出てくる「f6 のナイト」が、盤（のどれか）に、本当にいるか */
  const named = (id, text, boards) => { for (const [, q, k, end] of clean(text).matchAll(new RegExp(`(${SQ}) の(${KIND})(はいません|を取ってチェックしました)?`, 'g'))) { seTexts++; const here = boards.some((a) => a[no(q)].toUpperCase() === JA[k]); assert.ok(end ? !here : here, `${id}：「${q} の${k}」が、盤にいない（${clean(text)}）`); } };

  const pass = (a) => a, LAST = 'チェックメイト';
  for (const l of seCourse) l.steps.forEach((s, i) => {
    const id = `${l.id} #${i + 1}`;
    if (s.type === 'play') return;
    if (s.type === 'teach') { if (s.board) { const a = arr(s.board.position); assert.ok(sane(a), `${id}：駒の数`); named(id, s.body, [a, ...legal(a, true).map((m) => play(a, m))]); assert.ok(inCheck(a, false) || !mates(a, true, 1).length || /詰ませ|次に、/.test(clean(s.body)), `${id}：説明の図に、気づいていない1手詰めがある`); } return; }
    seProblems++;
    const said = clean(s.prompt);
    assert.ok(!/さっき|いま見つけ|前の問題|次の問題|もう1問|番の質問/.test(said + clean(JSON.stringify(s.plan || ''))), `${id}：1問だけ見ても、通じる文`);
    if (s.type === 'quiz') {
      assert.ok(s.choices.every((c, k) => (k === s.answer) !== !!c.why), `${id}：まちがいの理由`);
      if (!s.board) return; const a = arr(s.board.position); assert.ok(sane(a) && !s.board.arrows.length, `${id}：駒の数・はじめから矢印が出ていないか`);
      for (const r of s.after || []) assert.ok(legal(a, a[no(r.from)] < 'a').some((m) => name(m) === r.from + r.to) || reach(a, no(r.to), white(a[no(r.from)])).includes(no(r.from)) || RAY[no(r.from)].some((ray) => ray.includes(no(r.to))), `${id}：矢印 ${r.from}${r.to}`);
      named(id, [s.prompt, s.why, ...s.choices.flatMap((c) => [c.t, c.why])].join('／'), [a, ...[true, false].flatMap((w) => legal(a, w).map((m) => play(a, m)))]);
      return;
    }
    const a0 = arr(s.board); assert.ok(sane(a0) && (s.rule === 'runs' || !inCheck(a0, false)), `${id}：駒の数・黒がチェックされたままでないか`);
    if (s.type === 'spots') {
      // 穴・逃げられるマス・届く駒・詰まされるマスを、ここで求め直す
      const w = (s.side || 'w') === 'w', king = kingOf(a0, w), front = (king & 7) < 4 ? [0, 1, 2] : [5, 6, 7], row = w ? 2 : 5, pawn = w ? 'P' : 'p', own = all64.filter((x) => mine(a0[x], w));
      const want = { hole: () => front.map((x) => x + 8 * row).filter((x) => a0[x] !== pawn && !reach(a0, x, w).some((y) => a0[y] === pawn)), runs: () => legal(a0, w).filter((m) => m[0] === king).map((m) => m[1]), hit: () => legal(a0, w).filter((m) => m[1] === no(s.at)).map((m) => m[0]),
        guard: () => reach(a0, no(s.at), w).filter((x) => x !== king), wall: () => own.filter((x) => s.at.some((t) => reach(a0, no(t), w).includes(x))), mate: () => threat(a0).map(no) }[s.rule]();
      assert.equal([...new Set(want)].map(sqOf).sort().join(), [...spotAnswer(s, OPT)].sort().join(), `${id}：答え`);
      const start = a0.slice(); if (s.rule === 'hole') for (const x of front) start[x + 8 * (w ? 1 : 6)] = pawn;   // 穴の問題は、動く前の壁のことも書いてある
      return named(id, `${s.prompt}／${s.why}`, [a0, start]);
    }
    // ── 手順の問題 ──
    assert.deepEqual([...semeErrors(s)], [], id);
    const ways = semeWays(s), n0 = (s.line.length + 1) / 2, boards = [a0], count = { 1: '1手で', 2: '2手で', 3: '3手で' };
    if (s.pre) { const p0 = arr(s.pre.board), m = find(p0, false, s.pre.move); assert.ok(m && sane(p0) && play(p0, m).join('.') === a0.join('.'), `${id}：はじめに見せる黒の手`); boards.push(p0); const [, t, k] = said.match(new RegExp(`(${SQ}) (?:で白の|の)(${KIND})(?:を取りました)`)) || []; assert.ok(t === s.pre.move.slice(2) && p0[no(t)] === JA[k], `${id}：取られた駒の名前`); }
    const num = said.match(/([123])手で(?:チェックメイト|、次に詰む形)/); if (num) assert.equal(n0, Number(num[1]), `${id}：手数`);
    if (/次に詰む形/.test(said) && !num) assert.ok(s.line.length === 3 && !inCheck(play(a0, find(a0, true, s.line[0])), false) && s.goal === 'mate', `${id}：次に詰む形`);
    // 「g2 で詰ませようとしています」「e5 のポーンにねらわれています」など、問題の文が本当か
    const aim = said.match(new RegExp(`(${SQ}) で詰ませようと|次にルークを (${SQ}) へ入れて|(${SQ}) をねらっています。詰まされないように`)); if (aim) assert.ok(aim[2] ? mates(a0, false, 1).some((x) => a0[no(x.slice(0, 2))] === 'r' && x.slice(2) === aim[2]) : threat(a0).includes(aim[1] || aim[3]), `${id}：黒のねらい（${threat(a0)}）`);
    for (const [, q, k, by, j] of said.matchAll(new RegExp(`白の(?:(${SQ}) の)?(${KIND})が、(?:(${SQ}) の|黒の)(${KIND})(?:とナイト)?にねらわれて`, 'g'))) assert.ok(all64.some((t) => a0[t] === JA[k] && (!q || sqOf(t) === q) && reach(a0, t, false).some((f) => a0[f].toUpperCase() === JA[j] && (!by || sqOf(f) === by))), `${id}：ねらわれている駒`);
    if (/あぶなくありません|あなたのキングをねらう黒の駒は、いません/.test(said)) assert.equal(threat(a0).join(), '', `${id}：あぶなくない`);
    if (/タダで取れる黒の駒はなく/.test(said)) assert.deepEqual(legal(a0, true).filter((m) => a0[m[1]] && !legal(play(a0, m), false).some((r) => r[1] === m[1])).map(name), [], `${id}：タダで取れる黒の駒はない`);
    if (/防げる手は、1つだけ/.test(said)) for (const m of legal(a0, true)) { const b = play(a0, m), ok = name(m) === s.line[0]; assert.equal(!mates(b, false, 2).length && C.deep.think(app(s.board, name(m)), 'b', OPT, { depth: 5, timeMs: 20000 }).score < 400, ok, `${id}：防げる手（${name(m)}）`); }
    if (s.plan) { const safe = !threat(a0).length, c = s.plan.choices, t = clean(c[s.plan.answer].t); assert.ok(c.every((x, k) => (k === s.plan.answer) !== !!x.why) && (/自分のキングを守る/.test(t) ? !safe : /詰ませる/.test(t) || safe), `${id}：方針`); }

    ways.forEach((w, wi) => {
      let b = s.board, a = a0; const path = [a0], nm = `${id}${wi ? ` 受け${wi + 1}` : ''}`;
      w.line.forEach((x, p) => {
        if (p % 2 === 0 && p >= w.at) {
          seMoves++;
          const end = p === w.line.length - 1, k = semeNo(w, p), rest = (w.line.length - p + 1) / 2, or = end ? [...(w.or || [])] : [], ans = [x, ...or], loose = p / 2 < (s.loose || 0), at = `${nm} ${p + 1}手目`;
          if (s.goal === 'mate' && !loose) {
            // 答えの手だけが、その手数で必ず詰む。もっと短い詰みはない
            const won = mates(a, true, rest); if (rest === 1) assert.ok(won.includes(x), `${at}：詰まない`); else { assert.equal(won.join(), x, `${at}：その手数で詰む手`); assert.equal(mates(a, true, rest - 1).join(), '', `${at}：もっと短い詰み`); }
          } else {
            // 得をする手・守る手は、アプリの読みで、ほかの手よりはっきり良い
            const rest2 = C.allLegalMoves(b, 'w', OPT).filter((m) => !ans.includes(m.from + m.to)), good = Math.min(...ans.map((y) => think(b, 6, [{ from: y.slice(0, 2), to: y.slice(2, 4) }]).score)), other = think(b, 6, rest2).score;
            assert.ok(s.soft ? good >= other - 60 : good >= other + 60, `${at}：答え ${good} ほかの手 ${other}`);
            if (s.goal === 'safe') for (const y of ans) assert.equal(threat(play(a, find(a, true, y))).join(), '', `${at}：${y} で、詰みを防げていない`);
          }
          // まちがいの手：書いてあるものは全部、ほかは3つずつ。ひとことが本当か・見せる黒の手が、悪い手ではないか
          const told = Object.keys(w.misses?.[k] || {}), won1 = mates(a, true, 1), rest3 = legal(a, true).map(name).filter((y) => !ans.includes(y) && !told.includes(y) && !won1.includes(y)), pick = [...told, ...rest3.filter((_, j) => j % Math.ceil(rest3.length / 3 || 1) === (seMoves % 5))];
          for (const y of new Set(pick)) {
            seReplies++;
            const c = play(a, find(a, true, y)), stop = semeStop(s, w, p, b, y, OPT), here = `${at} ${y}`;
            if (stop) { assert.ok(stop.head.startsWith('ステイル') ? stuck(c, false) && !inCheck(c, false) : end && !inCheck(c, false), `${here}：${stop.head}`); named(here, stop.text, [a, c]); continue; }
            const r = semeWrong(s, w, p, b, y, OPT); if (!r.r) { assert.ok(/もっと早い手/.test(r.head), here); continue; }
            const m = find(c, false, r.r.from + r.r.to); assert.ok(m, `${here}：黒の ${r.r.from}${r.r.to} が指せない`);
            const d = play(c, m), text = clean(r.text), to = r.r.to; named(here, text, [a, c, d]); assert.ok(!/undefined|NaN/.test(text + r.head), here);
            if (/チェックメイトされました/.test(r.head)) assert.ok(stuck(d, true) && inCheck(d, true), `${here}：詰まされていない`);
            if (/キングに取られました/.test(r.head)) assert.ok(m[1] === no(y.slice(2)) && a[kingOf(a, false)] === c[m[0]], `${here}：キングで取っていない`);
            if (/逃げられました/.test(r.head)) assert.ok(c[m[0]] === 'k' && !inCheck(d, false), `${here}：逃げていない`);
            for (const [, q] of text.matchAll(new RegExp(`(?:ほかに、|や )(${SQ})(?= へも| など|や)`, 'g'))) assert.ok(find(c, false, sqOf(kingOf(c, false)) + q), `${here}：${q} へは逃げられない`);
            if (/黒に取られました/.test(r.head) && !told.includes(y)) { const z = text.match(new RegExp(`(${SQ}) の(${KIND})を、(${SQ}) の(${KIND})に取られました`)); assert.ok(z && z[1] === to && c[no(to)] === JA[z[2]] && z[3] === r.r.from && c[no(z[3])].toUpperCase() === JA[z[4]], `${here}：取られた駒`); const cost = text.match(/差し引き(\d)点の損/); if (cost) assert.ok(Number(cost[1]) < worthOf(c[no(to)]) && Number(cost[1]) > 0, `${here}：差し引き`); }
            const not = text.match(/これで、(\d)手では詰まなくなりました/); if (not) assert.ok(Number(not[1]) === rest && !mates(d, true, rest - 1).length, `${here}：まだ${not[1]}手で詰む`);
            if (/もっと良い手|まで行ける手/.test(text) && !s.soft) assert.ok(s.goal !== 'mate' || !loose, here);
            // 書いておいた黒の手は、いちばん良い手とくらべて、1点半より悪くない
            if (w.replies?.[k]?.[y] && legal(c, false).length > 1) { const e = app(b, y), best = C.deep.think(e, 'b', OPT, { depth: 5, timeMs: 20000 }).score, got = C.deep.think(e, 'b', OPT, { depth: 5, timeMs: 20000, only: [{ from: r.r.from, to }] }).score; assert.ok(got >= best - 150, `${here}：見せる黒の手 ${r.r.from}${to}（${got}）が、良い手（${best}）ではない`); }
          }
          for (const t of [w.hints?.[k], w.leads?.[k]]) named(at, t, [a, play(a, find(a, true, x)), ...path]);
        }
        const mv = find(a, p % 2 === 0, x); assert.ok(mv, `${nm}：${x} が指せない`); a = play(a, mv); b = app(b, x); path.push(a); assert.equal(key(b), a.join('.'), `${nm}：${x} のあとの盤が、アプリとちがう`);
        if (p % 2 === 1 && p >= w.at) named(nm, w.says?.[w.at ? (p - w.at) / 2 : (p - 1) / 2], path);
      });
      boards.push(...path);
      if (s.goal === 'mate') assert.ok(stuck(a, false) && inCheck(a, false), `${nm}：最後に${LAST}になっていない`);
      // どの受けにも、とどめが書いてあるか（本線と also のほかの受けは、同じとどめで詰む）
      if (s.goal === 'mate' && w.line.length - w.at === (w.at ? 2 : 3) && !wi) {
        const p1 = play(a0, find(a0, true, s.line[0])), fin = new Set(ways.filter((z) => z.at <= 1).map((z) => z.line[2]));
        for (const r of legal(p1, false, twoOf(a0, find(a0, true, s.line[0])))) { const c = play(p1, r), won = mates(c, true, 1); assert.ok(won.length && (inCheck(p1, false) ? won.some((x) => fin.has(x)) : true), `${id}：黒の ${name(r)} のあとの、とどめ（${won}）`); }
      }
    });
    named(id, [s.prompt, s.why, s.plan?.why, ...(s.plan?.choices || []).flatMap((c) => [c.t, c.why])].join('／'), boards);
    for (const [k, o] of (s.misses || []).entries()) for (const [y, t] of Object.entries(o || {})) { let a = a0; s.line.slice(0, 2 * k).forEach((x, p) => { a = play(a, find(a, p % 2 === 0, x)); }); const c = play(a, find(a, true, y)); named(`${id} ${y}`, t, [a, c, ...legal(c, false).map((m) => play(c, m))]); }
  });
  assert.equal(pass(seProblems), 70, '問題の数');

  // ── 練習の対局：途中の局面 ──
  const info = (a) => all64.reduce((t, x) => t + (a[x] ? (white(a[x]) ? 1 : -1) * worthOf(a[x]) : 0), 0), minors = (a, w) => all64.filter((x) => mine(a[x], w) && 'NB'.includes(a[x].toUpperCase())).length, pawns = (a, w) => a.filter((p) => p === (w ? 'P' : 'p')).length;
  assert.ok(chessScenes.attack.list.length === 6 && chessScenes.defend.list.length === 5);
  for (const [kind, { list }] of Object.entries(chessScenes)) for (const [i, x] of list.entries()) {
    const id = `${kind} ${i + 1}つ目`, b = chessScene(x), a = arr(b), best = think(b, 6).score, home = (w) => { const k = kingOf(a, w); return (k & 7) > 4 && (k >> 3) === (w ? 0 : 7); };
    assert.ok(sane(a) && !inCheck(a, true) && !inCheck(a, false) && !mates(a, true, 1).length, `${id}：はじめの形`);
    assert.ok(legal(a, true).every((m) => !a[m[1]] || worthOf(a[m[1]]) - (legal(play(a, m), false).some((r) => r[1] === m[1]) ? worthOf(a[m[0]]) : 0) < 3), `${id}：大きい駒が、タダで取れてしまう`);
    if (kind === 'attack') { assert.ok(home(false) && info(a) >= -1 && info(a) <= 4 && !threat(a).length && best >= 80, `${id}：駒の差 ${info(a)}・白の読み ${best}`); }
    else {
      assert.ok(home(true) && info(a) >= 3 && threat(a).length, `${id}：駒の差 ${info(a)}・黒のねらい ${threat(a)}`);
      const safe = legal(a, true).filter((m) => !threat(play(a, m)).length); assert.ok(safe.length && safe.length < legal(a, true).length && best >= 200, `${id}：防げる手 ${safe.length}・白の読み ${best}`);
      if (/ナイト1枚/.test(x.hello)) assert.equal(minors(a, true) - minors(a, false), 1, `${id}：ナイト1枚の得`); if (/ポーン1枚、得/.test(x.hello)) assert.equal(pawns(a, true) - pawns(a, false), 1, `${id}：ポーン1枚の得`);
    }
    named(id, x.hello, [a]);
  }
  // 対局のめあて：攻めの駒が増えた・壁がくずれた・次に詰ませる形・詰みを防いだ、を見つける
  const goalOf = (b, x, g) => { const after = app(b, x), m = { from: x.slice(0, 2), to: x.slice(2, 4) }; return checkGoals([g], { before: b, after, move: m, color: 'w', ctx: OPT })[0]; }, [s1, , s3] = chessScenes.attack.list.map(chessScene), d1 = chessScene(chessScenes.defend.list[0]);
  assert.match(goalOf(s1, 'd3h7', 'chess.seme').what, /3枚から2枚に減りました/, 'めあて：壁'); assert.match(goalOf(s3, 'd1h5', 'chess.seme').what, /次に詰ませる形/, 'めあて：次に詰む形');
  assert.match(goalOf(d1, 'g2g3', 'chess.uke').what, /h2 で詰まされる形でしたが、防ぎました（守り方：ポーンで道をふさぐ/, 'めあて：守る'); assert.ok(!goalOf(d1, 'a3a4', 'chess.uke') && !goalOf(d1, 'a3a4', 'chess.seme'), 'めあて：詰まされる手は、ほめない');
}

// ── 4つのゲーム「人と対局するまえに」 ──
let hiProblems = 0, hiMoves = 0, hiFigures = 0, hiClocks = 0;
{
  const BIG = S.BIG, key = (m) => `${m.from || `*${m.drop}`}${m.to}${m.promote ? '+' : ''}`, pos = (t) => { const board = {}; t.split('/').forEach((row, r) => { let x = 9; for (const c of row.match(/\+?[a-z]|\d/gi)) { if (/\d/.test(c)) x -= Number(c); else board[`${x--}${r + 1}`] = c; } }); return { board }; };
  const OPT = { w: 8, h: 8 }, clean = (t) => String(t || '').replace(/<[^>]+>/g, ''), { minaFrames, minaLoss, minaErrors, hitoAnswer, semeWrong, semeWays } = seTool, FOE = { X: 'O', O: 'X' };
  const steps = Object.values(hito).flatMap((ls) => ls.flatMap((l) => l.steps.map((s, i) => ({ l, s, game: l.game, id: `${l.id} #${i + 1}` })))), at = (id, i) => steps.find((x) => x.id === `${id} #${i}`).s, texts = (s) => [s.prompt, s.body, s.hint, s.why, ...(s.hints || []), ...(s.choices || []).flatMap((c) => [c.t, c.why]), ...Object.values(s.misses?.[0] || {})].map(clean).filter(Boolean);

  // 1. 文の書き方：1問だけ見ても分かるか、まちがいの理由があるか、総復習の問題の数が題名と同じか。「＝」の式が合っているか
  const unit = (t) => { const m = t.match(/^(?:(\d+)分)?(\d+)(?:秒|枚|手|回)?$/); return m ? 60 * (m[1] || 0) + Number(m[2]) : NaN; };
  for (const { s, id } of steps) {
    for (const t of texts(s)) {
      assert.ok(!/undefined|NaN|null|\[object/.test(t) && !/さっき|こんどは|今度は|前の問題|上の図|もう1問/.test(t), `${id}：文「${t.slice(0, 40)}」`);
      for (const [, left, right] of t.matchAll(/((?:[\d分秒枚手回]+[＋－×÷])+[\d分秒枚手回]+)＝([\d分秒枚手回]+)/g)) {
        const sum = left.split(/(?=[＋－])/).reduce((v, x) => { const [f, ...o] = x.replace(/^[＋－]/, '').split(/(?=[×÷])/), n = o.reduce((a, y) => (y[0] === '×' ? a * unit(y.slice(1)) : a / unit(y.slice(1))), unit(f)); return x[0] === '－' ? v - n : v + n; }, 0);
        assert.equal(sum, unit(right), `${id}：式「${left}＝${right}」`);
      }
    }
    if (['teach', 'play', 'play4'].includes(s.type)) continue;
    hiProblems++;
    assert.ok(/[。？]$/.test(clean(s.prompt)), `${id}：問題文の終わり`);
    if (s.type === 'quiz') assert.ok(s.answer === 0 && s.choices.length === 3 && s.why && s.choices.every((c, i) => !c.why === (i === 0)) && new Set(s.choices.map((c) => c.t)).size === 3, `${id}：選択肢とその理由`);
  }
  for (const [g, ls] of Object.entries(hito)) {
    const count = (l) => l.steps.filter((s) => s.type !== 'teach').length, matome = ls.find((l) => /総復習/.test(l.title)), last = ls.at(-1), play = last.steps.at(-1);
    assert.equal(count(matome), Number(matome.title.match(/（(\d+)問）/)[1]), `${matome.id}：問題の数`);
    assert.ok(play.anyEnd && P.CLOCKS[g][play.clock] && clean(last.steps[0].body).includes(`「${P.CLOCKS[g][play.clock].ja}」`), `${last.id}：時計の決まりが、説明と同じ`);
  }

  // 2. 時計：1秒ずつ進めて数えたものと、アプリの式・画面の数字・問題の答えをくらべる
  const run = (c, left, times, use) => {
    let main = left, n = times, b = 0;
    for (let t = 1; t <= use; t++) { if (c.free && t <= c.free) continue; if (main > 0) { if (!--main && !c.byo) return null; } else if (!c.byo) return null; else if (++b === c.byo) { b = 0; if (!--n) return null; } }
    return { main, times: n, b };
  };
  const two = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  for (const [g, kinds] of Object.entries(P.CLOCKS)) for (const c of Object.values(kinds)) {
    const num = (re) => Number(c.ja.match(re)?.[1] || 0);   // 名前の中の数が、決まりと同じか
    assert.deepEqual([c.main, c.inc || 0, c.byo || 0, c.times || 0, c.free || 0], [c.free ? num(/＋(\d+)秒/) : 60 * num(/^(\d+)分/), c.inc ? num(/1手(\d+)秒/) : 0, c.byo ? num(/(?:切れたら|＋|1手)(\d+)秒/) : 0, num(/秒(\d+)回/), c.free ? num(/1手(\d+)秒/) : 0], `${g}：時計「${c.ja}」`);
    assert.deepEqual({ ...P.clockStart(c) }, { main: c.main, times: c.times || 1 }, `${g}：はじめの残り`);
    for (const left of c.main ? [1, 7, 20, 65] : [0]) for (let times = c.times || 1; times; times--) for (let use = 0; use <= 130; use++) {
      const r = run(c, left, times, use), a = P.clockAfter(c, { main: left, times }, use), id = `${g}：時計「${c.ja}」残り${left}秒・${times}回で${use}秒`; hiClocks++;
      assert.deepEqual([a.over, a.main, a.times], r ? [false, r.main + (r.main ? c.inc || 0 : 0), r.times] : [true, 0, 0], id);
      const t = P.clockText(c, { main: left, times }, use), want = c.free ? (use < c.free ? `${c.free - use}＋${left}` : String(Math.max(0, left - use + c.free))) : !r ? (c.byo ? '0' : '0:00') : r.main ? two(r.main) : String(c.byo - r.b);
      assert.equal(t.big, want, `${id}：画面の数字`);
      if (c.times && r && !r.main) assert.ok(t.note.includes(`あと${r.times}回`), `${id}：回数「${t.note}」`);
    }
  }
  const secs = (t) => [...clean(t).matchAll(/(?:(\d+)分)?(\d+)秒|(\d+)分/g)].map((m) => (m[3] ? 60 * m[3] : 60 * (m[1] || 0) + Number(m[2])));
  const SEAT = ['自分', '下家', '対面', '上家'], who = (t) => t.match(/^(あなた|相手)/)?.[1];
  for (const { s, id } of steps.filter((x) => x.s.type === 'quiz')) {
    const say = clean(s.prompt), why = clean(s.why), pick = [...s.choices].map((c) => c.t); let want = null, mean = null;
    if (s.clock) {
      const c = s.clock, n = c.left2 || c.times || 1, r = run(c, c.left || 0, n, c.use); assert.ok(c.left || c.byo, id);
      want = !r ? 'over' : r.main || !c.byo ? r.main + (c.inc || 0) : c.times ? `${r.times}回` : 'byo';
      mean = (t) => (c.free ? /引いた牌/ : /時間切れ/).test(t) ? 'over' : /次の手からは/.test(t) ? 'byo' : c.times ? t.match(/\d回/)?.[0] : secs(t)[0];
      assert.ok(secs(say).includes(c.use) && (!c.left || secs(say).includes(c.left)) && (!c.times || say.includes(c.left ? `${c.byo}秒${c.times}回` : `${c.byo}秒が、あと${c.left2}回`)), `${id}：文の時間と、図の時間`);
    } else if (s.furi) {
      const n = (k) => s.furi.filter((x) => x === k).length; assert.ok(s.furi.length === 5 && n('歩') + n('と') + n('立') === 5, id);
      assert.equal(who(say), s.by === 'me' ? 'あなた' : '相手', `${id}：振った人`); assert.equal(/立って/.test(say), n('立') > 0, `${id}：立った駒`);
      for (const [, k, m] of why.matchAll(/「(歩|と)」が(\d)枚/g)) assert.equal(n(k), Number(m), `${id}：「${k}」の数`);
      want = n('歩') === n('と') ? '決まらない' : (n('歩') > n('と')) === (s.by === 'me') ? 'あなた' : '相手'; mean = (t) => t.match(/^(あなた|相手|決まらない)/)[0];
    } else if (s.nigiri) {
      const { n, guess } = s.nigiri, put = say.match(/(あなた|相手)が(?:白石をにぎり、相手が)?黒石を(\d)つ/); assert.ok(put && Number(put[2]) === guess && (say.includes('相手が黒石') ? '相手' : put[1]) === (s.by === 'me' ? 'あなた' : '相手'), `${id}：黒石を置いた人と数`);
      const m = why.match(/白石は(\d+)個で、(奇数|偶数)/); assert.ok(Number(m[1]) === n && (m[2] === '奇数') === (n % 2 === 1), `${id}：白石の数`);
      want = (n % 2 === 1) === (guess === 1) ? s.by : s.by === 'me' ? 'foe' : 'me'; want = want === 'me' ? 'あなた' : '相手'; mean = (t) => t;
    } else if (s.dice) {
      let k = 0; for (let n = 1; n < s.dice[0] + s.dice[1]; n++) k = (k + 1) % 4; want = SEAT[k]; mean = (t) => SEAT.find((x) => t.includes(x));
      assert.ok(why.startsWith(`${s.dice.join('＋')}＝${s.dice[0] + s.dice[1]}`), `${id}：目の合計`); const list = why.match(/(\d+)・(\d+)・(\d+)は/); if (list) assert.ok(list.slice(1).map(Number).every((n) => (n - 1) % 4 === k), `${id}：同じ席になる目`);
    }
    if (!mean) { assert.equal(hitoAnswer(s), null, id); continue; }
    hiFigures++; assert.deepEqual(pick.map((t) => mean(t) === want), [true, false, false], `${id}：答え「${want}」`); assert.ok(pick[0].includes(hitoAnswer(s)), `${id}：アプリの計算（${hitoAnswer(s)}）`);
  }
  // サイコロの説明の一覧
  for (const [, list, seat] of clean(at('mahjong.hito-hajime', 1).body).matchAll(/・([\d・]+) … .*?(自分|下家|対面|上家)/g)) { const ns = list.split('・').map(Number); assert.ok(ns.every((n) => SEAT[(n - 1) % 4] === seat), `サイコロの説明：${list} は ${seat}`); }

  // 3. 盤や牌の図がある、選ぶ問題：ルールで確かめる
  {
    const start = P.chessScene({ at: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR' }), diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((q) => (a[q] || '') !== (b[q] || '')).sort().join(), bd = (id, i) => at(id, i).board.position;
    const x1 = bd('chess.hito-hajime', 2); assert.ok(diff(start, x1) === 'd1,e1' && x1.d1 === 'K' && x1.e1 === 'Q', '並べ方のまちがい（チェス）');
    const x2 = bd('chess.hito-sawaru', 5); assert.ok(diff(start, x2) === '' && !C.legalMoves(x2, 'a1', OPT).length && C.allLegalMoves(x2, 'w', OPT).length === 20, 'a1 のルークは動けない');
    const army = (b, c) => Object.values(b).filter((p) => C.colorOf(p) === c).map((p) => C.kindOf(p)).sort().join('');
    assert.ok(army(bd('chess.hito-tokei', 5), 'b') === 'K' && army(bd('chess.hito-tokei', 5), 'w').includes('Q') && army(bd('chess.hito-matome', 6), 'w') === 'KR', '時間切れのときの駒');
    const sb = (id, i) => at(id, i).board.position, y0 = pos('lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL').board, y1 = sb('shogi.hito-hajime', 5); assert.ok(diff(y0, y1) === '28,88' && y1[28] === 'B' && y1[88] === 'R', '並べ方のまちがい（将棋）');
    const st = (b, hand = {}) => ({ board: b, hands: { b: hand, w: {} }, turn: 'b' }), drops = (b, k) => [...S.legalDrops(st(b, { [k]: 1 }), k, BIG)], mv = (b) => S.allLegalMoves(st(b), BIG).map((m) => m.from + m.to);
    // 選択肢の文から、マスと駒を読み取って確かめる（「2八の飛車を、2四へ動かす」「1二に、桂を打つ」「5五」）
    const DAN = '一二三四五六七八九', jq = (t) => [...t.matchAll(/([1-9])([一二三四五六七八九])/g)].map((m) => m[1] + (DAN.indexOf(m[2]) + 1)), KOMA = { 玉: 'K', 飛車: 'R', 角: 'B', 金: 'G', 銀: 'S', 桂: 'N', 香: 'L', 歩: 'P' }, opts3 = (id, i) => [...at(id, i).choices].map((c) => c.t);
    const y2 = sb('shogi.hito-modosanai', 2); assert.deepEqual(opts3('shogi.hito-modosanai', 2).map((t) => jq(t)[0]).map((q) => !y2[q] && drops(y2, 'P').includes(q)), [false, true, true], '二歩'); assert.ok(y2[57] === 'P' && Object.keys(at('shogi.hito-modosanai', 2).board.marks).sort().join() === opts3('shogi.hito-modosanai', 2).map((t) => jq(t)[0]).sort().join(), '5七の歩と、印のマス');
    const y3 = sb('shogi.hito-modosanai', 3); assert.ok(S.inCheck(y3, 'b', BIG) && ['83', '84', '85', '86', '87'].every((q) => !y3[q]) && y3[28] === 'R' && ['27', '26', '25', '24'].every((q) => !y3[q]), '王手の局面'); assert.deepEqual(opts3('shogi.hito-modosanai', 3).map((t) => { const [f, q] = jq(t); return KOMA[t.match(/の(.+?)を、/)[1]] === y3[f] && (mv(y3).includes(f + q) || (S.pseudoMoves(y3, f, BIG).includes(q) ? false : 'この駒は、そこへ行けない')); }), [false, true, true], '王手を受けない手');
    const y4 = sb('shogi.hito-matome', 4); assert.deepEqual(opts3('shogi.hito-matome', 4).map((t) => drops(y4, KOMA[t.match(/に、(.+?)を打つ/)[1]]).includes(jq(t)[0])), [false, true, true], '動けない所');
    const y5 = sb('shogi.hito-owari', 4); assert.ok(S.inCheck(y5, 'b', BIG) && mv(y5).join() === '3928' && y5[39] === 'G' && y5[27] === 'p', '詰んでいない');
    const y6 = at('shogi.hito-owari', 2); assert.equal(S.allLegalMoves(y6.state, BIG).filter((m) => { const n = S.applyMove(y6.state, m, BIG); return S.inCheck(n.board, 'w', BIG) && !S.allLegalMoves(n, BIG).length; }).map((m) => `*${m.drop}${m.to}`).join(), '*G32', '1手で詰ます手');
    // 麻雀：言える言葉・牌の数・役
    const has = (t, n = 1) => (h) => h.filter((x) => x === t).length >= n, h1 = at('mahjong.hito-koe', 5).tiles, h2 = at('mahjong.hito-matome', 3).tiles, h3 = at('mahjong.hito-yakusoku', 2).tiles, h4 = at('mahjong.hito-yakusoku', 3).tiles;
    assert.ok(h1.length === 13 && has('s3')(h1) && has('s5')(h1) && !has('s4')(h1) && !M.isWin(M.sortTiles([...h1, 's4']), 4), '対面の4索'); assert.ok(h2.length === 13 && has('s4')(h2) && has('s5')(h2) && !has('s3', 2)(h2), '上家の3索'); assert.equal(h3.length, 12, '12枚の手');
    assert.ok(h4.length === 14 && h4.at(-1) === 's4', '役のない手'); for (const seatWind of ['z1', 'z2', 'z3', 'z4']) { const yaku = (riichi) => [...M.evaluateHand(M.sortTiles(h4), { winTile: 's4', seatWind, roundWind: 'z1', tsumo: false, riichi }).list].length; assert.deepEqual([M.isWin(M.sortTiles(h4), 4), yaku(false), yaku(true)], [true, 0, 1], '形はできているのに、役がない'); }
  }

  // 4. 囲碁：打てない点・コウ・閉じていないさかい目（打ち方も、地の数え方も、ここで書いたもの）
  const N4 = (i) => [i % 9 ? i - 1 : -1, i % 9 < 8 ? i + 1 : -1, i - 9, i + 9].filter((j) => j >= 0 && j < 81), pt = ([x, y]) => 9 * (y - 1) + x - 1;
  const clump = (s, i) => { const st = [i], seen = new Set(st), lib = new Set(); for (const k of st) for (const j of N4(k)) { if (s[j] === '.') lib.add(j); else if (s[j] === s[i] && !seen.has(j)) { seen.add(j); st.push(j); } } return { st, lib: [...lib] }; };
  const put = (s, i, c, ko = -1) => {
    if (s[i] !== '.' || i === ko) return null;
    const a = [...s]; a[i] = c; const dead = new Set(); for (const j of N4(i)) if (a[j] === FOE[c]) { const g = clump(a, j); if (!g.lib.length) g.st.forEach((k) => dead.add(k)); }
    for (const j of dead) a[j] = '.'; const me = clump(a, i); if (!me.lib.length) return null;
    return { s: a.join(''), took: dead.size, ko: dead.size === 1 && me.st.length === 1 && me.lib.length === 1 ? [...dead][0] : -1 };
  };
  const goRows = (o) => { const s = o.board.join(''), lab = Object.fromEntries((o.labels || []).map((x) => [x, s.indexOf(x)])); return { s: s.replace(/[a-z]/g, '.'), ...lab }; };
  /** 黒の地 − 白の地（石だけに囲まれた空いた点の数） */
  const land = (s) => { const seen = new Set(); let v = 0; for (let i = 0; i < 81; i++) { if (s[i] !== '.' || seen.has(i)) continue; const q = [i], edge = new Set(); seen.add(i); for (const k of q) for (const j of N4(k)) { if (s[j] !== '.') edge.add(s[j]); else if (!seen.has(j)) { seen.add(j); q.push(j); } } if (edge.size === 1) v += edge.has('X') ? q.length : -q.length; } return v; };
  {
    const a = goRows(at('go.hito-modosanai', 2).go); assert.ok(!put(a.s, a.a, 'X') && put(a.s, a.b, 'X')?.took === 1 && put(a.s, a.c, 'X')?.took === 0 && N4(a.b).filter((j) => a.s[j] === 'O').length === 4, '打てない点');
    const k = at('go.hito-modosanai', 3).go, b = goRows(k), [m] = Object.keys(k.marks), last = pt(m.split(',').map(Number)), before = [...b.s]; before[last] = '.'; before[b.b] = 'X'; const t = put(before.join(''), last, 'O'); assert.ok(t.took === 1 && t.s === b.s && t.ko === b.b && !put(b.s, b.b, 'X', t.ko) && put(b.s, b.b, 'X').took === 1, 'コウをすぐに取り返す');
    const e = goRows(at('go.hito-owari', 2).go), closed = put(e.s, e.a, 'X').s, side = (q, i) => { const seen = new Set([i]), edge = new Set(), list = [i]; for (const k of list) for (const j of N4(k)) { if (q[j] !== '.') edge.add(q[j]); else if (!seen.has(j)) { seen.add(j); list.push(j); } } return [...edge].join(''); };
    assert.ok(land(closed) > land(e.s) && land(put(e.s, e.a, 'O').s) < land(closed) && side(e.s, e.b).length === 2, 'さかい目が、まだ閉じていない'); assert.ok(side(closed, e.b) === 'X' && side(closed, e.c) === 'O' && land(put(closed, e.b, 'X').s) === land(closed) - 1, '自分の地に打つと、1目へる');
  }

  // 5. 見直し：手順が本当に指せるか。原因の手が、2つの読み方で「はっきり悪い」か。ほかの自分の手は、悪くないか。文に書いた手・駒・場所が合うか
  const own = ownChess, PT = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, worth = (p) => PT[p.toUpperCase()], sum = (a) => a.reduce((t, p) => t + (p ? (own.white(p) ? 1 : -1) * worth(p) : 0), 0);
  /** 駒の点だけで読む（アプリの読みは使わない）。取り合いは、終わるまで読む。返り値は、w から見た点 */
  const calm = (a, w, lo, hi, d) => { let best = (w ? 1 : -1) * sum(a); if (best >= hi || !d) return best; for (const m of own.legal(a, w).filter((x) => a[x[1]]).sort((x, y) => worth(a[y[1]]) - worth(a[x[1]]))) { const v = -calm(own.play(a, m), !w, -hi, -Math.max(lo, best), d - 1); if (v > best) best = v; if (best >= hi) break; } return best; };
  const read = (a, w, d, lo = -99, hi = 99, two2 = -1) => { const ms = own.legal(a, w, two2); if (!ms.length) return own.inCheck(a, w) ? -90 - d : 0; if (!d && !own.inCheck(a, w)) return calm(a, w, lo, hi, 6); let best = -99; for (const m of ms.sort((x, y) => (a[y[1]] ? worth(a[y[1]]) : -1) - (a[x[1]] ? worth(a[x[1]]) : -1))) { const b = own.play(a, m), v = d ? -read(b, !w, d - 1, -hi, -Math.max(lo, best), own.twoOf(a, m)) : -calm(b, !w, -hi, -Math.max(lo, best), 6); if (v > best) best = v; if (best >= hi) break; } return best; };   // 読みの終わりでチェックされていたら、受けまで見る
  /** 手を指したあとの盤。キャスリングは、ルークも動かす */
  const go1 = (a, w, x) => { const m = own.find(a, w, x); if (m) return own.play(a, m); const [f, t] = [own.no(x.slice(0, 2)), own.no(x.slice(2, 4))]; assert.ok(a[f].toUpperCase() === 'K' && Math.abs(f - t) === 2 && !own.inCheck(a, w), `指せない手 ${x}`); const b = own.play(a, [f, t]), r = t > f ? t + 1 : t - 2; b[(f + t) / 2] = b[r]; b[r] = ''; assert.ok(!own.inCheck(b, w), x); return b; };
  const SJ = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九' }, KO = { 玉: 'K', 飛車: 'R', 角: 'B', 金: 'G', 銀: 'S', 桂: 'N', 香: 'L', 歩: 'P' };
  const tileOf = (t) => ({ 東: 'z1', 南: 'z2', 西: 'z3', 北: 'z4', 白: 'z5', 發: 'z6', 中: 'z7' }[t] || { 萬: 'm', 筒: 'p', 索: 's' }[t[1]] + t[0]);
  // 麻雀：テンパイまであと何枚か（面子4つと頭・七対子）を、ここで数える
  const KINDS = ['m', 'p', 's'].flatMap((k) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => k + n)).concat([1, 2, 3, 4, 5, 6, 7].map((n) => `z${n}`)), memo = new Map();
  const far = (hand) => {
    const c = KINDS.map((t) => hand.filter((x) => x === t).length), key = c.join(''); if (memo.has(key)) return memo.get(key);
    let best = 6 - c.filter((x) => x >= 2).length + Math.max(0, 7 - c.filter(Boolean).length);
    const go = (i, m, t, h) => {
      while (i < 34 && !c[i]) i++;
      if (m + t <= 4) best = Math.min(best, 8 - 2 * m - t - h); if (i >= 34 || 8 - 2 * 4 > best) return;
      const use = (ks, f) => { if (ks.some((k) => !c[k]) || new Set(ks).size === 1 && c[ks[0]] < ks.length) return; ks.forEach((k) => c[k]--); f(); ks.forEach((k) => c[k]++); }, r = i < 27 ? i % 9 : 9;
      use([i, i, i], () => go(i, m + 1, t, h)); if (r < 7) use([i, i + 1, i + 2], () => go(i, m + 1, t, h));
      if (m + t < 4) { use([i, i], () => go(i, m, t + 1, h)); if (r < 8) use([i, i + 1], () => go(i, m, t + 1, h)); if (r < 7) use([i, i + 2], () => go(i, m, t + 1, h)); }
      if (!h) use([i, i], () => go(i, m, t, 1)); const n = c[i]; c[i] = 0; go(i + 1, m, t, h); c[i] = n;
    };
    go(0, 0, 0, 0); memo.set(key, best); return best;
  };
  const cutOf = (all, t, seen) => { const rest = [...all]; rest.splice(rest.indexOf(t), 1); const d = far(rest), ups = KINDS.filter((k) => far([...rest, k]) < d); return { d, ups, n: ups.reduce((v, k) => v + 4 - [...all, ...seen].filter((x) => x === k).length, 0) }; };

  for (const { s, game, id } of steps.filter((x) => x.s.type === 'minaoshi')) {
    assert.deepEqual([...minaErrors(s, game)], [], id);
    const f = minaFrames(s, game), said = clean(s.prompt), why = clean(s.why), all = [s.prompt, s.hint, s.why].map(clean).join('／'), mine = f.map((x, i) => (x.who === 'me' ? i : 0)).filter(Boolean), end = Number(said.match(/(\d+)(?:手目に|巡たっても)/)[1]); hiMoves += mine.length;
    for (const [, n] of all.matchAll(/(\d+)手目/g)) assert.ok(n < f.length, `${id}：${n}手目はない`);
    if (game === 'mahjong') {
      assert.equal(end, f.length - 1, id); const loss = [];
      for (const i of mine) {
        const x = f[i], full = [...x.before, x.draw], seen = x.river.slice(0, -1), list = [...new Set(full)].map((t) => ({ t, ...cutOf(full, t, seen) })), d = Math.min(...list.map((y) => y.d)), top = Math.max(...list.filter((y) => y.d === d).map((y) => y.n)), now = list.find((y) => y.t === x.cut);
        loss[i] = now.d > d ? 99 : top - now.n; assert.ok(now.d > 0, `${id}：${i}巡目にテンパイしている`);
        if (i === s.answer) { const b = list.find((y) => y.t === s.better), said2 = why.match(/切った([1-9][萬筒索]|[東南西北白發中])は/); assert.ok(why.includes(M.tileName(s.better)) && (!said2 || tileOf(said2[1]) === x.cut), `${id}：切った牌と、よかった牌の名前`); assert.ok(b.d === d && b.n === top && loss[i] >= 10, `${id}：${i}巡目のいちばん良い切り方（${top}枚と${now.n}枚）`);
          for (const [t] of all.matchAll(/[1-9][萬筒索]|[東南西北白發中](?![央身])/g)) assert.ok(full.includes(tileOf(t)) || b.ups.includes(tileOf(t)) || list.some((y) => y.ups.includes(tileOf(t))), `${id}：文の「${t}」`); }
        else { const t = clean(minaLoss(x)), m = t.match(/牌は(\d+)枚/); assert.ok(m ? Number(m[1]) === now.n && now.d === d && t.includes(`あと${now.d}枚でテンパイ`) && (loss[i] ? t.includes(`${loss[i]}枚しか`) : /同じです/.test(t)) : now.d > d, `${id}：${i}巡目のひとこと「${t}」`); }
      }
      assert.ok(mine.every((i) => i === s.answer || loss[i] <= 4), `${id}：ほかの巡の損 ${loss.join('・')}`);
      continue;
    }
    if (game === 'go') {
      // 取られた石の1つを目じるしに、「そこを白が取れるか」を、白の追いと黒の逃げを全部読んで確かめる
      const near = (q, g) => [...new Set([...g.lib, ...g.lib.flatMap((l) => N4(l).filter((j) => q[j] === '.'))])];
      const lost = (q, i, turn, ko, d) => {
        if (q[i] !== 'X') return true; const g = clump(q, i); if (g.lib.length > 3 || !d) return false;
        if (turn === 'O') return near(q, g).some((k) => { const r = put(q, k, 'O', ko); return r && (r.s[i] !== 'X' || lost(r.s, i, 'X', r.ko, d - 1)); });
        const tries = new Set([...near(q, g), ...g.st.flatMap((k) => N4(k).filter((j) => q[j] === 'O').flatMap((j) => { const w = clump(q, j); return w.lib.length === 1 ? w.lib : []; }))]);
        return [...tries].every((k) => { const r = put(q, k, 'X', ko); return !r || lost(r.s, i, 'O', r.ko, d - 1); }) && lost(q, i, 'O', -1, d - 1);
      };
      let q = { s: s.board.join(''), ko: -1 }, turn = 'X'; const seq = [q]; s.moves.forEach((m, i) => { const r = put(q.s, pt(m), turn, q.ko); assert.ok(r && r.s === f[i + 1].st.s, `${id}：${i + 1}手目`); q = r; seq.push(q); turn = FOE[turn]; });
      const took = seq[end].took, mark = [...seq[end - 1].s].findIndex((c, i) => c === 'X' && seq[end].s[i] === '.'); assert.ok(end % 2 === 0 && took === Number(said.match(/(\d+)つ(?:とも)?取られて/)[1]) && end === f.length - 1, `${id}：取られた石の数`);
      for (const i of mine) assert.equal(lost(seq[i].s, mark, 'O', seq[i].ko, 12), i >= s.answer, `${id}：${i}手目のあと、助かるか`);
      const good = put(seq[s.answer - 1].s, pt(s.better), 'X', seq[s.answer - 1].ko); assert.ok(good && !lost(good.s, mark, 'O', good.ko, 12), `${id}：よかった手`); assert.ok(why.includes(GO.ptName(9, pt(s.better))), `${id}：よかった手の場所の名前`);
      const saves = [...Array(81).keys()].filter((k) => { const r = put(seq[s.answer - 1].s, k, 'X', seq[s.answer - 1].ko); return r && !lost(r.s, mark, 'O', r.ko, 12); }); assert.ok(saves.includes(pt(s.better)) && saves.length <= 8, `${id}：助かる手 ${saves.length}`);
      continue;
    }
    // チェス・将棋：自分の手を1つずつ、アプリの読みでくらべる
    const chess = game === 'chess', me = s.me, moves = s.moves, unitPt = chess ? 100 : 160, cap = chess ? 10 : 20, clampV = (v) => Math.max(-cap, Math.min(cap, v)); let st = chess ? { b: s.board, o: { ...OPT, castle: s.castle }, t: 'w' } : { board: s.board, hands: s.hands, turn: 'b' }; const vals = [];
    const turnOf = () => (chess ? st.t : st.turn), think = (only) => (chess ? C.deep.think(st.b, st.t, st.o, { depth: 5, timeMs: 60000, ...(only ? { only } : {}) }) : S.deep.think(st, BIG, { depth: 4, timeMs: 60000, ...(only ? { only } : {}) })).score / unitPt;
    const mvOf = (x) => (chess ? { from: x.slice(0, 2), to: x.slice(2, 4) } : S.allLegalMoves(st, BIG).find((m) => key(m) === x)), step = (x) => { const m = mvOf(x); st = chess ? { b: C.applyMove(st.b, m.from, m.to, st.o), o: C.nextRights(st.o, st.b, m.from, m.to), t: st.t === 'w' ? 'b' : 'w' } : S.applyMove(st, m, BIG); }, loss = [];
    moves.forEach((x, i) => {
      const best = think(), mineNow = turnOf() === me; vals.push(clampV(mineNow ? best : -best));
      if (mineNow) { loss[i + 1] = clampV(best) - clampV(think([mvOf(x)])); if (i + 1 === s.answer) { const good = think([mvOf(s.better)]); assert.ok(clampV(best) - clampV(good) < 1.5, `${id}：よかった手 ${s.better}（最善より${(best - good).toFixed(1)}損）`); } else assert.ok(i + 1 < s.answer ? best > -2.5 : clampV(best) < -2, `${id}：${i + 1}手目の前の形勢 ${best.toFixed(1)}`); }
      step(x);
    });
    assert.ok(mine.every((i) => (i === s.answer ? loss[i] > 2 : loss[i] < 1.5)), `${id}：自分の手の損 ${loss.map((v) => v.toFixed(1)).join(' ')}`);
    const near8 = (v) => (chess ? v : Math.max(-8, Math.min(8, v))); vals.forEach((v, i) => assert.ok(Math.abs(near8(v) - near8(s.vals[i])) < (chess ? 1.3 : 4), `${id}：形勢グラフの${i}番目（${s.vals[i]}・計算は${v.toFixed(1)}）`));
    if (chess) {
      let a = own.arr(s.board), w = true; const bs = [a]; for (const x of moves) { a = go1(a, w, x); bs.push(a); w = !w; } f.forEach((x, i) => assert.equal(own.key(x.pos), bs[i].join('.'), `${id}：${i}手目の盤`));
      const k = s.answer, mw = me === 'w', before = read(bs[k - 1], mw, 2), bad = -read(bs[k], !mw, 3), good = -read(go1(bs[k - 1], mw, s.better), !mw, 2); assert.ok(before - bad >= 2 && good - bad >= 2, `${id}：駒の点だけの読み（前 ${before}・指した手 ${bad}・よかった手 ${good}）`);
      const last = f[end]; if (/チェックメイト/.test(said)) assert.ok(last.end === 'mate' && own.stuck(bs[end], mw) && own.inCheck(bs[end], mw), `${id}：詰み`); else { const [, q, p] = said.match(/、([a-h][1-8]) の(.+?)を取られて/); assert.ok(last.who === 'foe' && last.move.to === q && last.cap.includes(`${p}を取る`), `${id}：取られた駒「${last.cap}」`); }
      for (const [, q, p] of all.matchAll(/([a-h][1-8]) の(ポーン|ナイト|ビショップ|ルーク|クイーン|キング)/g)) assert.ok(f.some((x) => x.pos[q] && C.PIECE_JA[C.kindOf(x.pos[q])] === p), `${id}：「${q} の${p}」`);
    } else {
      const last = f[end]; assert.ok(last.who === 'foe' && (/詰まされて/.test(said) ? last.end === 'mate' : last.captured), `${id}：終わりの手`); const p = said.match(/(桂|香|飛車)[をに]/)?.[1]; if (p === '飛車') assert.ok(last.promote && S.kindOf(last.piece) === 'R', id); else if (p) assert.equal(S.kindOf(last.captured), KO[p], `${id}：取られた駒`); if (/馬/.test(said)) assert.ok(last.promote && S.kindOf(last.piece) === 'B', `${id}：馬`);
      for (const [, q, r, p2] of all.matchAll(/([1-9])([一二三四五六七八九])の(飛車|角|金|銀|桂|香|歩)/g)) assert.ok(f.some((x) => { const z = x.pos[q + Object.keys(SJ).find((n) => SJ[n] === r)]; return z && S.baseOf(z) === KO[p2]; }), `${id}：「${q}${r}の${p2}」`);
      for (const [, n, q] of all.matchAll(/(\d+)手目の([1-9][一二三四五六七八九][歩香桂銀金角飛])/g)) assert.ok(f[n].cap.includes(q), `${id}：${n}手目の${q}「${f[n].cap}」`);
      const val = (b, h) => { const v = { P: 1, L: 3, N: 4, S: 5, G: 6, B: 8, R: 10, K: 0 }; return Object.values(b).reduce((t, z) => t + (S.colorOf(z) === 'b' ? 1 : -1) * (v[S.baseOf(z)] + (z.startsWith('+') ? (v[S.baseOf(z)] > 7 ? 3 : 2) : 0)), 0) + ['b', 'w'].reduce((t, c) => t + Object.entries(h[c]).reduce((u, [z, n]) => u + n * v[z], 0) * (c === 'b' ? 1 : -1), 0); };   // 駒の点だけで、終わりまでにどれだけ損をしたか
      if (last.end !== 'mate') assert.ok(val(f[s.answer - 1].pos, f[s.answer - 1].hands) - val(f.at(-1).pos, f.at(-1).hands) >= 4, `${id}：駒の損`);
      else { const mates = (b, hands, turn) => S.allLegalMoves({ board: b, hands, turn }, BIG).filter((m) => { const n = S.applyMove({ board: b, hands, turn }, m, BIG); return S.inCheck(n.board, n.turn, BIG) && !S.allLegalMoves(n, BIG).length; }).map(key).join(), x = f[s.answer - 1]; assert.equal(mates(x.pos, x.hands, 'b'), s.better, `${id}：見のがした詰み`); assert.equal(mates(f[0].pos, f[0].hands, 'b'), '', `${id}：はじめは詰みがない`); }
    }
  }

  // 6. さわった駒で指す問題：さわった駒の手の中で、答えだけがはっきり良いか（アプリの読みと、駒の点だけの読み）。まちがいの手へのひとことと、見せる黒の手
  for (const { s, id } of steps.filter((x) => x.s.type === 'seme')) {
    assert.deepEqual([...seTool.semeErrors(s)], [], id);
    const a = own.arr(s.board), x0 = s.line[0], deep = (x) => C.deep.think(s.board, 'w', OPT, { depth: 6, timeMs: 60000, only: [{ from: x.slice(0, 2), to: x.slice(2, 4) }] }).score / 100, plain = (x) => -read(own.play(a, own.find(a, true, x)), false, 3);
    const can = own.legal(a, true).map(own.name).filter((x) => !s.touch || (own.white(a[own.no(s.touch)]) ? x.slice(0, 2) : x.slice(2, 4)) === s.touch), top = deep(x0), topP = plain(x0); hiMoves += can.length; assert.ok(can.includes(x0) && can.length > 1, `${id}：選べる手`);
    if (!s.touch) { const b = own.play(a, own.find(a, true, x0)), rs = own.legal(b, false); assert.ok(rs.length && rs.every((m) => own.sqOf(m[1]) === x0.slice(2) && own.stuck(own.play(b, m), true) && !own.inCheck(own.play(b, m), true)), `${id}：ステイルメイト`); assert.ok(own.reach(a, own.no('h1'), false).length === 0 && !own.legal(a, true).some((m) => a[m[0]] === 'K'), `${id}：キングは動けない`); }
    for (const x of can) {
      if (x === x0) continue;
      assert.ok(top - deep(x) > 1.2, `${id}：${x}（${deep(x).toFixed(1)}）と答え（${top.toFixed(1)}）`); assert.ok(topP - plain(x) >= 1, `${id}：駒の点だけの読み ${x}（${plain(x)}）と答え（${topP}）`);
      const w = semeWrong(s, semeWays(s)[0], 0, s.board, x, OPT), t = clean(w.text); assert.ok(!/undefined|NaN/.test(w.head + t) && !w.good, `${id}：${x} のひとこと「${w.head}」`);
      if (!s.touch) assert.ok(w.r && own.legal(own.play(own.play(a, own.find(a, true, x)), own.find(own.play(a, own.find(a, true, x)), false, w.r.from + w.r.to)), true).length === 0 === (w.r.kind === 'mate') && (w.r.kind === 'mate' || (/ステイルメイト/.test(t) && own.inCheck(own.arr(w.after), true) === /チェックされました/.test(w.head))), `${id}：${x} のあと「${w.head}」`);   // 黒が指したあと、まだ動ける駒があるか
      if (w.r) { const e = C.applyMove(s.board, x.slice(0, 2), x.slice(2, 4), OPT), best = C.deep.think(e, 'b', OPT, { depth: 5, timeMs: 30000 }).score, got = C.deep.think(e, 'b', OPT, { depth: 5, timeMs: 30000, only: [{ from: w.r.from, to: w.r.to }] }).score; assert.ok(best - got < 80, `${id}：${x} のあとに見せる黒の手 ${w.r.from}${w.r.to}（${got}・最善 ${best}）`); }
    }
    const boards = [s.board, ...can.map((x) => C.applyMove(s.board, x.slice(0, 2), x.slice(2, 4), OPT))]; for (const t of texts(s)) for (const [, q, p] of t.matchAll(/([a-h][1-8]) の(ポーン|ナイト|ビショップ|ルーク|クイーン|キング)/g)) assert.ok(boards.some((b) => b[q] && C.PIECE_JA[C.kindOf(b[q])] === p), `${id}：「${q} の${p}」`);
  }
}

// ── 麻雀「鳴く？鳴かない？」 ──
// 答えは、場面ごとに何千回も打ってみた結果（sim）で決めてある。ここでは、その結果と答えが合っているか、アプリの判断とも同じになるかを見る
const HONORS = ['z1', 'z2', 'z3', 'z4', 'm1', 'm9', 'p1', 'p9', 's1', 's9'];
const keyOf = (c) => (c.type === 'pon' ? 'pon' : `chi:${c.pat.map((t) => t[1]).join('')}`);
/** 問題の場面を、対局エンジンの上に作る（自分は0番。河は、手に関係のない牌でうめておく） */
function scene(s) {
  const g = new MJ4.Game({ naki: true, kan: false, aka: false }), from = { shimo: 1, toi: 2, kami: 3 }[s.from];
  g.oya = (5 - Number(s.seat[1])) % 4; g.round = Number(s.round[1]) - 1; g.deal();
  g.hands[0] = M.sortTiles([...s.hand]);
  g.melds[0] = (s.melds || []).map((t) => ({ type: t[0] === t[1] ? 'pon' : 'chi', tiles: [...t], from: 3 }));
  g.dora = M.ALL_TILES.find((t) => MJ4.Game.nextOf(t) === s.dora); g.doraInds = [g.dora];
  const junk = HONORS.filter((t) => !s.hand.includes(t) && t !== s.tile);
  g.discards = [0, 1, 2, 3].map((p) => Array.from({ length: s.junme }, (_, i) => ({ tile: junk[(p * 3 + i * 7) % junk.length] })));
  g.discards[from].push({ tile: s.tile }); g.wall.length = 70 - s.junme * 4;
  if (s.riichi) { const p = { 下家: 1, 対面: 2, 上家: 3 }[s.riichi]; g.riichi[p] = true; g.log.push({ kind: 'riichi', p }); }
  g.phase = 'call'; g.turn = from; g.lastDiscard = { p: from, tile: s.tile };
  return { g, calls: g.collectCalls(from, s.tile).filter((c) => c.p === 0) };
}
let nakiProblems = 0, nakiLow = [Infinity, ''];
for (const l of games.find((g) => g.id === 'mahjong').chapters.find((c) => c.title.endsWith('鳴く？鳴かない？')).lessons) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}問目`;
  if (s.type === 'quiz') assert.ok(s.choices[s.answer], `${id}：答えの番号`);
  if (s.type !== 'naki') return;
  nakiProblems++;
  const melds = s.melds || [], sets = 4 - melds.length, answers = [].concat(s.answer), { g, calls } = scene(s), count = {};
  assert.equal(s.hand.length, sets * 3 + 1, `${id}：牌の枚数`);
  for (const t of [...s.hand, ...melds.flat(), s.tile, g.dora]) { count[t] = (count[t] || 0) + 1; assert.ok(M.ALL_TILES.includes(t) && count[t] <= 4, `${id}：${t}が${count[t]}枚`); }
  // 選択肢：対局エンジンでできる鳴きと同じか。はずれの全部に、理由が書いてあるか
  const keys = calls.map(keyOf), sorted = (a) => [...a].sort().join();
  assert.equal(sorted(Object.keys(s.sim)), sorted([...keys, 'pass']), `${id}：選択肢`);
  assert.equal(sorted(Object.keys(s.no)), sorted([...keys, 'pass'].filter((k) => !answers.includes(k))), `${id}：はずれの理由`);
  // 答え：打ってみた結果でいちばん得か。アプリの判断とも同じか
  const others = Object.keys(s.sim).filter((k) => !answers.includes(k)), gap = Math.min(...answers.map((k) => s.sim[k][2])) - Math.max(...others.map((k) => s.sim[k][2]));
  assert.ok(gap >= 100, `${id}：ほかの選び方との差が${gap}点しかない`);
  if (gap < nakiLow[0]) nakiLow = [gap, id];
  const say = AI.hintCall(g, calls).short, want = answers.map((k) => (k === 'pass' ? '鳴かない（パス）' : k === 'pon' ? 'ポン' : `チー（${calls.find((c) => keyOf(c) === k).pat.map(M.tileName).join('')}）`));
  assert.ok(want.includes(say), `${id}：答えは${want.join('か')}だが、アプリの判断は${say}`);
  // 鳴いたあと：切る牌・役・点数
  const points = new Set(); let ready = true;
  for (const c of calls) {
    const key = keyOf(c), used = c.pat || [s.tile, s.tile], rest = [...s.hand], ban = MJ4.kuikaeBan(c.type, s.tile, c.pat);
    for (const t of used) rest.splice(rest.indexOf(t), 1);
    const without = (t) => { const r = [...rest]; r.splice(r.indexOf(t), 1); return r; };
    const cuts = [...new Set(rest)].filter((t) => !ban.includes(t)).map((t) => ({ t, n: M.shanten(without(t), sets - 1) })), min = Math.min(...cuts.map((x) => x.n));
    const wind = { seatWind: s.seat, roundWind: s.round }, open = [...melds, M.sortTiles([s.tile, ...used])];
    const paths = AI.yakuPaths(rest, open.map((t) => ({ type: t[0] === t[1] ? 'pon' : 'chi', tiles: t })), wind), cut = s.cut && typeof s.cut === 'object' ? s.cut[key] : s.cut;
    if (answers.includes(key)) {
      assert.ok(paths.length, `${id}：正解の鳴きに、役の道筋がない`);
      assert.ok(cuts.some((x) => x.t === cut && x.n === min), `${id}：鳴いたあとに切る牌（${M.tileName(cut)}）がおかしい`);
    } else if (/あがれない手|あがれません|役がなくなります|役になりません/.test(s.no[key])) assert.ok(!paths.some((x) => x.sure), `${id}：役がないと書いてあるが、役が残る`);
    if (min > 0) { ready = false; continue; }
    for (const { t } of cuts.filter((x) => x.n === 0 && (!answers.includes(key) || x.t === cut))) for (const w of M.waits(M.sortTiles(without(t)), sets - 1)) {
      const e = M.evaluateHand(M.sortTiles([...without(t), w]), { ...wind, menzen: false, tsumo: false, winTile: w, melds: open.map((q) => ({ tiles: q, closed: false })) });
      const dora = [...without(t), w, ...open.flat()].filter((x) => x === s.dora).length;
      if (e.han) points.add(M.ronPoints(e.han + dora, e.fu, s.seat === 'z1'));
    }
  }
  // 鳴けばテンパイの問題：解説に書いた点数が、計算と合っているか
  if (ready) for (const [, n] of `${s.why}${Object.values(s.no).join('')}`.matchAll(/(\d{4})点/g)) assert.ok(points.has(Number(n)), `${id}：解説の${n}点が、計算（${[...points].join('・')}点）と合わない`);
});

// ── 麻雀「リーチされたときの守り方」 ──
// 100％安全な牌・スジ・壁は、アプリの計算（reachScene）を使わずに、切られた順番から数え直す
const SEATS = ['me', 'shimo', 'toi', 'kami'];
/** 場面を読む：r＝リーチした人（早い順）、sure＝その人に100％当たらないか、ryanmen＝その人がまだ持てる両面待ちの形（wall:false なら、壁は考えない） */
function table(s, hand, riv) {
  const order = (k, i) => i * 4 + (Number((s.seat || 'z1')[1]) - 1 + SEATS.indexOf(k)) % 4;   // 局が始まってから何番目に切られた牌か
  const cuts = SEATS.flatMap((k) => (riv[k] || []).map((t, i) => ({ k, t, at: order(k, i) }))), seen = {};
  for (const t of [...hand, ...cuts.map((c) => c.t), ...(s.ind ? [s.ind] : [])]) seen[t] = (seen[t] || 0) + 1;
  const who = Object.entries(s.reach).map(([k, i]) => ({ k, at: order(k, i) })).sort((a, b) => a.at - b.at);
  const sure = (t, r) => cuts.some((c) => c.t === t && (c.k === r.k || c.at > r.at));
  const ryanmen = (t, r, { wall = true } = {}) => (t[0] === 'z' ? [] : [2, 3, 4, 5, 6, 7].map((n) => [n, n + 1].map((d) => t[0] + d))
    .filter(([a, b]) => { const ends = [t[0] + (a[1] - 1), t[0] + (Number(b[1]) + 1)]; return ends.includes(t) && !ends.some((x) => sure(x, r)) && (!wall || [a, b].every((x) => (seen[x] || 0) < 4)); }));
  return { seen, who, sure, ryanmen, safe: (t) => who.every((r) => sure(t, r)) };
}
const sameSet = (a, b, what) => assert.equal([...a].sort().join(' '), [...b].sort().join(' '), what), kinds = (h) => [...new Set(h)];
let mamoriProblems = 0;
for (const l of riichiMamori) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}ページ目`;
  if (s.type === 'quiz') { assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：選択肢`); mamoriProblems++; }
  if (s.type !== 'mamoru') return;
  mamoriProblems++;
  const { seen, who, sure, ryanmen, safe } = table(s, s.hand, s.riv), has = kinds(s.hand), r = who[0], app = reachScene(s);
  // 場面として正しいか：牌の種類と枚数・ドラ・捨て牌の数（自分の番なので、先に打つ人だけ1枚多い）・リーチした人
  for (const t of Object.keys(seen)) assert.ok(M.ALL_TILES.includes(t) && seen[t] <= 4, `${id}：${t}が${seen[t]}枚`);
  assert.ok(who.length >= 1 && who.length <= 2 && !('me' in s.reach) && who.every((x) => s.riv[x.k][s.reach[x.k]]), `${id}：リーチした人`);
  if (s.ask !== 'suji9') {
    assert.equal(s.hand.length, 14, `${id}：手の枚数`);
    assert.equal(s.dora, MJ4.Game.nextOf(s.ind), `${id}：ドラ`);
    SEATS.forEach((k, d) => assert.equal(s.riv[k].length, Number(s.seat[1]) - 1 + d >= 4 ? s.junme : s.junme - 1, `${id}：${k}の捨て牌の数`));
  }
  // アプリが出す説明（100％安全か・どの両面待ちに当たるか）が、数え直した結果と同じか
  for (const t of has) for (const x of who) {
    assert.equal(!!app.safeKind(t, x.k), sure(t, x), `${id}：${t}が${x.k}に安全か`);
    if (!sure(t, x)) sameSet(app.shapes(t, x.k).filter((q) => q.kind === '両面待ち').map((q) => q.have.join('')), ryanmen(t, x).map((q) => q.join('')), `${id}：${t}に当たる両面待ち`);
  }
  // 当たりやすさ：手の牌ぜんぶにあるか。0％なのは、100％安全な牌（と、4枚とも見えていて両面待ちにも当たらない牌）だけか
  if (s.pct) {
    sameSet(Object.keys(s.pct), has, `${id}：当たりやすさの牌`);
    for (const t of has) assert.equal(s.pct[t] === 0, safe(t) || (seen[t] === 4 && who.every((x) => sure(t, x) || !app.shapes(t, x.k).length)), `${id}：${t}の当たりやすさが${s.pct[t]}％`);
  }
  const answers = [].concat(s.answer || []), rest = (t) => { const h = [...s.hand]; h.splice(h.indexOf(t), 1); return h; };
  if (s.no && !['push', 'count'].includes(s.ask)) for (const t of Object.keys(s.no)) assert.ok(has.includes(t) && !answers.includes(t), `${id}：はずれの説明の牌${t}`);
  if (s.turns) {
    // 何巡も降りる問題：どの安全な牌から切っても、最後まで安全な牌があるか
    const all = { ...seen };
    for (const x of s.turns) for (const t of Object.values(x)) { all[t] = (all[t] || 0) + 1; assert.ok(all[t] <= 4, `${id}：${t}が${all[t]}枚`); }
    const go = (hand, riv, n) => {
      const q = table(s, hand, riv), ok = kinds(hand).filter(q.safe), a = reachScene(s, hand, riv);
      assert.ok(ok.length, `${id}：${n + 1}巡目に安全な牌がない`);
      sameSet(kinds(hand).filter(a.sure), ok, `${id}：${n + 1}巡目の安全な牌`);
      if (n < s.turns.length) for (const t of ok) {
        const x = s.turns[n], h = [...hand]; h.splice(h.indexOf(t), 1);
        go([...h, x.draw], { me: [...riv.me, t], shimo: [...riv.shimo, x.shimo], toi: [...riv.toi, x.toi], kami: [...riv.kami, x.kami] }, n + 1);
      }
    };
    go(s.hand, s.riv, 0);
  } else if (s.ask === 'one') {
    // いちばん安全な1枚：ほかのどの牌よりも、当たりやすさが低いか。100％安全な牌があるなら、それが答えか
    const top = Math.max(...answers.map((t) => s.pct[t])), others = has.filter((t) => !answers.includes(t));
    assert.ok(answers.every((t) => has.includes(t)) && others.every((t) => s.pct[t] > top), `${id}：もっと安全な牌がある`);
    if (has.some(safe)) sameSet(answers, has.filter(safe), `${id}：100％安全な牌`);
  } else if (s.ask === 'all') sameSet(answers, has.filter(safe), `${id}：100％安全な牌`);
  else if (s.ask === 'suji' || s.ask === 'suji9') sameSet(answers, has.filter((t) => t[0] !== 'z' && !sure(t, r) && !ryanmen(t, r, { wall: false }).length), `${id}：スジの牌`);
  else if (s.ask === 'kabe') sameSet(answers, has.filter((t) => t[0] !== 'z' && !sure(t, r) && !ryanmen(t, r).length && ryanmen(t, r, { wall: false }).length), `${id}：壁の外側の牌`);
  else if (s.ask === 'count') {
    const n = s.only ? s.hand.filter(safe).length : seen[s.cut[0]];
    assert.equal(s.answer, `${n}枚`, `${id}：枚数`);
    assert.ok(s.choices.includes(s.answer), `${id}：選択肢`);
    if (s.only) sameSet(s.cut, has.filter(safe), `${id}：100％安全な牌`);
  } else {
    // 押すか降りるか：テンパイまでの枚数・打ってみた結果・最初に切る牌
    assert.equal(s.ask, 'push', `${id}：問題の種類`);
    assert.equal(Math.min(...has.map((t) => M.shanten(rest(t), 4))), s.far, `${id}：テンパイまでの枚数`);
    const other = s.answer === 'push' ? 'fold' : 'push', gap = s.odds[s.answer][2] - s.odds[other][2];
    assert.ok(gap >= 300 && s.no[other], `${id}：もう片方との差が${gap}点しかない`);
    for (const t of s.cut) assert.ok(s.answer === 'fold' ? safe(t) : M.shanten(rest(t), 4) === s.far, `${id}：最初に切る牌${t}`);
    // テンパイの問題は、解説に書いた待ちが本当か
    if (!s.far) for (const t of M.waits(M.sortTiles(rest(s.cut[0])), 4)) assert.ok(s.why.includes(M.tileName(t)), `${id}：待ちの${M.tileName(t)}が、解説にない`);
  }
});
// リーチから始まる練習：どの場面も、自分の番で、だれか1人だけがリーチしていて、自分はテンパイまであと2枚以上、100％安全な牌が1〜4枚あるか
P4.REACH_SCENES.forEach((_, i) => {
  const g = P4.reachGame(P4.reachScene(i), {}), id = `リーチから始まる場面${i + 1}`, who = [1, 2, 3].filter((p) => g.riichi[p]), hand = [...g.hands[0], g.drawn];
  assert.ok(g.phase === 'discard' && g.turn === 0 && !g.riichi[0] && who.length === 1, `${id}：始まり方`);
  assert.ok(M.shanten(hand, 4) >= 2, `${id}：手が近すぎる`);
  const count = {}; for (const t of [...g.hands.flat(), g.drawn, ...g.discards.flat().map((d) => d.tile), ...g.wall, ...g.dead, ...g.uraPool, g.doraInds[0]].map(M.norm)) count[t] = (count[t] || 0) + 1;
  assert.ok(M.ALL_TILES.every((t) => count[t] === 4), `${id}：牌の枚数`);
  const at = g.discards[who[0]].length - 1, first = (p) => (p - g.oya + 4) % 4;
  const safe = new Set(g.discards.flatMap((d, p) => d.filter((_, k) => p === who[0] || k * 4 + first(p) > at * 4 + first(who[0])).map((x) => M.norm(x.tile))));
  const n = hand.filter((t) => safe.has(M.norm(t))).length;
  assert.ok(n >= 1 && n <= 4, `${id}：100％安全な牌が${n}枚`);
  // そこから打ち進める：コーチの講評は「安全な牌を切れたか」だけか。「100%」と言うのは、本当に100％安全な牌のときだけか。ヒントは、安全な牌があればそれをすすめるか
  const all = () => g.discards.flatMap((d, p) => d.map((x, k) => ({ p, t: M.norm(x.tile), at: k * 4 + first(p) })));
  const sure = (t, list) => [1, 2, 3].filter((p) => g.riichi[p]).every((p) => { const r = g.discards[p].findIndex((d) => d.riichi) * 4 + first(p); return list.some((c) => c.t === t && (c.p === p || c.at > r)); });
  for (let k = 0, mine = 0; g.phase !== 'end' && mine < 6 && k < 60; k++) {
    if (g.phase === 'draw') { g.draw(); continue; }
    if (g.phase === 'call') { const ron = g.pending.find((c) => c.type === 'ron'); if (ron) { g.ron(ron.p, ron.tile); break; } g.passCalls(); continue; }
    if (g.turn !== 0) { const a = AI.cpuTurn(g, g.turn); if (a.action === 'tsumo') { g.tsumo(); break; } g.discard(a.tile, { riichi: a.riichi }); continue; }
    if (g.canTsumo(0)) break;
    const now = [...g.hands[0], g.drawn], list = all(), ok = now.filter((t) => sure(M.norm(t), list)), hint = AI.hintFold(g, 0), tile = now[(i * 7 + mine * 5) % now.length];
    assert.ok(ok.length ? ok.includes(hint.tile) && hint.why.includes('100%当たりません') : !hint.why.includes('100%当たりません'), `${id}：${mine + 1}巡目のヒント（${hint.what}${hint.why}）`);
    g.discard(tile); mine++;
    const rv = AI.reviewTurn(g, 0, M.sortTiles(now), tile, { fold: true });
    assert.ok(rv.lines.length && rv.lines.every((q) => ['safe', 'push'].includes(q.kind)), `${id}：降りる練習の講評（${rv.lines.map((q) => q.what).join('')}）`);
    assert.equal(rv.lines[0].what.includes('100%当たりません'), sure(M.norm(tile), list), `${id}：${mine}巡目に${tile}を切ったときの講評（${rv.lines[0].what}）`);
  }
});

// ── 麻雀「鳴いた人への守り方」 ──
// 役・現物・いま通った牌・見えている枚数・翻・形は、アプリの読み（NS_FUURO）を使わずに、ここで数え直す
const FR_JA = { me: 'あなた', shimo: '下家', toi: '対面', kami: '上家' }, FR_SUIT = { m: '萬子', p: '筒子', s: '索子' }, numOf = (t) => (t[0] === 'z' ? 0 : Number(t[1])), edge = (t) => t[0] === 'z' || numOf(t) === 1 || numOf(t) === 9;
function openTable(s) {
  const windOf = (k) => `z${((Number(s.seat[1]) - 1 + SEATS.indexOf(k)) % 4) + 1}`, vis = {}, hand = s.hand || [];
  for (const t of [...hand, s.ind, ...SEATS.flatMap((k) => [...s.riv[k], ...(s.fuuro[k] || []).flat()])]) vis[t] = (vis[t] || 0) + 1;
  /** 1人ぶん：役牌・見えている翻・1つの色だけか・ポンだけか */
  const one = (k) => {
    const melds = s.fuuro[k], river = s.riv[k], pons = melds.filter((m) => new Set(m).size === 1).map((m) => m[0]), colors = [...new Set(melds.flat().filter((t) => t[0] !== 'z').map((t) => t[0]))], w = windOf(k);
    const worth = (t) => ['z5', 'z6', 'z7'].filter((x) => x === t).length + (t === w ? 1 : 0) + (t === s.round ? 1 : 0), yakuhai = pons.filter((t) => t[0] === 'z' && worth(t));
    const simple = melds.flat().every((t) => !edge(t)), color = colors.length === 1 ? colors[0] : null, firstAt = color ? river.findIndex((t) => t[0] === color) : -1;
    const far = river.filter((t) => t[0] !== 'z' && t[0] !== color), iro = !!color && (firstAt < 0 || firstAt >= 7) && (melds.length === 3 ? far.length >= 4 : far.length >= 6 && far.filter((t) => numOf(t) >= 3 && numOf(t) <= 7).length >= 3), dora = melds.flat().filter((t) => t === s.dora).length;
    const base = yakuhai.reduce((a, t) => a + worth(t), 0), han = base + (iro ? 2 : base ? 0 : simple ? 1 : pons.length === 3 ? 2 : 0) + dora;
    return { melds, river, pons, yakuhai, simple, color, firstAt, iro, dora, han, left: 13 - 3 * melds.length };
  };
  const p = one(s.who), next = SEATS.slice(SEATS.indexOf(s.who) + 1).map((k) => s.riv[k].at(-1));   // その人が最後に切ったあとに、通った牌
  const sure = (t) => p.river.includes(t) || next.includes(t), rest = (t) => 4 - (vis[t] || 0);
  /** その牌で当たる形が、1つでも作れるか（役は考えない。反対側の当たり牌を自分で捨てていれば、その両面待ちはない） */
  const possible = (t) => {
    if (rest(t) > 0) return true;
    if (t[0] === 'z') return false;
    const n = numOf(t), ok = (...ds) => ds.every((d) => n + d >= 1 && n + d <= 9 && rest(t[0] + (n + d)) > 0), cut = (d) => n + d >= 1 && n + d <= 9 && p.river.includes(t[0] + (n + d));
    return ok(-1, 1) || (ok(1, 2) && !cut(3)) || (ok(-1, -2) && !cut(-3));
  };
  return { windOf, vis, one, p, sure, possible };
}
const YAKU_FR = { yakuhai: '役牌', tanyao: 'タンヤオ', honitsu: 'ホンイツ', toitoi: 'トイトイ' };
let fuuroProblems = 0, fuuroTexts = 0, fuuroShapes = 0;
for (const l of fuuro) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}ページ目`;
  if (s.type === 'quiz') { assert.ok(!/さっき|いま見つけた|前の(?:章|問題)|今度は|こんどは|もう1問/.test(JSON.stringify(s)), `${id}：1問だけ出すと、意味が通らない文`); assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：選択肢`); fuuroProblems++; }
  if (s.type !== 'fuuro') return;
  fuuroProblems++;
  sameSet(fuuroErrors(s), [], `${id}：自己診断`);
  const { windOf, vis, one, p, sure, possible } = openTable(s), has = kinds(s.hand || []), ans = [].concat(fuuroAnswer(s)), others = has.filter((t) => !ans.includes(t)), text = [s.prompt, s.hint, s.why, ...Object.values(s.no || {})].join('　').replace(/<[^>]+>/g, '');
  assert.ok(!/さっき|いま見つけた|前の(?:章|問題)|今度は|こんどは|もう1問/.test(text), `${id}：1問だけ出すと、意味が通らない文`);
  assert.ok(!/ポンばかり/.test(s.prompt) || !s.hand || s.aim === 'toitoi', `${id}：ポンばかりの人の印（aim）がない`);
  // 場面として正しいか：牌の枚数（鳴いた人の本当の手もふくめて）・ドラ・鳴いた組の形
  const total = { ...vis }; for (const t of s.truth?.hand || []) total[t] = (total[t] || 0) + 1;
  for (const t of Object.keys(total)) assert.ok(M.ALL_TILES.includes(t) && total[t] <= 4, `${id}：${t}が${total[t]}枚`);
  assert.equal(s.dora, MJ4.Game.nextOf(s.ind), `${id}：ドラ`);
  for (const m of Object.values(s.fuuro).flat()) assert.ok(m.length === 3 && (new Set(m).size === 1 || (m[0][0] !== 'z' && new Set(m.map((t) => t[0])).size === 1 && numOf(m[1]) === numOf(m[0]) + 1 && numOf(m[2]) === numOf(m[0]) + 2)), `${id}：鳴いた組${m.join('')}`);
  if (s.hand) assert.equal(s.hand.length, 14, `${id}：手の枚数`);
  // 本当の手：枚数と待ち（待ちの牌を自分で捨てていない・その待ちに役がある）
  if (s.by !== 'han') assert.equal(s.truth.hand.length, p.left, `${id}：本当の手の枚数`);
  if (s.truth?.wait.length) {
    const h = M.sortTiles(s.truth.hand), melds = p.melds.map((m) => ({ tiles: m, closed: false })), good = M.waits(h, 4 - p.melds.length).filter((t) => (total[t] || 0) - (vis[t] || 0) < 4 && M.judgeYaku(M.sortTiles([...h, t]), { menzen: false, seatWind: windOf(s.who), roundWind: s.round, winTile: t, melds }).length);
    sameSet(s.truth.wait, good, `${id}：本当の手の待ち`); assert.ok(!s.truth.wait.some((t) => p.river.includes(t)), `${id}：フリテン`);
  }
  // 文の中の、回数・親・風・場・ドラ・巡目・翻が、場面と合っているか
  for (const [, w, , n] of text.matchAll(/(下家|対面|上家)(（親）)?(?:が|は)、?(?:もう|まだ)?(\d)回/g)) { assert.equal(s.fuuro[Object.keys(FR_JA).find((k) => FR_JA[k] === w)]?.length, Number(n), `${id}：「${w}が${n}回」`); fuuroTexts++; }
  for (const [, w] of text.matchAll(/(下家|対面|上家)（親）/g)) { assert.equal(windOf(Object.keys(FR_JA).find((k) => FR_JA[k] === w)), 'z1', `${id}：${w}は親ではない`); fuuroTexts++; }
  for (const [, w, , j] of text.matchAll(/(下家|対面|上家)は(<strong>)?([東南西北])家/g)) { assert.equal(windOf(Object.keys(FR_JA).find((k) => FR_JA[k] === w)), `z${'東南西北'.indexOf(j) + 1}`, `${id}：「${w}は${j}家」`); fuuroTexts++; }
  for (const [, j] of text.matchAll(/([東南])場[でのは、]/g)) { assert.equal(s.round, `z${'東南'.indexOf(j) + 1}`, `${id}：${j}場`); fuuroTexts++; }
  for (const [, j] of text.matchAll(/ドラ(?:は|の)([東南西北白發中]|[1-9][萬筒索])/g)) { assert.equal(M.tileName(s.dora), j, `${id}：ドラは${j}`); fuuroTexts++; }
  for (const [, n] of text.matchAll(/(\d+)巡目/g)) { assert.equal(s.junme, Number(n), `${id}：${n}巡目`); fuuroTexts++; }
  for (const [, n] of text.matchAll(/(\d)種類あります/g)) { assert.equal(ans.length, Number(n), `${id}：${n}種類`); fuuroTexts++; }
  if (s.no) for (const k of Object.keys(s.no)) assert.ok(!ans.includes(k) && (!M.ALL_TILES.includes(k) || has.includes(k)), `${id}：はずれの説明${k}`);
  if (s.ask === 'yaku') {
    // 4つの役のうち、当てはまるのが1つだけか。本当の手も、その役の形か
    const yes = [p.yakuhai.length && 'yakuhai', p.simple && 'tanyao', p.iro && 'honitsu', p.pons.length === 3 && 'toitoi'].filter(Boolean);
    sameSet(yes, ans, `${id}：当てはまる役`); assert.ok(s.why.includes(YAKU_FR[ans[0]]), `${id}：解説に役の名前がない`);
    if (ans[0] === 'tanyao') assert.ok(s.truth.hand.every((t) => !edge(t)), `${id}：本当の手がタンヤオではない`);
    if (ans[0] === 'honitsu') assert.ok(s.truth.hand.every((t) => t[0] === 'z' || t[0] === p.color), `${id}：本当の手がホンイツではない`);
  } else if (s.ask === 'who') {
    // いちばん多く鳴いた人（by: 'han' なら、いちばん高い人）が、1人だけか
    const v = Object.keys(s.fuuro).map((k) => [k, s.by === 'han' ? one(k).han : one(k).melds.length]).sort((a, b) => b[1] - a[1]);
    assert.ok(v.length >= 2 && v[0][1] > v[1][1] && v[0][0] === ans[0], `${id}：${JSON.stringify(v)}`); assert.ok(s.why.includes(FR_JA[ans[0]]), `${id}：解説`);
  } else if (s.ask === 'count') {
    assert.equal(ans[0], s.of === 'left' ? `${p.left}枚` : s.of === 'han' ? `${p.han}翻` : `${p.firstAt + 1}枚目`, `${id}：数`); assert.ok(s.choices.includes(ans[0]) && s.why.includes(ans[0]), `${id}：選択肢と解説`);
  } else if (s.ask === 'push') {
    const h = (t) => { const x = [...s.hand]; x.splice(x.indexOf(t), 1); return M.shanten(M.sortTiles(x), 4); }, far = Math.min(...has.map(h)), other = ans[0] === 'push' ? 'fold' : 'push';
    assert.equal(far, s.far, `${id}：テンパイまでの枚数`); assert.ok(s.odds[ans[0]][2] - s.odds[other][2] >= 300 && s.no[other], `${id}：もう片方との差`);
    for (const t of s.cut || []) assert.ok(ans[0] === 'fold' ? sure(t) : h(t) === far, `${id}：最初に切る牌${t}`);
    if (ans[0] === 'fold') sameSet(s.cut, has.filter((t) => p.river.includes(t)), `${id}：現物`);
    // 「見えている分」の翻
    for (const [, n] of text.matchAll(/見えている分(?:だけで|は)、(?:[^。、]*?の)?(\d)翻/g)) { assert.equal(p.han, Number(n), `${id}：見えている分が${n}翻`); fuuroTexts++; }
  } else {
    // 手の中の牌をえらぶ問題：現物・いま通った牌・役で使わない牌・見えている枚数から、答えを求め直す
    const key = s.aim || (p.iro ? 'honitsu' : p.yakuhai.length ? 'yakuhai' : p.simple ? 'tanyao' : 'toitoi'), use = (t) => (key === 'tanyao' ? !edge(t) : key === 'honitsu' ? t[0] === 'z' || t[0] === p.color : true);
    if (key === 'honitsu') assert.ok(p.iro && s.truth.hand.every((t) => t[0] === 'z' || t[0] === p.color), `${id}：ホンイツではない`);
    if (key === 'tanyao') assert.ok(p.simple && s.truth.hand.every((t) => !edge(t)), `${id}：タンヤオではない`);
    if (key === 'toitoi') assert.ok(p.pons.length === 3 && new Set(s.truth.hand).size === 2, `${id}：ポンばかりではない`);
    if (s.ask === 'gen') sameSet(ans, has.filter(sure), `${id}：100％安全な牌`);
    if (s.ask === 'safe') sameSet(ans, has.filter((t) => sure(t) || !use(t)), `${id}：当たりにくい牌`);
    if (s.ask === 'bad') sameSet(ans, has.filter((t) => !sure(t) && use(t)), `${id}：当たりそうな牌`);
    if (s.ask === 'one') {
      const t = ans[0], c = t[0], n = numOf(t), river = (d) => p.river.includes(c + d), wall = (d) => vis[c + d] === 4;
      if (has.some(sure)) sameSet(ans, has.filter(sure), `${id}：100％安全な牌`);
      else if (key === 'tanyao') sameSet(ans, has.filter(edge), `${id}：1・9・字牌`);
      else if (key === 'toitoi') assert.ok(vis[t] >= 3 && others.every((x) => vis[x] < vis[t]), `${id}：いちばん多く見えている牌`);
      else assert.ok((c === 'z' && vis[t] >= 3 && others.every((x) => x[0] !== 'z' || vis[x] < 3)) || (!has.some((x) => x[0] === 'z') && ((n === 1 && (river(4) || wall(2) || wall(3))) || (n === 9 && (river(6) || wall(8) || wall(7))))), `${id}：いちばん安全なわけ`);
      for (const [, k] of s.why.matchAll(/<strong>(\d)枚<\/strong>見え/g)) { assert.equal(vis[t], Number(k), `${id}：${k}枚見えている`); fuuroTexts++; }
      // 「◯は、あなたの△枚しか見えていません」が本当か。スジだと言った牌が、本当にスジか
    }
    for (const [, name, k] of text.matchAll(/([東南西北白發中]|[1-9][萬筒索])は、あなたの(\d)枚しか見えていません/g)) { const x = M.ALL_TILES.find((q) => M.tileName(q) === name); assert.ok(vis[x] === Number(k) && s.hand.filter((q) => q === x).length === Number(k), `${id}：${name}は${k}枚`); fuuroTexts++; }
    for (const [, a, b] of text.matchAll(/([1-9][萬筒索])が切られているので、([1-9][萬筒索])は(?:両側が)?スジ/g)) { const x = [a, b].map((q) => M.ALL_TILES.find((y) => M.tileName(y) === q)); assert.ok(p.river.includes(x[0]) && x[0][0] === x[1][0] && Math.abs(numOf(x[0]) - numOf(x[1])) === 3 && has.includes(x[1]), `${id}：${b}は${a}のスジ`); fuuroTexts++; }
    for (const t of ans) assert.ok(s.why.includes(M.tileName(t)), `${id}：解説に、${M.tileName(t)}がない`);
    const { shapes } = fuuroScene(s);
    for (const t of has) {
      const sh = shapes(t); assert.equal(sh.length > 0, !sure(t) && use(t) && possible(t), `${id}：${t}で当たる形`);
      for (const { kind, have } of sh) {
        const need = {}; for (const x of have) need[x] = (need[x] || 0) + 1; assert.ok(Object.keys(need).every((x) => need[x] <= 4 - (vis[x] || 0) && use(x)), `${id}：${t}を待つ形の牌（${have.join('')}）`);
        const three = [...have, t].map(numOf).sort((a, b) => a - b), run = have.length === 2 && [...have, t].every((x) => x[0] === t[0] && x[0] !== 'z') && three[1] === three[0] + 1 && three[2] === three[1] + 1, other = run ? [three[0], three[2]].includes(numOf(t)) && (numOf(t) === three[0] ? numOf(t) + 3 : numOf(t) - 3) : 0;
        const is = !run ? (have.length === 2 && have.every((x) => x === t) ? 'シャンポン待ち' : have.length === 1 && have[0] === t ? '単騎待ち' : '？') : numOf(t) === three[1] ? 'カンチャン待ち' : other < 1 || other > 9 ? 'ペンチャン待ち' : '両面待ち';
        assert.equal(kind, is, `${id}：${t}を待つ形の名前`); if (is === '両面待ち') assert.ok(!p.river.includes(t[0] + other), `${id}：${t}の両面待ちは、フリテン`);
        fuuroShapes++;
      }
    }
    // 当たりやすさの数字：手の牌ぜんぶにあって、答えとそれ以外が、はっきり分かれているか。0％なのは、本当に当たらない牌だけか
    sameSet(Object.keys(s.pct), has, `${id}：当たりやすさの牌`);
    for (const t of has) assert.equal(s.pct[t] === 0, sure(t) || !possible(t), `${id}：${t}が${s.pct[t]}％`);
    const a = ans.map((t) => s.pct[t]), r = others.map((t) => s.pct[t]);
    if (s.ask === 'bad') assert.ok(Math.min(...a) >= 1 && Math.max(...r) <= 0.8, `${id}：当たりやすさ`);
    else if (s.ask !== 'gen') assert.ok(Math.max(...a) <= 0.8 && Math.min(...r) >= Math.max(1, 2 * Math.max(...a)), `${id}：当たりやすさ`);
  }
});
assert.equal(fuuro.length, 12); assert.equal(fuuroProblems, 58, '鳴いた人への守り方の問題数');
// 鳴いた人がいるところから始まる練習：どの場面も、自分の番で、1人だけが2回か3回鳴いていて、役のあるテンパイ。自分の手はまだ遠く、その人の現物が1〜4枚あるか
let fuuroTurns = 0;
P4.OPEN_SCENES.forEach((_, i) => {
  const g = P4.openGame(P4.openScene(i), {}), id = `鳴いた人から始まる場面${i + 1}`, who = [1, 2, 3].filter((p) => g.melds[p].length), w = who[0], hand = () => [...g.hands[0], ...(g.drawn ? [g.drawn] : [])];
  assert.ok(g.phase === 'discard' && g.turn === 0 && !g.riichi.some(Boolean) && who.length === 1 && !g.melds[0].length && [2, 3].includes(g.melds[w].length), `${id}：始まり方`);
  const waits = M.waits(M.sortTiles(g.hands[w]), g.setsNeeded(w)), river = g.discards[w].map((d) => M.norm(d.tile));
  assert.ok(waits.some((t) => g.yakuOf(w, t, false)) && !waits.some((t) => river.includes(t)), `${id}：役のあるテンパイではない`);
  assert.ok(M.shanten(M.sortTiles(hand()), 4) >= 2, `${id}：手が近すぎる`);
  const n = hand().filter((t) => river.includes(M.norm(t))).length; assert.ok(n >= 1 && n <= 4, `${id}：現物が${n}枚`);
  const count = {}; for (const t of [...g.hands.flat(), g.drawn, ...g.melds.flat().flatMap((m) => m.tiles), ...g.discards.flat().filter((d) => !d.called).map((d) => d.tile), ...g.wall, ...g.dead, ...g.uraPool, g.doraInds[0]].map(M.norm)) count[t] = (count[t] || 0) + 1;
  assert.ok(M.ALL_TILES.every((t) => count[t] === 4), `${id}：牌の枚数`);
  // 打ち進める：コーチとヒントが「100%」と言うのは、本当に当たらない牌（その人の現物・その人が切ったあとに通った牌・リーチのあとに通った牌）のときだけか
  const cuts = () => g.log.filter((e) => e.kind === 'discard').map((e) => ({ p: e.p, t: M.norm(e.tile) }));
  const safe = (t, list) => [1, 2, 3].filter((p) => g.riichi[p] || g.melds[p].length).every((p) => { const from = g.riichi[p] ? g.log.filter((e) => e.kind === 'discard').findIndex((e) => e.p === p && e.riichi) : list.map((c) => c.p).lastIndexOf(p); return list.some((c, k) => c.t === t && (c.p === p || k > from)); });
  for (let k = 0, mine = 0; g.phase !== 'end' && mine < 6 && k < 80; k++) {
    if (g.phase === 'draw') { g.draw(); continue; }
    if (g.phase === 'call') { const ron = g.pending.find((c) => c.type === 'ron'); if (ron) { g.ron(ron.p, ron.tile); break; } g.passCalls(); continue; }
    if (g.turn !== 0) { const a = AI.cpuTurn(g, g.turn); if (a.action === 'tsumo') { g.tsumo(); break; } g.discard(a.tile, { riichi: a.riichi }); continue; }
    if (g.canTsumo(0)) break;
    const now = hand(), list = cuts(), ok = now.filter((t) => safe(M.norm(t), list)), hint = AI.hintGuard(g, 0), tile = now[(i * 7 + mine * 5) % now.length];
    assert.ok(ok.length ? ok.map(M.norm).includes(M.norm(hint.tile)) && hint.why.includes('100%当たりません') : !hint.why.includes('100%当たりません'), `${id}：${mine + 1}巡目のヒント（${hint.what}${hint.why}）`);
    // 色分けの数字：0 なのは、100％安全な牌だけ
    for (const t of now) assert.equal(AI.guardDanger(g, 0, t).d === 0, ok.includes(t), `${id}：${mine + 1}巡目の${t}`);
    g.discard(tile); mine++; fuuroTurns++;
    const rv = AI.reviewTurn(g, 0, M.sortTiles(now), tile, { guard: true }), line = rv.lines[0];
    assert.ok(rv.lines.length === 1 && ['safe', 'push'].includes(line.kind) && !/undefined|null|NaN/.test(JSON.stringify(rv)), `${id}：講評（${JSON.stringify(rv.lines)}）`);
    assert.equal(line.what.includes('100%当たりません'), safe(M.norm(tile), list), `${id}：${mine}巡目に${tile}を切ったときの講評（${line.what}）`);
    if (line.link) assert.ok(fuuro.some((x) => line.link === `#/mahjong/${x.id}`), `${id}：すすめるレッスン${line.link}`);
    if (line.better) assert.ok(now.includes(line.better.tile) && AI.guardDanger(g, 0, line.better.tile).d < AI.guardDanger(g, 0, tile).d, `${id}：すすめる牌${line.better.tile}`);
  }
});
// 対局と牌譜の振り返りでも、鳴いた人の読みを文で言う（役の名前が、鳴いた組と合っているか）
{
  const say = (melds, river, seat = 'z2') => FU.say(FU.read({ melds: melds.map((m) => m.split(' ')), river: river.split(' '), seat, round: 'z1', dora: [] }), '上家');
  for (const [melds, river, word] of [[['z7 z7 z7', 'm2 m3 m4'], 'p1 s9 z1', '中を鳴いていて、もう役があります'], [['m3 m4 m5', 'p6 p6 p6'], 'z1 s9 p1', 'タンヤオに見えます'], [['s2 s3 s4', 's7 s8 s9'], 'm1 p5 m4 p7 m6 p2 z4', 'ホンイツに見えます'], [['m1 m1 m1', 'p7 p7 p7', 's3 s3 s3'], 'z1 s9 p1', 'ポンばかりを3回'], [['z4 z4 z4', 'm2 m3 m4'], 'p1 s9 m1', '手の中は7枚だけです']]) assert.ok(say(melds, river).includes(word), `${melds}：${say(melds, river)}`);
  assert.ok(!say(['z4 z4 z4', 'm2 m3 m4'], 'p1 s9 m1').includes('もう役'), '役牌ではない風');
  assert.ok(!say(['s2 s3 s4', 's7 s8 s9'], 'm1 s5 m4 p7 m6 p2 z4 p5').includes('ホンイツ'), 'その色を早く切っているのに、ホンイツ');
  assert.ok(!say(['s2 s3 s4', 's7 s8 s9'], 'm1 z1 m9 z4').includes('ホンイツ'), 'ほかの色のまん中の牌を切っていないのに、ホンイツ');
  assert.ok(!say(['m1 m1 m1', 'p7 p7 p7'], 'z1 s9 p1').includes('ポンばかりを3回'), 'ポン2回');
}

// ── 麻雀「迷いやすい判断」 ──
// 待ち・残りの枚数・フリテン・テンパイを守る切り方・テンパイ料は、教材の計算（NS_LESSON.mayoi〜）を使わずに、ここで数え直す。ロンできるか・何点かは、対局エンジンにも聞く
const myLess = (h, ...ts) => { const r = [...h]; for (const t of ts) { const i = r.indexOf(t); assert.ok(i >= 0, `${t}が手にない`); r.splice(i, 1); } return r; };
const myRun = (c, sets) => {
  if (!sets) return c.every((n) => !n);
  const i = c.findIndex((n) => n > 0), eat = (ks, n) => { for (const k of ks) c[k] -= n; const ok = myRun(c, sets - 1); for (const k of ks) c[k] += n; return ok; };
  return i >= 0 && ((c[i] >= 3 && eat([i], 3)) || (i < 27 && i % 9 <= 6 && c[i + 1] > 0 && c[i + 2] > 0 && eat([i, i + 1, i + 2], 1)));
};
const myWin = (h, sets) => { const c = M.ALL_TILES.map((t) => h.filter((x) => x === t).length); return c.some((n, i) => { if (n < 2) return false; c[i] -= 2; const ok = myRun(c, sets); c[i] += 2; return ok; }) || (sets === 4 && c.filter((n) => n === 2).length === 7); };
const myWaits = (h, sets) => M.ALL_TILES.filter((t) => h.filter((x) => x === t).length < 4 && myWin([...h, t], sets)), myCuts = (h, sets) => kinds(h).filter((t) => myWaits(myLess(h, t), sets).length);
/** 14枚（引いたところ）の手が、テンパイまであと何枚か（2枚より遠ければ 2） */
const myFar = (h, sets) => (myCuts(h, sets).length ? 0 : kinds(h).some((t) => { const r = myLess(h, t); return M.ALL_TILES.some((d) => d !== t && r.filter((x) => x === d).length < 4 && myCuts([...r, d], sets).length); }) ? 1 : 2);
const byJa = (name) => M.ALL_TILES.find((t) => M.tileName(t) === name), MY_T = '(?:[1-9][萬筒索]|[東南西北白發中])';
/** 対局エンジンの上に、問題の場面を作る（自分＝席0）。14枚なら、自分が牌を引いたところ */
function mayoiGame(s, rule = {}) {
  const g = new MJ4.Game({ aka: false, naki: false, kan: true, ...rule }); g.oya = (5 - Number(s.seat[1])) % 4; g.round = Number(s.round[1]) - 1; g.deal();
  const pai = (l) => l.map((tile) => ({ tile, riichi: false }));
  g.discards = SEATS.map((k) => pai(s.riv[k])); g.melds = SEATS.map((k) => (s.fuuro[k] || []).map((tiles) => ({ type: new Set(tiles).size > 1 ? 'chi' : tiles.length === 4 ? 'kan' : 'pon', tiles, from: 1 })));
  g.doraInds = [s.ind]; g.dora = s.ind; g.uraPool = []; g.log = []; g.riichi = [false, false, false, false]; g.ippatsu = [false, false, false, false]; g.tempFuriten = [false, false, false, false]; g.riichiFuriten = [false, false, false, false]; g.kuikae = null; g.lastDiscard = null;
  // 捨てた順番（下家→対面→上家→自分 の1巡ずつ）を、記録にのこす。リーチした人は、その牌から
  const n = Math.max(...SEATS.map((k) => s.riv[k].length)); for (let i = 0; i < n; i++) for (const p of [1, 2, 3, 0]) { const t = s.riv[SEATS[p]][i]; if (!t) continue; const r = s.reach?.[SEATS[p]] === i; if (r) { g.riichi[p] = true; g.riichiAt[p] = i; g.discards[p][i].riichi = true; g.log.push({ kind: 'riichi', p }); } g.log.push({ kind: 'discard', p, tile: t, riichi: r }); }
  const h = s.cut && s.ask !== 'two' ? myLess(s.hand, s.cut) : [...s.hand]; if (s.cut && s.ask !== 'two') g.discards[0].push({ tile: s.cut });
  g.drawn = h.length % 3 === 2 ? h.pop() : null; g.hands[0] = M.sortTiles(h); g.turn = 0; g.phase = 'discard'; g.wall.length = s.last != null ? s.last * 4 + 3 : Math.max(20, 69 - 4 * s.junme); if (s.riichi) g.riichi[0] = true; return g;
}
/** 席 p が牌 t を切る。自分がロンできるか */
const mayoiCut = (g, p, t) => { g.turn = p; g.phase = 'discard'; g.drawn = t; g.discard(t); const ok = g.pending.some((c) => c.p === 0 && c.type === 'ron'); return ok; };
let mayoiProblems = 0, mayoiTexts = 0, mayoiEngine = 0;
for (const l of mayoi) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}ページ目`, ban = /さっき|いま見つけた|前の(?:章|問題)|今度は|こんどは|もう1問/;
  if (s.type === 'quiz') { assert.ok(!ban.test(JSON.stringify(s)), `${id}：1問だけ出すと、意味が通らない文`); assert.ok(s.choices[s.answer] && s.choices.every((c, k) => (k === s.answer) !== !!c.why), `${id}：選択肢`); mayoiProblems++; }
  if (s.type !== 'mayoi') return;
  mayoiProblems++;
  sameSet(mayoiErrors(s), [], `${id}：自己診断`);
  const ans = [].concat(mayoiAnswer(s)), text = [s.prompt, s.hint, s.why, ...Object.values(s.no || {}), ...(s.opts || []).flat()].join('　').replace(/<[^>]+>/g, '');
  assert.ok(!ban.test(text) && s.prompt && s.hint && s.why, `${id}：1問だけ出すと、意味が通らない文`);
  if (s.ask === 'pay') {
    const n = SEATS.filter((k) => s.ten[k]).length, v = s.ten.me ? 3000 / n : -3000 / (4 - n); assert.equal(Number(ans[0].replace('−', '-').replace(/[+,点]/g, '')), v, `${id}：流局したときの点`); assert.ok(s.choices.includes(ans[0]) && s.why.replace(/<[^>]+>/g, '').includes(`${Math.abs(v).toLocaleString('en-US')}点`), `${id}：選択肢と解説`);
    const all = SEATS.map((k) => (s.ten[k] ? 3000 / n : -3000 / (4 - n))); assert.equal(all.reduce((a, b) => a + b, 0), 0, `${id}：4人の合計`); return;
  }
  // 場面として正しいか：牌の枚数・ドラ・手の枚数・鳴いた組の形
  const me = s.fuuro.me || [], sets = 4 - me.length, vis = {}, evs = (s.ev || []).filter((e) => e.who !== 'me').map((e) => e.t);
  for (const t of [...s.hand, s.ind, ...evs, ...SEATS.flatMap((k) => [...s.riv[k], ...(s.fuuro[k] || []).flat()])]) vis[t] = (vis[t] || 0) + 1;
  for (const t of Object.keys(vis)) assert.ok(M.ALL_TILES.includes(t) && vis[t] <= 4, `${id}：${t}が${vis[t]}枚`);
  assert.equal(s.dora, MJ4.Game.nextOf(s.ind), `${id}：ドラ`);
  for (const m of Object.values(s.fuuro).flat()) assert.ok(new Set(m).size === 1 || (m.length === 3 && m[0][0] !== 'z' && new Set(m.map((t) => t[0])).size === 1 && numOf(m[1]) === numOf(m[0]) + 1 && numOf(m[2]) === numOf(m[0]) + 2), `${id}：鳴いた組${m.join('')}`);
  const rest = s.cut ? myLess(s.hand, s.cut) : s.hand, waits = rest.length % 3 === 1 ? myWaits(rest, sets) : [], left = (l) => l.reduce((a, t) => a + 4 - (vis[t] || 0), 0), own = [...s.riv.me, ...(s.cut ? [s.cut] : [])], furi = waits.some((t) => own.includes(t)), names = (x) => [...x.matchAll(new RegExp(MY_T, 'g'))].map((m) => byJa(m[0]));
  const win = (h, melds, t) => M.judgeYaku(M.sortTiles([...h, t]), { menzen: !melds.length, seatWind: s.seat, roundWind: s.round, winTile: t, melds: melds.map((m) => ({ tiles: m, closed: false })) }).length > 0;
  // 文の中の、親・巡目・ドラ・待ち・残りの枚数が、場面と合っているか
  if (/あなたは親/.test(text)) { assert.equal(s.seat, 'z1', `${id}：親`); mayoiTexts++; }
  for (const [, n] of text.matchAll(/(\d+)巡目/g)) { assert.equal(s.junme, Number(n), `${id}：${n}巡目`); mayoiTexts++; }
  for (const [, j] of text.matchAll(new RegExp(`ドラの(${MY_T})`, 'g'))) { assert.equal(M.tileName(s.dora), j, `${id}：ドラは${j}`); mayoiTexts++; }
  const promptT = s.prompt.replace(/<[^>]+>/g, '');
  for (const [, x] of promptT.matchAll(new RegExp(`((?:${MY_T}(?:と|・))*${MY_T})(?:だけ)?を(?:両方)?待(?:つ|って|ちます)`, 'g'))) { const cut = !s.cut && promptT.match(new RegExp(`(${MY_T})(?:（ドラ）)?を(?:切れば|切ると|切って)`))?.[1], bare = !cut && s.mark && s.hand.filter((t) => t === s.mark).length === 4 ? s.hand.filter((t) => t !== s.mark) : null; sameSet(names(x), bare ? myWaits(bare, sets - 1) : myWaits(cut ? myLess(s.hand, byJa(cut)) : rest, sets), `${id}：「${x}を待つ」`); mayoiTexts++; }
  for (const [, x] of promptT.matchAll(new RegExp(`待ちは、?((?:${MY_T}(?:と|・))*${MY_T})`, 'g'))) { sameSet(names(x), waits, `${id}：「待ちは${x}」`); mayoiTexts++; }
  if (s.cut || s.wait) for (const [, n] of promptT.matchAll(/残り(\d)枚/g)) { assert.equal(left(waits), Number(n), `${id}：残り${n}枚`); mayoiTexts++; }
  // 「◯を捨てている」「◯家がリーチしている」が、捨て牌と印に合っているか
  for (const [, x] of text.matchAll(new RegExp(`(${MY_T})を捨てて(?:いる|います)`, 'g'))) { assert.ok(s.riv.me.includes(byJa(x)), `${id}：「${x}を捨てている」`); mayoiTexts++; }
  for (const [, k, oya] of promptT.matchAll(/(下家|対面|上家)(（親）)?がリーチしています/g)) { const w = SEATS.find((q) => FR_JA[q] === k); assert.ok(s.reach?.[w] != null && Object.keys(s.reach).length === 1, `${id}：${k}がリーチしている`); if (oya) assert.equal((Number(s.seat[1]) - 1 + SEATS.indexOf(w)) % 4, 0, `${id}：${k}が親`); mayoiTexts++; }
  // 選ぶことばの「◯を切る」「◯と△を待つ」
  for (const [k, label, sub = ''] of s.opts || []) {
    const cut = label.match(new RegExp(`^(${MY_T})を切る$`)), wait = sub.match(new RegExp(`((?:${MY_T}(?:と|・))*${MY_T})を待つ`)), then = sub.match(new RegExp(`^(${MY_T})を切って`));
    if (cut && wait) { sameSet(names(wait[1]), myWaits(myLess(s.hand, byJa(cut[1])), sets), `${id}：${label}（${sub}）`); mayoiTexts++; }
    if (k === 'call') { // 鳴いたあと、言ったとおりに切れば、その待ちのテンパイ。役はない。鳴かなければ、テンパイではない
      const t = s.ev.at(-1).t, use = label === 'ポンする' ? [t, t] : label.match(/^(\d)(\d)([萬筒索])でチーする$/).slice(1, 3).map((d) => t[0] + d), after = myLess(s.hand, ...use, byJa(then[1])), melds = [...me, M.sortTiles([t, ...use])], w = myWaits(after, sets - 1);
      assert.ok(use.every((x) => x === t) || (s.ev.at(-1).who === 'kami' && new Set([t, ...use].map(numOf)).size === 3 && Math.max(...[t, ...use].map(numOf)) - Math.min(...[t, ...use].map(numOf)) === 2), `${id}：鳴き方`);
      sameSet(names(wait[1]), w, `${id}：鳴いたあとの待ち`); assert.ok(!w.some((x) => win(after, melds, x)) && !myWaits(s.hand, sets).length, `${id}：役がないこと`); assert.equal(ans[0], s.last != null && s.last <= 1 ? 'call' : 'no', `${id}：鳴くのは、流局が近いときだけ`); mayoiTexts++;
      const g = mayoiGame({ ...s, riv: { ...s.riv } }, { naki: true }); g.turn = SEATS.indexOf(s.ev.at(-1).who); g.phase = 'discard'; g.drawn = t; g.discard(t); const c = g.pending.find((x) => x.p === 0 && (label === 'ポンする' ? x.type === 'pon' : x.type === 'chi' && x.pat.every((q) => use.includes(q))));
      assert.ok(c, `${id}：エンジンでも鳴ける`); assert.equal(AI.lateCall(g, 0, c), ans[0] === 'call', `${id}：コーチも同じ判断`); mayoiEngine++;
    }
  }
  if (s.no) for (const k of Object.keys(s.no)) assert.ok(!ans.includes(k) && (!M.ALL_TILES.includes(k) || s.ask === 'which' || s.hand.includes(k)), `${id}：はずれの説明${k}`);
  // ── 聞き方ごとに
  if (s.ask === 'ron') {
    const g = mayoiGame(s); let ok = false; for (const e of s.ev) { ok = mayoiCut(g, SEATS.indexOf(e.who), e.t); g.passCalls(); } assert.equal(ans[0], ok ? 'yes' : 'no', `${id}：エンジンに聞いた、ロンできるか`); mayoiEngine++;
  } else if (s.ask === 'which') {
    sameSet(ans, waits.filter((t) => mayoiCut(mayoiGame(s), 3, t)), `${id}：エンジンに聞いた、ロンできる牌`); assert.ok(waits.length >= 2 && (furi ? !ans.length : ans.length), `${id}：待ち`); mayoiEngine++;
  } else if (s.ask === 'furi') {
    assert.equal(ans[0], furi ? 'yes' : 'no', `${id}：フリテン`); assert.equal(mayoiGame(s).isFuriten(0), furi, `${id}：エンジンに聞いた、フリテン`); mayoiEngine++;
  } else if (s.ask === 'point') {
    const pt = (riichi) => { const g = mayoiGame({ ...s, riichi }); assert.ok(mayoiCut(g, 3, s.win), `${id}：ロンできない`); g.riichiSticks = 0; const r = g.ron(0); return [r.gain - (r.pot || 0), r.han, r.fu]; }, a = pt(true), b = pt(false), table = s.seat === 'z1' ? [0, 1500, 2900, 5800, 11600, 12000, 18000] : [0, 1000, 2000, 3900, 7700, 8000, 12000];
    assert.equal(a[0], table[a[1]], `${id}：30符${a[1]}翻の表`); assert.equal(a[1], b[1] + 1, `${id}：リーチの1翻`); assert.equal(Number(ans[0].replace(/[,点]/g, '')), a[0], `${id}：リーチの点`); assert.ok(promptT.includes(`${b[0].toLocaleString('en-US')}点`), `${id}：だまって${b[0]}点`); assert.equal(new Set(s.choices).size, 4); mayoiEngine++; mayoiTexts++;
  } else if (s.ask === 'keep') {
    const all = myCuts(s.hand, sets), r = Object.keys(s.reach || {}); if (!s.answer) sameSet(ans, all, `${id}：テンパイを守る切り方`); else {
      // 答えは、テンパイを守れて100％安全な牌。守れるほかの牌は、そうではない
      const safe = (t) => r.every((k) => s.riv[k].includes(t) || (s.proof && Object.entries(s.proof).some(([q, x]) => x === t && s.riv[q].lastIndexOf(t) >= s.reach[k]))); assert.ok(r.length === 1 && ans.length === 1 && all.includes(ans[0]) && safe(ans[0]) && all.length >= 2 && all.every((t) => t === ans[0] || !s.riv[r[0]].includes(t)), `${id}：安全なほう`);
    }
    if (/（1つだけです）/.test(s.prompt)) assert.equal(ans.length, 1, `${id}：1つだけ`); assert.ok(kinds(s.hand).length > ans.length && s.last === 0, `${id}：最後の1枚`);
    const g = mayoiGame(s); g.wall.length = 3; const look = AI.lateLook(g, 0); assert.ok(ans.includes(look?.tile), `${id}：コーチも同じ牌（${look?.what}）`); mayoiEngine++;
  } else if (s.ask === 'two') {
    const o = s.odds || {}, ks = s.opts.map(([k]) => k), other = ks.filter((k) => k !== ans[0]); assert.ok(other.length === 1 && o[ans[0]]?.[2] - o[other[0]]?.[2] >= 250 && s.no[other[0]], `${id}：もう片方との差（${JSON.stringify(o)}）`); assert.ok(Object.values(o).every(([w, d]) => w >= 0 && d >= 0 && w + d <= 100), `${id}：割合`);
    const g = mayoiGame(s), four = s.mark && s.hand.filter((t) => t === s.mark).length === 4;
    if (s.cut) {
      assert.ok(waits.length && !me.length, `${id}：テンパイ`); const yaku = waits.filter((t) => win(rest, [], t)), pts = waits.map((t) => { const g2 = mayoiGame({ ...s, ask: 'ron', riv: { ...s.riv, me: [] } }); return mayoiCut(g2, 3, t) ? (g2.ron(0), g2.result.gain) : 0; }), top = Math.max(...pts);
      // 良い待ち（残り5枚より多い）に変わる牌の枚数
      const better = M.ALL_TILES.reduce((a, d) => { const n = 4 - (vis[d] || 0); if (n <= 0) return a; const h = [...rest, d]; return a + (kinds(h).some((t) => t !== d && myWaits(myLess(h, t), sets).reduce((b, w) => b + Math.max(0, 4 - (vis[w] || 0) - (w === d ? 1 : 0)), 0) >= 5) ? n : 0); }, 0);
      if (ans[0] === 'reach') assert.ok(!yaku.length || top < 3900 || (furi && left(waits) >= 5), `${id}：リーチするわけ`); else assert.ok(top >= 7700 && left(waits) <= 3 && better >= 12, `${id}：だまって待つわけ（${top}点・残り${left(waits)}枚・変わる牌${better}枚）`);
      if (/役はありません/.test(promptT)) { assert.ok(!yaku.length, `${id}：役なし`); mayoiTexts++; } if (/フリテン/.test(promptT)) { assert.ok(furi, `${id}：フリテン`); mayoiTexts++; } else assert.ok(!furi, `${id}：フリテンと書いていない`);
      for (const [, n] of promptT.matchAll(/([\d,]+)点の手/g)) { assert.ok(pts.includes(Number(n.replace(',', ''))), `${id}：${n}点の手（${pts}）`); mayoiTexts++; }
      // コーチの講評も、教材の答えと同じ向きか
      for (const riichi of [true, false]) { const g3 = mayoiGame(s), before = M.sortTiles(g3.fullHand(0)); g3.discard(s.cut, { riichi }); const rv = AI.reviewTen(g3, 0, before, s.cut, riichi); if ((ans[0] === 'reach') === riichi) assert.equal(rv.level, 'ok', `${id}：コーチの講評（${rv.lines[0].what}）`); else if (ans[0] === 'reach') assert.equal(rv.level, 'miss', `${id}：コーチの講評（${rv.lines[0].what}）`); mayoiEngine++; }
    } else if (four) {
      const now = myFar(s.hand, sets), bare = s.hand.filter((t) => t !== s.mark), after = myWaits(bare, sets - 1).length ? 0 : M.ALL_TILES.some((d) => bare.filter((x) => x === d).length < 4 && myCuts([...bare, d], sets - 1).length) ? 1 : 2;
      assert.equal(ans[0], after > now ? 'no' : 'kan', `${id}：カンをしたあと（${now}→${after}）`); if (/テンパイではありません/.test(promptT)) assert.ok(now > 0, `${id}：テンパイではない`); if (/あと1枚でテンパイ/.test(promptT)) assert.equal(now, 1, `${id}：あと1枚`);
      const k = g.kanOptions(0).find((x) => x.tile === s.mark); assert.ok(k && k.type === 'ankan', `${id}：エンジンでもカンできる`); assert.equal(AI.kanLook(g, 0, k).good, ans[0] === 'kan' ? 'yes' : 'no', `${id}：コーチも同じ判断`); mayoiEngine++;
    } else if (s.mark && s.opts.some(([k]) => k === 'kan')) {
      // 人の牌でカン：鳴いていない手ならしない。もう鳴いていて、役のあるテンパイならする
      assert.equal(s.hand.filter((t) => t === s.mark).length, 3); assert.equal(s.ev.at(-1).t, s.mark); const bare = s.hand.filter((t) => t !== s.mark), w = myWaits(bare, sets - 1), melds = [...me, [s.mark, s.mark, s.mark, s.mark]];
      assert.equal(ans[0], me.length && w.length && w.every((t) => win(bare, melds, t)) ? 'kan' : 'no', `${id}：人の牌でカン`); assert.equal(AI.minkanLook(g, 0, s.mark).good, ans[0] === 'kan' ? 'yes' : 'no', `${id}：コーチも同じ判断`); mayoiEngine++;
    } else if (ks.includes('keep') || ks.includes('safe')) {
      // 最後の1枚：テンパイを守る牌と、100％安全な牌。どちらも取れない手なら、安全な牌
      const lab = Object.fromEntries(s.opts.map(([k, t]) => [k, byJa(t.match(new RegExp(`^(${MY_T})を切る$`))[1])])), all = myCuts(s.hand, sets), r = Object.keys(s.reach)[0], ok = (t) => s.riv[r].includes(t) || SEATS.some((k) => k !== r && s.riv[k].lastIndexOf(t) >= s.reach[r]), sure = lab.fold || lab.safe;
      assert.ok(ok(sure) && !s.riv[r].includes(lab.keep || lab.shape), `${id}：安全な牌`); if (lab.keep) assert.ok(all.includes(lab.keep) && !all.includes(lab.fold) && !all.some((t) => s.riv[r].includes(t)), `${id}：テンパイを守る牌`); else assert.ok(!all.length, `${id}：何を切っても、テンパイしない`); assert.equal(ans[0], lab.keep ? 'keep' : 'safe');
      if (lab.keep) { const look = AI.lateLook(g, 0); assert.equal(look?.tile, lab.keep, `${id}：コーチも同じ牌`); mayoiEngine++; }
    } else if (!ks.includes('call')) {
      // 2つの切り方：片方だけがフリテン
      const [a, b] = s.opts.map(([, t]) => byJa(t.match(new RegExp(`^(${MY_T})を切る$`))[1])).map((t) => ({ t, w: myWaits(myLess(s.hand, t), sets) })), f = (x) => x.w.some((t) => [...s.riv.me, x.t].includes(t)); assert.ok(!f(a) && f(b) && ans[0] === s.opts[0][0], `${id}：フリテンでないほう`); for (const x of [a, b]) assert.equal(left(x.w), Number(promptT.match(/どちらも(\d)枚/)[1]), `${id}：残りの枚数`); mayoiTexts++;
    }
  }
});
assert.equal(mayoi.length, 14); assert.equal(mayoiProblems, 69, '迷いやすい判断の問題数');
// 切る牌そのものが待ちになる形（33456萬から3萬を切ると、3萬・6萬待ち）：フリテンで、残りは切った1枚をのぞいて5枚
{ const g = mayoiGame({ seat: 'z2', round: 'z1', junme: 5, ind: 'z1', hand: ['m3', 'm3', 'm4', 'm5', 'm6', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 's7', 's8', 's9'], riv: { me: [], shimo: [], toi: [], kami: [] }, fuuro: {} }), c = AI.tenpaiCuts(g, 0).find((x) => x.tile === 'm3'); assert.ok(c.furiten && c.left === 5 && c.waits.join() === 'm3,m6', `切った牌が待ちになる形（${JSON.stringify(c)}）`); }
// 途中から打つ練習（テンパイの場面・流局の前）：記録どおりに再生できて、自分の番か。牌の枚数・手の形。コーチの言うとおりに、最後まで打てるか
const midPlay = { ten: { win: 0, draw: 0, keep: 0, kan: 0 }, late: { win: 0, draw: 0, keep: 0, call: 0 } };
for (const [kind, list, after] of [['ten', P4.TEN_SCENES, { naki: false, kan: true }], ['late', P4.LATE_SCENES, { naki: true, kan: false }]]) {
  let kanYes = 0, kanNo = 0, furiten = 0, reach = 0, need = 0;
  list.forEach((str, i) => {
    const id = `${kind === 'ten' ? 'テンパイ' : '流局の前'}の場面${i + 1}`, start = () => P4.openGame(P4.openScene(i, list), {}, undefined, after), g = start(), sc = P4.openScene(i, list), hand = g.fullHand(0), sets = g.setsNeeded(0), cuts = myCuts(hand, sets);
    assert.ok(g.phase === 'discard' && g.turn === 0 && hand.length % 3 === 2 && !g.riichi[0], `${id}：始まり方`); assert.equal(g.discards.flat().length, sc.events.filter((e) => e.cut).length, `${id}：記録どおりに切れていない`); assert.equal(g.melds.flat().length, sc.events.filter((e) => e.two).length, `${id}：記録どおりに鳴けていない`);
    const count = {}; for (const t of [...g.hands.flat(), g.drawn, ...g.melds.flat().flatMap((m) => m.tiles), ...g.discards.flat().filter((d) => !d.called).map((d) => d.tile), ...g.wall, ...g.dead, ...g.uraPool, g.doraInds[0]].map(M.norm)) count[t] = (count[t] || 0) + 1; assert.ok(M.ALL_TILES.every((t) => count[t] === 4), `${id}：牌の枚数`);
    for (let p = 1; p < 4; p++) assert.ok(M.sortTiles(g.hands[p]).length % 3 === 1 && (!g.riichi[p] || myWaits(M.sortTiles(g.hands[p]), g.setsNeeded(p)).length), `${id}：リーチした人のテンパイ`);
    for (const c of AI.tenpaiCuts(g, 0)) { const w = myWaits(myLess(hand, c.tile), sets), vis = {}; for (const t of [...hand, ...g.doraInds, ...g.discards.flat().filter((d) => !d.called).map((d) => d.tile), ...g.melds.flat().flatMap((m) => m.tiles)]) vis[t] = (vis[t] || 0) + 1; sameSet(c.waits, w, `${id}：${c.tile}切りの待ち`); assert.equal(c.left, w.reduce((a, t) => a + 4 - (vis[t] || 0), 0), `${id}：残りの枚数`); assert.equal(c.furiten, w.some((t) => t === c.tile || g.discards[0].some((d) => d.tile === t)), `${id}：フリテン`); }
    if (kind === 'ten') {
      assert.ok(cuts.length && !g.riichi.some(Boolean) && !g.melds[0].length && g.wall.length >= 24, `${id}：テンパイの場面`); sameSet(AI.tenpaiCuts(g, 0).map((c) => c.tile), cuts, `${id}：テンパイの切り方`);
      const top = AI.tenpaiCuts(g, 0)[0]; if (top.furiten) furiten++;
      const say = (t, riichi) => { const q = start(), b = M.sortTiles(q.fullHand(0)); q.discard(t, { riichi }); return AI.reviewTen(q, 0, b, t, riichi); }, r1 = say(top.tile, true), off = hand.find((t) => !cuts.includes(t)), r2 = off && say(off, false), r3 = say(top.tile, false);
      assert.equal(r1.level, 'ok', `${id}：良いリーチの講評`); if (r2) { assert.equal(r2.level, 'miss', `${id}：テンパイをくずした講評`); assert.ok(cuts.includes(r2.lines[0].better.tile), `${id}：すすめる牌`); } assert.equal(r3.level, !top.furiten && top.yaku && top.dama >= 3900 ? 'ok' : 'miss', `${id}：だまって待った講評（${r3.lines[0].what}）`);
      for (const r of [r1, r2, r3]) if (r) assert.ok(!/undefined|null|NaN/.test(JSON.stringify(r)) && r.lines.every((q) => !q.link || mayoi.some((x) => q.link === `#/mahjong/${x.id}`)), `${id}：講評の文`);
      for (const k of g.kanOptions(0)) { const v = AI.kanLook(g, 0, k).good; if (v === 'yes') kanYes++; if (v === 'no') kanNo++; const bare = hand.filter((t) => t !== k.tile); assert.equal(v, myWaits(bare, sets - 1).length ? 'yes' : 'no', `${id}：カンの助言`); }
    } else {
      assert.ok(AI.drawsLeft(g) === 1 && (cuts.length || myFar(hand, sets) === 1), `${id}：流局の前の場面`); if (g.riichi.some(Boolean)) reach++; if (!cuts.length) need++;
      const look = AI.lateLook(g, 0); assert.equal(!!look, !!cuts.length, `${id}：テンパイを守る助言`); if (look) { assert.ok(cuts.includes(look.tile), `${id}：守れる牌`); const off = hand.find((t) => !cuts.includes(t)), q = start(), b = M.sortTiles(q.fullHand(0)); q.discard(off); assert.equal(AI.reviewLate(q, 0, b, off).level, 'miss', `${id}：くずした講評`); const q2 = start(); q2.discard(look.tile); assert.equal(AI.reviewLate(q2, 0, b, look.tile).level, 'ok', `${id}：守った講評`); }
    }
    // コーチとヒントの言うとおりに、最後まで打つ
    const tally = midPlay[kind];
    for (let k = 0; g.phase !== 'end' && k < 300; k++) {
      if (g.phase === 'draw') { g.draw(); continue; }
      if (g.phase === 'call') { const ron = g.pending.find((c) => c.type === 'ron'); if (ron) { g.ron(ron.p, ron.tile); break; } const mine = g.pending.find((c) => c.p === 0 && AI.lateCall(g, 0, c)); if (mine) { const before = [...g.hands[0]]; assert.ok(!myWaits(M.sortTiles(before), g.setsNeeded(0)).length, `${id}：テンパイしているのに、鳴きをすすめた`); g.call(0, mine.type, mine.tile, mine.pat); tally.call++; assert.ok(myCuts(g.fullHand(0), g.setsNeeded(0)).some((t) => g.canDiscard(0, t)), `${id}：鳴いてもテンパイしない`); continue; } g.passCalls(); continue; }
      const p = g.turn; if (g.canTsumo(p)) { g.tsumo(p); break; } if (g.riichi[p]) { g.discard(g.drawn); continue; }
      if (p) { const a = AI.cpuTurn(g, p); if (a.action === 'kan') g.selfKan(p, a.type, a.tile); else g.discard(a.tile, { riichi: a.riichi }); continue; }
      const h = AI.hintDiscard(g, 0), opt = g.riichiOptions(0); assert.ok(h.what && h.why && !/undefined|null|NaN/.test(JSON.stringify(h)), `${id}：ヒントの文`);
      const kan = h.short?.endsWith('をカン') && g.kanOptions(0).find((x) => x.tile === M.norm(h.tile)); if (kan) { g.selfKan(0, kan.type, kan.tile); tally.kan++; continue; }
      const n = g.discards[0].length; g.discard(h.tile, { riichi: opt.includes(h.tile) }); assert.equal(g.discards[0].length, n + 1, `${id}：ヒントの牌が切れない`);
    }
    assert.equal(g.phase, 'end', `${id}：終わらない`); if (g.result.kind === 'win') tally.win += g.result.winner === 0; else if (!g.result.abort) { tally.draw++; tally.keep += myWaits(M.sortTiles(g.hands[0]), g.setsNeeded(0)).length > 0; assert.equal(!!g.result.tenpai[0], myWaits(M.sortTiles(g.hands[0]), g.setsNeeded(0)).length > 0, `${id}：流局のテンパイ`); }
  });
  if (kind === 'ten') assert.ok(list.length === 14 && kanYes >= 2 && kanNo >= 1 && furiten >= 1, `テンパイの場面の種類（カン ${kanYes}・${kanNo}、フリテン${furiten}）`); else assert.ok(list.length === 12 && reach >= 6 && need >= 4 && reach < 12, `流局の前の場面の種類（リーチ${reach}、まだテンパイしていない${need}）`);
}
assert.ok(midPlay.ten.win + midPlay.ten.draw >= 5 && midPlay.late.draw >= 4 && midPlay.late.keep >= midPlay.late.draw * 0.6, `練習を打った結果${JSON.stringify(midPlay)}`);

// ── 麻雀「役を覚える」 ──
// アプリの計算（evaluateHand・yakuPlan）を使わずに、ここに書いた数え方でも、役・翻・あと何枚かを出して、答えと説明にくらべる
const NUM = ['m', 'p', 's'], isNum = (t) => t[0] !== 'z', up = (t, d) => t[0] + (Number(t[1]) + d), kindsOf = (h) => [...new Set(h)], takeAway = (h, xs) => { const r = [...h]; for (const x of xs) { const i = r.indexOf(x); if (i < 0) return null; r.splice(i, 1); } return r; };
/** 3枚の組 n 個に分ける、すべての分け方 */
const splitSets = (h) => {
  if (!h.length) return [[]];
  const t = [...h].sort()[0], out = [];
  for (const g of [[t, t, t], ...(isNum(t) ? [[t, up(t, 1), up(t, 2)]] : [])]) { const r = takeAway(h, g); if (r) for (const s of splitSets(r)) out.push([g, ...s]); }
  return out;
};
/** 3枚の組と頭に分ける、すべての分け方 */
const splitHand = (h) => kindsOf(h).flatMap((t) => { const r = takeAway(h, [t, t]); return r ? splitSets(r).map((sets) => ({ sets, pair: t })) : []; });
const sevenPairs = (h) => h.length === 14 && kindsOf(h).length === 7 && kindsOf(h).every((t) => h.filter((x) => x === t).length === 2);
const HAN = { riichi: [1], tsumo: [1], tanyao: [1, 1], pinfu: [1], iipeiko: [1], ryanpeikou: [3], sanshoku: [2, 1], ittsu: [2, 1], toitoi: [2, 2], honitsu: [3, 2], chinitsu: [6, 5], chiitoi: [2], sanankou: [2, 2], sanshokudoukou: [2, 2], chanta: [2, 1], junchan: [3, 2], honroutou: [2, 2], shousangen: [2, 2] };
/** あがった手の役を、分け方・あがり牌の置き方ごとに数えて、翻のいちばん多いものを返す：{ han, lists }（lists＝その翻になる役の一覧。役牌は [牌, 理由] で数える） */
function countYaku({ hand, win, melds = [], seat = 'z2', round = 'z1', riichi, tsumo }) {
  const open = melds.length > 0, all = [...hand, win, ...melds.flat()], best = { han: 0, lists: [] };
  const add = (names, extra = 0, tags = []) => {
    const han = names.reduce((a, k) => a + (HAN[k][open ? 1 : 0] || 0), 0) + extra, list = [...names.filter((k) => HAN[k][open ? 1 : 0]), ...tags].sort().join(' ');
    if (han > best.han) { best.han = han; best.lists = [list]; } else if (han === best.han && !best.lists.includes(list)) best.lists.push(list);
  };
  const always = [...(riichi && !open ? ['riichi'] : []), ...(tsumo && !open ? ['tsumo'] : [])], simple = all.every((t) => isNum(t) && !'19'.includes(t[1])), suits = kindsOf(all.filter(isNum).map((t) => t[0])), honor = all.some((t) => !isNum(t));
  if (simple) always.push('tanyao');
  if (suits.length === 1) always.push(honor ? 'honitsu' : 'chinitsu');
  if (all.every((t) => !isNum(t) || '19'.includes(t[1]))) always.push('honroutou');
  const edge = (g) => g.some((t) => !isNum(t) || '19'.includes(t[1])), wind = (t) => (t === seat ? 1 : 0) + (t === round ? 1 : 0), dragon = (t) => ['z5', 'z6', 'z7'].includes(t);
  if (!open && sevenPairs([...hand, win])) add([...always, 'chiitoi']);
  for (const { sets, pair } of splitHand([...hand, win])) {
    const every = [...sets, ...melds.map((m) => [...m].sort())], runs = every.filter((g) => g[0] !== g[1]), trips = every.filter((g) => g[0] === g[1]), names = [...always];
    const seq = runs.map((g) => g[0]), dup = kindsOf(seq).reduce((a, t) => a + Math.floor(seq.filter((x) => x === t).length / 2), 0);
    if (dup === 1) names.push('iipeiko'); if (dup === 2) names.push('ryanpeikou');
    if (seq.some((t) => NUM.every((c) => seq.includes(c + t[1])))) names.push('sanshoku');
    if (NUM.some((c) => [1, 4, 7].every((n) => seq.includes(c + n)))) names.push('ittsu');
    if (trips.length === 4) names.push('toitoi');
    if (trips.some(([t]) => isNum(t) && NUM.every((c) => trips.some((g) => g[0] === c + t[1])))) names.push('sanshokudoukou');
    if (runs.length && every.every(edge) && edge([pair])) names.push(honor ? 'chanta' : 'junchan');
    if (dragon(pair) && trips.filter((g) => dragon(g[0])).length === 2) names.push('shousangen');
    const tags = trips.flatMap(([t]) => [...(dragon(t) ? [`${t}:dragon`] : []), ...(t === round ? [`${t}:round`] : []), ...(t === seat ? [`${t}:seat`] : [])]);
    // あがり牌が入る組ごとに：ピンフ（両面待ち）と三暗刻が変わる
    const spots = [...sets.flatMap((g, i) => (g.includes(win) ? [i] : [])), ...(pair === win ? [-1] : [])];
    for (const at of spots) {
      const g = sets[at], two = g && g[0] !== g[1] && ((g[0] === win && g[2][1] !== '9') || (g[2] === win && g[0][1] !== '1'));
      const pin = !open && runs.length === 4 && two && !dragon(pair) && !wind(pair), dark = sets.filter((q, i) => q[0] === q[1] && (tsumo || i !== at)).length;
      add([...names, ...(pin ? ['pinfu'] : []), ...(dark === 3 ? ['sanankou'] : [])], tags.length, tags);
    }
  }
  return best;
}
/** アプリの役の一覧を、上と同じ書き方にする */
const appYaku = (s, win) => { const ev = ykTool.ykEval(s, win), open = (s.melds || []).length > 0, cx = { seat: s.seat || 'z2', round: s.round || 'z1' };
  const tags = ev.list.includes('yakuhai') ? [...ev.parts.sets, ...(s.melds || [])].filter((g) => g[0] === g[1] && g.length > 2 && !isNum(g[0])).flatMap(([t]) => [...(['z5', 'z6', 'z7'].includes(t) ? [`${t}:dragon`] : []), ...(t === cx.round ? [`${t}:round`] : []), ...(t === cx.seat ? [`${t}:seat`] : [])]) : [];
  return { han: ev.han, yakuman: ev.yakuman, list: [...ev.list.filter((k) => k !== 'yakuhai'), ...tags].sort().join(' '), open }; };

// あと何枚か：1色ぶんの「組 m 個と頭 p 個」の並び方（牌の枚数）を全部作っておき、手とくらべて足りない枚数を数える
const LOOK = { any: [true, true], run: [true, false], trip: [false, true] }, looks = {};
for (const [k, [run, trip]] of Object.entries(LOOK)) for (const len of [9, 7]) {
  const kinds = [...(run && len === 9 ? Array.from({ length: 7 }, (_, i) => [i, i + 1, i + 2]) : []), ...(trip ? Array.from({ length: len }, (_, i) => [i, i, i]) : [])];
  let level = new Map([['0'.repeat(len), 0]]);
  looks[k + len] = [];
  const plus = (v, g) => { const a = [...v].map(Number); for (const i of g) a[i]++; return a.some((n) => n > 4) ? null : a.join(''); };
  for (let m = 0; m <= 4; m++) {
    const pairs = new Set(); for (const v of level.keys()) for (let i = 0; i < len; i++) { const w = plus(v, [i, i]); if (w) pairs.add(w + i); }
    looks[k + len].push([[...level.keys()].map((v) => ({ v: [...v].map(Number), pair: -1 })), [...pairs].map((w) => ({ v: [...w.slice(0, len)].map(Number), pair: Number(w[len]) }))]);
    const next = new Map(); for (const v of level.keys()) for (const g of kinds) { const w = plus(v, g); if (w) next.set(w, 0); }
    level = next;
  }
}
/** その役であがるまで、あと何枚か。must＝かならず要る組、look＝順子・刻子のどちらを使うか、ok＝使ってよい牌、pairOk＝頭にしてよい牌 */
function farBy(hand, melds, { must = [], look = 'any', ok = () => true, pairOk = () => true, closed, needHonor }) {
  if (closed && melds.length) return Infinity;
  const open = melds.map((m) => [...m].sort());
  if (open.some((g) => !g.every(ok) || (look === 'run' && g[0] === g[1]) || (look === 'trip' && g[0] !== g[1]))) return Infinity;
  const rest = [...must]; for (const g of open) { const i = rest.findIndex((x) => x.join() === g.join()); if (i >= 0) rest.splice(i, 1); }
  const want = 4 - open.length - rest.length; if (want < 0) return Infinity;
  const num = (list, c) => { const a = new Array(c === 'z' ? 7 : 9).fill(0); for (const t of list) if (t[0] === c) a[t[1] - 1]++; return a; };
  let dp = { '0,0,0': 0 };
  for (const c of ['m', 'p', 's', 'z']) {
    const have = num(hand, c), used = num(open.flat(), c), force = num(rest.flat(), c), len = have.length, best = {};
    for (let m = 0; m <= want; m++) for (let p = 0; p < 2; p++) for (const { v, pair } of looks[look + len][m][p]) {
      if (p && !pairOk(`${c}${pair + 1}`)) continue;
      let n = 0, fine = true;
      for (let i = 0; i < len && fine; i++) { const x = v[i] + force[i]; if (x + used[i] > 4 || (x && !ok(`${c}${i + 1}`))) fine = false; else n += Math.max(0, x - have[i]); }
      if (fine && !(n >= best[`${m},${p}`])) best[`${m},${p}`] = n;
    }
    const nx = {};
    for (const [k, n] of Object.entries(dp)) { const [m, p, z] = k.split(',').map(Number); for (const [k2, n2] of Object.entries(best)) { const [m2, p2] = k2.split(',').map(Number); if (m + m2 > want || p + p2 > 1) continue; const id = `${m + m2},${p + p2},${z || (c === 'z' && m2 + p2 > 0) ? 1 : 0}`; if (!(n + n2 >= nx[id])) nx[id] = n + n2; } }
    dp = nx;
  }
  const honorOpen = open.some((g) => g[0][0] === 'z');
  return Math.min(...[0, 1].filter((z) => z || !needHonor || honorOpen).map((z) => dp[`${want},1,${z}`] ?? Infinity));
}
function farTo(yaku, hand, { melds = [], seat = 'z2', round = 'z1' } = {}) {
  const run = (c, n) => [c + n, c + (n + 1), c + (n + 2)], yh = kindsOf(['z5', 'z6', 'z7', seat, round]), min = (list) => Math.min(...list.map((o) => farBy(hand, melds, o)));
  switch (yaku) {
    case 'tanyao': return min([{ ok: (t) => isNum(t) && !'19'.includes(t[1]) }]);
    case 'yakuhai': return min(yh.map((t) => ({ must: [[t, t, t]] })));
    case 'pinfu': return min([{ look: 'run', pairOk: (t) => !yh.includes(t), closed: true }]);
    case 'iipeiko': return min(NUM.flatMap((c) => [1, 2, 3, 4, 5, 6, 7].map((n) => ({ must: [run(c, n), run(c, n)], closed: true }))));
    case 'sanshoku': return min([1, 2, 3, 4, 5, 6, 7].map((n) => ({ must: NUM.map((c) => run(c, n)) })));
    case 'ittsu': return min(NUM.map((c) => ({ must: [1, 4, 7].map((n) => run(c, n)) })));
    case 'toitoi': return min([{ look: 'trip' }]);
    case 'honitsu': return min(NUM.map((c) => ({ ok: (t) => t[0] === c || t[0] === 'z', needHonor: true })));
    case 'chinitsu': return min(NUM.map((c) => ({ ok: (t) => t[0] === c })));
    case 'chiitoi': return melds.length ? Infinity : 14 - kindsOf(hand).map((t) => Math.min(2, hand.filter((x) => x === t).length)).sort((a, b) => b - a).slice(0, 7).reduce((a, n) => a + n, 0);
    default: return min([{}]);
  }
}
const appFar = (yaku, hand, s) => M.yakuPlan(hand, yaku, { melds: s.melds || [], seatWind: s.seat || 'z2', roundWind: s.round || 'z1' })?.need ?? Infinity;
const YAKUS = ['tanyao', 'yakuhai', 'pinfu', 'iipeiko', 'sanshoku', 'ittsu', 'toitoi', 'honitsu', 'chinitsu', 'chiitoi'];

// まず、でたらめに作った手で、2つの計算が同じになるか
let seedYk = 20261228; const rnd = (n) => { seedYk = (Math.imul(seedYk, 1103515245) + 12345) >>> 0; return Math.floor(seedYk / 4294967296 * n); };
{
  const TILES = [...M.ALL_TILES], run = () => { const c = NUM[rnd(3)], n = 1 + rnd(7); return [c + n, c + (n + 1), c + (n + 2)]; }, trip = () => { const t = TILES[rnd(34)]; return [t, t, t]; }, WINDS = ['z1', 'z2', 'z3', 'z4'];
  let hands = 0;
  for (let k = 0; hands < 600 && k < 20000; k++) {
    // 役がつきやすいように、かたよった手もまぜる
    const mode = rnd(5), one = NUM[rnd(3)], n0 = 1 + rnd(7);
    const pick = () => (mode === 0 ? run() : mode === 1 ? trip() : mode === 2 ? (rnd(2) ? run() : trip()).map((t) => (isNum(t) ? one + t[1] : t)) : mode === 3 ? run().map((t, i) => t[0] + (n0 + i)) : rnd(3) ? run() : trip());
    const sets = [pick(), pick(), pick(), pick()], pair = TILES[rnd(34)], count = {};
    if (mode === 2 && isNum(pair) && pair[0] !== one) continue;
    if ([...sets.flat(), pair, pair].some((t) => { count[t] = (count[t] || 0) + 1; return count[t] > 4; })) continue;
    const nOpen = rnd(3) ? 0 : 1 + rnd(3), melds = sets.slice(0, nOpen), inside = [...sets.slice(nOpen).flat(), pair, pair], win = inside[rnd(inside.length)], hand = takeAway(inside, [win]);
    const s = { hand, melds, seat: WINDS[rnd(4)], round: WINDS[rnd(2)], riichi: !nOpen && !rnd(2), tsumo: !rnd(2) }, app = appYaku(s, win), mine = countYaku({ ...s, win });
    if (app.yakuman) continue;
    hands++;
    const what = `${[...hand].sort().join(' ')} + ${win}${nOpen ? ` 鳴 ${melds.map((m) => m.join('')).join(' ')}` : ''}（自分${s.seat}・場${s.round}${s.riichi ? '・リーチ' : ''}${s.tsumo ? '・ツモ' : ''}）`;
    assert.equal(app.han, mine.han, `役の計算：${what}：アプリは${app.list} ${app.han}翻、別の計算は${mine.lists.join(' / ')} ${mine.han}翻`);
    assert.ok(!mine.han || mine.lists.includes(app.list), `役の計算：${what}：アプリは${app.list}、別の計算は${mine.lists.join(' / ')}`);
  }
  assert.equal(hands, 600);
  for (let k = 0; k < 60; k++) {
    // 3回に1回は、1つの色にかたよった手（ホンイツとチンイツのちがいが出る）
    const wall = TILES.flatMap((t) => [t, t, t, t]), one = k % 3 ? null : NUM[rnd(3)], nOpen = rnd(3) ? 0 : 1, melds = [];
    const draw = () => { let i = rnd(wall.length); for (let n = 0; one && wall[i][0] !== one && n < 9; n++) i = rnd(wall.length); return wall.splice(i, 1)[0]; };
    if (nOpen) { let g; do g = rnd(2) ? run() : trip(); while (!takeAway(wall, g)); for (const t of g) wall.splice(wall.indexOf(t), 1); melds.push(g); }
    const s = { melds, seat: WINDS[rnd(4)], round: WINDS[rnd(2)] }, hand = Array.from({ length: 13 - nOpen * 3 + rnd(2) }, draw);
    for (const y of [...YAKUS, 'any']) assert.equal(appFar(y, hand, s), farTo(y, hand, s), `あと何枚の計算：${[...hand].sort().join(' ')} 鳴 ${melds.map((m) => m.join('')).join(' ')}：${y}`);
  }
}
// 説明に書いたことが、手の牌でも本当か（レッスンの何番目のステップか）
const closedNow = (s) => countYaku({ ...s, hand: [...s.hand, ...s.melds.flat()], melds: [] }), afterCut = (s, t) => { const rest = takeAway(s.hand, [t]); return M.ALL_TILES.filter((w) => rest.filter((x) => x === w).length < 4 && countYaku({ ...s, hand: rest, win: w }).lists.join(' ').split(' ').includes(s.yaku)); };
const plainText = (t) => String(t || '').replace(/<[^>]+>/g, '');
/** t を切ったあと、その役であがれる牌が list だけで、説明にもそう書いてあるか */
const afterSay = (s, t, list) => afterCut(s, t).join(' ') === list && ['か', 'と'].some((c) => plainText(s.why).includes(list.split(' ').map(M.tileName).join(c)));
const countOf = (h, f) => h.filter(f).length, pairsOf = (h) => kindsOf(h).filter((t) => h.filter((x) => x === t).length >= 2).length;
const YK_SAYS = {
  'mahjong.yk-tanyao 2': (s) => afterSay(s, 'p9', 'm4 m7'),
  'mahjong.yk-tanyao 4': (s) => ['s6', 's9'].every((t) => farBy(takeAway(s.hand, [t]), [], {}) === 1) && afterCut(s, 's6').length === 0,
  'mahjong.yk-tanyao 6': (s) => farBy(takeAway(s.hand, ['s2']), s.melds, {}) === 1 && farBy(takeAway(s.hand, ['s6']), s.melds, {}) === 1 && countYaku({ ...s, hand: takeAway(s.hand, ['s2']), win: 's5' }).han === 0 && countYaku({ ...s, hand: takeAway(s.hand, ['s6']), win: 's3' }).han === 0,
  'mahjong.yk-pinfu 7': (s) => afterSay(s, 'p5', 's4 s7'),
  'mahjong.yk-iipeiko 3': (s) => afterSay(s, 'm5', 'p9 s5'),
  'mahjong.yk-sanshoku 3': (s) => afterSay(s, 'p5', 's2'),
  'mahjong.yk-ittsu 3': (s) => afterSay(s, 'p4', 'p5'),
  'mahjong.yk-ittsu 6': (s) => ['m4', 'm7'].every((w) => countYaku({ ...s, win: w }).han === 2),
  'mahjong.yk-toitoi 3': (s) => afterSay(s, 's6', 'm2 p5'),
  'mahjong.yk-honitsu 2': (s) => afterSay(s, 's4', 'p6 p9'),
  'mahjong.yk-chiitoi 2': (s) => afterSay(s, 'p7', 's2'),
  'mahjong.yk-naki 4': (s) => closedNow(s).han === 4 && closedNow(s).lists.join() === 'iipeiko pinfu tanyao tsumo',
  'mahjong.yk-naki 5': (s) => closedNow(s).han === 6 && s.melds.map((m) => m.join('')).join(' ') === 'z6z6z6 s4s5s6',
  'mahjong.yk-nerau 2': (s) => s.hand.every((t) => isNum(t) && !'19'.includes(t[1])),
  'mahjong.yk-nerau 4': (s) => pairsOf(s.hand) === 5 && farTo('toitoi', s.hand) === 4 && farTo('chiitoi', s.hand) === 2,
  'mahjong.yk-nerau 5': (s) => countOf(s.hand, (t) => 'pz'.includes(t[0])) === 11 && countOf(s.hand, (t) => 'ms'.includes(t[0])) === 2,
  'mahjong.yk-nerau 6': (s) => farTo('sanshoku', [...s.hand, 'm5', 'p5']) === farTo('sanshoku', s.hand) - 2,
  'mahjong.yk-nerau 7': (s) => kindsOf(s.hand.filter((t) => t[0] === 'm')).length === 7 && farTo('ittsu', [...s.hand, 'm3', 'm5']) === farTo('ittsu', s.hand) - 2,
  'mahjong.yk-nerau 8': (s) => farTo('toitoi', s.hand, s) === 2 && pairsOf(s.hand) === 4,
  'mahjong.yk-matome 5': (s) => afterSay(s, 's1', 'p3 p6') && countYaku({ ...s, hand: takeAway(s.hand, ['s1']), win: 'p9' }).han >= 1,
  'mahjong.yk-matome 8': (s) => afterSay(s, 'p8', 's6'),
  'mahjong.yk-matome 10': (s) => pairsOf(s.hand) === 5 && farTo('chiitoi', s.hand) === 2,
};
const SUIT_OF = { 萬: 'm', 筒: 'p', 索: 's' }, namesIn = (t) => [...plainText(t).matchAll(/([1-9・と]*[1-9])([萬筒索])/g)].flatMap(([, n, c]) => [...n].filter((d) => /\d/.test(d)).map((d) => SUIT_OF[c] + d));
let ykProblems = 0; const ykAsks = {}, ykSaid = new Set();
for (const l of yakuCourse) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}ページ目`, key = `${l.id} ${i + 1}`;
  if (s.groups) { const c = M.toCounts(s.groups.flat()); assert.ok(s.groups.every((g) => g.length >= 2 && g.length <= 3) && c.every((n) => n <= 4), `${id}：見せる牌`); }
  if (s.type === 'quiz') { ykProblems++; assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：選択肢`); }
  if (s.type !== 'yk') return;
  ykProblems++; ykAsks[s.ask] = (ykAsks[s.ask] || 0) + 1;
  const melds = s.melds || [], size = 13 - melds.length * 3, cx = { seat: s.seat || 'z2', round: s.round || 'z1' };
  // 牌の枚数と、鳴いた組の形
  assert.equal(s.hand.length, size + (s.ask === 'cut' ? 1 : 0), `${id}：手の枚数`);
  for (const [k, n] of M.toCounts([...s.hand, ...melds.flat(), ...(s.win ? [s.win] : [])]).entries()) assert.ok(n <= 4, `${id}：${M.ALL_TILES[k]}が${n}枚`);
  assert.ok(melds.every((m) => splitSets(m).length === 1 && m.length === 3), `${id}：鳴いた組`);
  assert.ok(!(melds.length && s.riichi) && s.hint && s.why, `${id}：リーチと鳴き・ヒント・説明`);
  // アプリの計算と、別の計算が同じか
  const same = (win) => { const a = appYaku(s, win), b = countYaku({ ...s, win }); assert.equal(a.han, b.han, `${id}：${M.tileName(win)}であがったときの翻（${a.list} / ${b.lists.join(' / ')}）`); assert.ok(!b.han || b.lists.includes(a.list), `${id}：${M.tileName(win)}であがったときの役`); assert.equal(ykTool.ykRows(s, win).reduce((n, r) => n + r[1], 0), b.han, `${id}：${M.tileName(win)}であがったときの、役の表の合計`); return b; };
  const waits = s.ask === 'cut' || s.ask === 'pick' || s.ask === 'plan' ? [] : M.ALL_TILES.filter((t) => [...s.hand, ...melds.flat()].filter((x) => x === t).length < 4 && (splitHand([...s.hand, t]).length || sevenPairs([...s.hand, t])));
  const has = (win, y) => { const b = same(win); return y === 'yakuhai' ? /:/.test(b.lists[0] || '') : (b.lists[0] || '').split(' ').includes(y); };
  if (waits.length) assert.equal([...M.waits(M.sortTiles(s.hand), 4 - melds.length)].sort().join(), [...waits].sort().join(), `${id}：待ち`);
  if (s.win) assert.ok(waits.includes(s.win), `${id}：あがり牌`);
  const dora = s.dora ? [...s.hand, ...melds.flat(), s.win].filter((t) => t === s.dora).length : 0;
  assert.equal(ykTool.ykDora(s, s.win), dora, `${id}：ドラの枚数`);
  let told = null, wrongKeys = null;   // told＝答えのときの翻（説明と照らす）、wrongKeys＝はずれの選択肢
  if (s.ask === 'agari') {
    const ok = waits.filter((t) => has(t, s.yaku));
    assert.ok(ok.length === 1 && waits.length > 1, `${id}：正解が${ok.length}つ、選択肢が${waits.length}つ`);
    told = same(ok[0]).han; wrongKeys = waits.filter((t) => t !== ok[0]);
    if (/あがれません|役が1つもな/.test(s.why)) assert.ok(wrongKeys.every((t) => !same(t).han), `${id}：ほかの待ちにも役がある`);
  } else if (s.ask === 'cut') {
    const far = Object.fromEntries(kindsOf(s.hand).map((t) => { const rest = takeAway(s.hand, [t]), n = farTo(s.yaku, rest, { melds, ...cx }); assert.equal(appFar(s.yaku, rest, s), n, `${id}：${M.tileName(t)}を切ったときの「あと何枚」`); return [t, n]; })), best = Math.min(...Object.values(far)), ok = Object.keys(far).filter((t) => far[t] === best);
    assert.ok(ok.length === 1 && best < 9, `${id}：いちばんよい切り方が${ok.map(M.tileName).join('・')}`);
    assert.ok(s.why.includes(M.tileName(ok[0])) || s.why.includes(M.tileName(ok[0]).replace(/^\d/, (d) => `${d}`)), `${id}：説明に、切る牌（${M.tileName(ok[0])}）がない`);
    wrongKeys = Object.keys(far).filter((t) => t !== ok[0]);
  } else if (s.ask === 'yaku') {
    const b = same(s.win), list = appYaku(s, s.win).list.split(' ').filter(Boolean).map((k) => (k.includes(':') ? 'yakuhai' : k)), want = s.opts.filter((k) => list.includes(k));
    assert.ok(list.every((k) => s.opts.includes(k)), `${id}：ついている役（${list.join('・')}）が、選択肢にない`);
    assert.ok(s.opts.length > want.length, `${id}：はずれの役がない`);
    told = b.han; wrongKeys = [...s.opts.filter((k) => !want.includes(k)), ...(want.length ? ['none'] : [])];
  } else if (s.ask === 'han') {
    const b = same(s.win); told = b.han ? b.han + dora : 0; wrongKeys = s.opts.filter((n) => n !== told).map(String);
    assert.ok(s.opts.includes(told) && s.opts.length >= 3 && new Set(s.opts).size === s.opts.length, `${id}：答えは${told}翻`);
  } else if (s.ask === 'pinfu') {
    // 4つの条件を、分け方ごとに数え直す（いちばん足りないものが少ない分け方で）
    const lack = splitHand([...s.hand, s.win]).flatMap(({ sets, pair }) => sets.flatMap((g) => (g.includes(s.win) ? [[...(melds.length ? ['open'] : []), ...(sets.some((q) => q[0] === q[1]) ? ['trip'] : []), ...(['z5', 'z6', 'z7', cx.seat, cx.round].includes(pair) ? ['pair'] : []), ...(g[0] !== g[1] && ((g[0] === s.win && g[2][1] !== '9') || (g[2] === s.win && g[0][1] !== '1')) ? [] : ['wait'])]] : []))).sort((a, b) => a.length - b.length)[0];
    assert.ok(lack.length <= 1, `${id}：足りない条件が${lack.length}つ（${lack.join('・')}）`);
    assert.equal(ykTool.ykPinfu(s, s.win).join(), lack.join(), `${id}：足りない条件`);
    assert.equal(has(s.win, 'pinfu'), !lack.length, `${id}：ピンフ`);
    assert.ok(same(s.win).han > 0, `${id}：あがれない手`);
    wrongKeys = ['ok', 'trip', 'pair', 'wait', ...(melds.length ? ['open'] : [])].filter((k) => k !== (lack[0] || 'ok'));
  } else if (s.ask === 'plan') {
    const far = Object.fromEntries(s.opts.map((k) => { const n = farTo(k, s.hand, { melds, ...cx }); assert.equal(appFar(k, s.hand, s), n, `${id}：${k}まで`); return [k, n]; })), best = Math.min(...Object.values(far)), ok = s.opts.filter((k) => far[k] === best);
    assert.ok(ok.length === 1 && s.opts.length >= 3, `${id}：いちばん近い役が${ok.join('・')}`);
    const short = { tanyao: 'タンヤオ', yakuhai: '役牌', honitsu: 'ちがう色', chiitoi: '七対子', sanshoku: '三色', ittsu: '一気通貫', toitoi: 'トイトイ' }[ok[0]]; assert.ok(s.why.includes(short), `${id}：説明に役の名前がない`);
    wrongKeys = s.opts.filter((k) => k !== ok[0]);
  } else {
    assert.equal(s.ask, 'pick', `${id}：問題の種類`);
    const good = kindsOf(s.hand).filter((t) => ['z5', 'z6', 'z7', cx.seat, cx.round].includes(t));
    assert.ok(good.length && good.every((t) => plainText(s.why).includes(M.tileName(t))), `${id}：説明に役牌の名前がない`);
    wrongKeys = kindsOf(s.hand).filter((t) => !good.includes(t));
  }
  // まちがいの説明は、まちがいの選択肢だけに書いてあるか
  for (const k of Object.keys(s.misses || {})) assert.ok(wrongKeys.includes(k), `${id}：はずれの説明 ${k}`);
  // 説明に書いた翻が、計算と合っているか
  if (told != null && (s.ask !== 'agari' || /\d翻/.test(s.why))) assert.ok(told ? plainText(s.why).includes(`${told}翻`) : /あがれません|役なし/.test(s.why), `${id}：説明の翻が、計算（${told}翻）と合わない`);
  // 説明・ヒントに出てくる牌が、手・鳴いた組・待ち・これから入れる牌のどれかにあるか
  const plans = s.ask === 'cut' ? [M.yakuPlan(takeAway(s.hand, [s.hand.find((t) => !wrongKeys.includes(t))]), s.yaku, { melds, seatWind: cx.seat, roundWind: cx.round })] : s.ask === 'plan' ? s.opts.map((k) => M.yakuPlan(s.hand, k, { melds, seatWind: cx.seat, roundWind: cx.round })) : [];
  const seenTiles = new Set([...s.hand, ...melds.flat(), ...(s.win ? [s.win] : []), ...waits, ...plans.filter(Boolean).flatMap((p) => p.sets.flat()), ...(s.ask === 'cut' ? kindsOf(s.hand).flatMap((t) => M.waits(M.sortTiles(takeAway(s.hand, [t])), 4 - melds.length)) : [])]);
  for (const [where, t] of [['説明', s.why], ['ヒント', s.hint], ...Object.values(s.misses || {}).map((x) => ['はずれの説明', x])]) for (const n of namesIn(t)) assert.ok(seenTiles.has(n), `${id}：${where}の${M.tileName(n)}が、手にない`);
  if (YK_SAYS[key]) { ykSaid.add(key); assert.ok(YK_SAYS[key](s), `${id}：説明の中身が、計算と合わない`); }
});
assert.equal(ykSaid.size, Object.keys(YK_SAYS).length, `確かめていない説明：${Object.keys(YK_SAYS).filter((k) => !ykSaid.has(k)).join('、')}`);

// ── 麻雀「何を切る？の基本」 ──
// アプリの計算（ukeire・kiruSplit）を使わずに、「あがりの形まで、足りない牌は何枚か」を数える別の計算で、切る牌・手が進む牌・残りの枚数を出して、答えと説明にくらべる
let kiruProblems = 0, kiruRoles = 0, kiruGap = 99, kiruLone = 0, kiruMoved = 0, kiruNums = 0; const kiruAsks = {}, kiruSaid = new Set();
{
  const ALL = [...M.ALL_TILES], order = (a, b) => ALL.indexOf(a) - ALL.indexOf(b), num = (t) => Number(t[1]), howMany = (h, t) => h.filter((x) => x === t).length, less = (h, t) => takeAway(h, [t]), same = (a, b) => [...a].sort().join() === [...b].sort().join();
  /** 組4つと頭まで、足りない枚数。色ごとに、できあがりの並び方（looks）ぜんぶとくらべる */
  const memo = new Map(), suitNeed = (a) => { const key = a.join(''); if (!memo.has(key)) memo.set(key, [0, 1, 2, 3, 4].map((m) => [0, 1].map((p) => { let best = 99; for (const { v } of looks[`any${a.length}`][m][p]) { let n = 0; for (let i = 0; i < a.length && n < best; i++) if (v[i] > a[i]) n += v[i] - a[i]; if (n < best) best = n; } return best; }))); return memo.get(key); };
  const four = (hand) => { let dp = [0, 1, 2, 3, 4].map((m) => (m ? [99, 99] : [0, 99])); for (const c of ['m', 'p', 's', 'z']) { const a = new Array(c === 'z' ? 7 : 9).fill(0); for (const t of hand) if (t[0] === c) a[num(t) - 1]++; const w = suitNeed(a), nx = [0, 1, 2, 3, 4].map(() => [99, 99]); for (let m = 0; m < 5; m++) for (let p = 0; p < 2; p++) for (let k = 0; m + k < 5; k++) for (let q = 0; p + q < 2; q++) nx[m + k][p + q] = Math.min(nx[m + k][p + q], dp[m][p] + w[k][q]); dp = nx; } return dp[4][1]; };
  const near = (hand) => Math.min(four(hand), farTo('chiitoi', hand));
  /** 13枚の手 rest で、手が進む牌と残りの枚数。gone ＝ 見えている牌（手の中をのぞく） */
  const grow = (rest, gone = []) => { const now = near(rest), list = ALL.filter((t) => howMany(rest, t) + howMany(gone, t) < 4 && near([...rest, t]) < now), left = (t) => 4 - howMany(rest, t) - howMany(gone, t); return { far: now - 1, list, n: list.reduce((a, t) => a + left(t), 0), left }; };
  const cuts = (hand, gone = []) => { const rows = kindsOf(hand).map((t) => ({ t, ...grow(less(hand, t), [...gone, t]) })), far = Math.min(...rows.map((r) => r.far)), n = Math.max(...rows.filter((r) => r.far === far).map((r) => r.n)); return { rows, far, n, best: rows.filter((r) => r.far === far && r.n === n).map((r) => r.t), of: (t) => rows.find((r) => r.t === t) }; };
  /** 2枚か3枚の牌に1枚足して、組になる牌 */
  const makes = (tiles) => ALL.filter((t) => howMany(tiles, t) >= 2 || (isNum(t) && [[-2, -1], [-1, 1], [1, 2]].some((d) => d.every((k) => tiles.includes(t[0] + (num(t) + k))))));
  /** となり合う牌（同じ色で差が2まで・同じ字牌）を、ひとつながりにまとめる */
  const chunks = (hand) => { const out = []; for (const t of [...hand].sort(order)) { const g = out[out.length - 1], u = g?.[g.length - 1]; if (u && u[0] === t[0] && (u === t || (isNum(t) && num(t) - num(u) <= 2))) g.push(t); else out.push([t]); } return out; };
  const lone = (hand) => chunks(hand).filter((g) => g.length === 1).map((g) => g[0]);
  /** 重ならずに取り出せる、3枚の組の数（いちばん多いとき） */
  const setsIn = (h) => { let best = 0; for (const t of kindsOf(h)) for (const g of [[t, t, t], ...(isNum(t) && num(t) < 8 ? [[t, up(t, 1), up(t, 2)]] : [])]) { const r = takeAway(h, g); if (r) best = Math.max(best, 1 + setsIn(r.filter((x) => order(x, t) >= 0))); } return best; };
  const SUITS = { m: '萬', p: '筒', s: '索' }, nameAll = (list) => [...list].sort(order).map(M.tileName), say = (tiles) => { const l = [...tiles].sort(order); return isNum(l[0]) ? `${l.map((t) => t[1]).join('')}${SUITS[l[0][0]]}` : `${M.tileName(l[0])}${l.length > 1 ? `${l.length}枚` : ''}`; };
  /** 切った牌の役目の説明（krRole）が、手の牌でも本当か */
  const roleOk = (hand, t, id) => {
    kiruRoles++;
    const { b, text } = K.krRole(hand, t), tiles = [...b.tiles], rest = less(hand, t), drop = setsIn(hand) - setsIn(rest), need = makes(tiles), pairs = kindsOf(hand).filter((x) => howMany(hand, x) === 2).length, tell = (x, w) => assert.ok(x, `${id}：${M.tileName(t)}「${text}」（${w}）`);
    tell(tiles.includes(t) && tiles.every((x) => howMany(tiles, x) <= howMany(hand, x)), 'かたまり');
    if (/くずれます/.test(text)) { tell(drop === 1 && setsIn(tiles) >= 1 && text.includes(say(tiles)), '組がへるか'); return; }
    tell(drop === 0, '組はへらない');
    if (/たった1つの頭/.test(text)) tell(howMany(tiles, t) === 2 && tiles.length === 2 && pairs === 1, '頭');
    else if (/頭になる組です/.test(text)) tell(tiles.length === 2 && tiles[0] === tiles[1] && pairs > 1 && text.includes(`${M.tileName(t)}をもう1枚`), '頭の候補');
    else if (/ひとりの牌です/.test(text)) { tell(lone(hand).includes(t), 'ひとり'); const list = text.match(/となりの牌（(.+?)([萬筒索])）/); tell(!isNum(t) === !list && (!list || (list[2] === SUITS[t[0]] && list[1] === [-2, -1, 1, 2].map((d) => num(t) + d).filter((n) => n > 0 && n < 10).join('・'))), 'となりの牌'); }
    else if (/くっついた形です/.test(text)) tell(setsIn(tiles) >= 1 && text.includes(`${tiles.length - 3}枚くっついた`) && text.includes(say(tiles)), 'くっついた形');
    else if (/来ても組になる形です/.test(text)) tell(tiles.length > 2 && text.includes(`${say(tiles)}は、${nameAll(need).join('・')}の、${need.length === 2 ? 'どちら' : 'どれ'}が`), '待てる牌');
    else if (/つながった形です/.test(text)) tell(near(rest) > near(hand) || grow(rest, [t]).n > 0, 'つながった形');
    else { const m = text.match(/^(.+?)は、(.+?)が来れば組になる、(両面|カンチャン|ペンチャン)のタネです/); tell(m && m[1] === say(tiles) && m[2] === nameAll(need).join('か') && tiles.length === 2 && m[3] === (need.length === 2 ? '両面' : num(tiles[1]) - num(tiles[0]) === 2 ? 'カンチャン' : 'ペンチャン'), 'タネ'); }
  };
  // まず、でたらめな手で：アプリの受け入れの計算・手の分け方・切った牌の役目が、別の計算と同じか
  const wall = ALL.flatMap((t) => [t, t, t, t]), deal = (n) => { const w = [...wall]; return Array.from({ length: n }, () => w.splice(rnd(w.length), 1)[0]).sort(order); };
  for (let k = 0; k < 60; k++) {
    const hand = deal(14), blocks = [...K.kiruSplit(hand)], n = (kind) => blocks.filter((b) => b.kind === kind).length, show = [...hand].map((t) => t[1] + t[0]).join(' ');
    assert.ok(same(blocks.flatMap((b) => [...b.tiles]), hand), `分け方：牌が合わない ${show}`); assert.ok(same(blocks.filter((b) => b.kind === 'one').map((b) => b.tiles[0]), lone(hand)) && same([...K.isolated(hand)], lone(hand)), `ひとりの牌：${show}`);
    const seeds = n('ryan') + n('kan') + n('pen') + n('pair'), head = n('pair') ? 1 : 0, sets = Math.min(4, n('set')); assert.equal(8 - sets * 2 - Math.min(seeds - head, 4 - sets) - head, four(hand) - 1, `分け方：テンパイまでの枚数 ${show}`);
    for (const t of kindsOf(hand)) roleOk(hand, t, show);
    if (k % 3) continue;
    const mine = cuts(hand); for (const r of K.ukeire(hand, 4)) { const q = mine.of(r.tile); assert.ok(q.far === r.shanten && q.n === r.tiles && same(q.list, [...r.accept]), `受け入れ：${show} ${r.tile}（アプリ ${r.shanten}・${r.tiles}枚／ここ ${q.far}・${q.n}枚）`); }
    // コーチの講評：理由と、すすめるレッスン
    for (const r of mine.rows) for (const l of K.explainDiscard(hand, r.t, 4).lines) if (/shanten|narrow/.test(l.kind)) { assert.ok(kiru.some((x) => l.link === `#/mahjong/${x.id}`), `コーチのすすめるレッスン：${l.link}`); if (l.kind === 'shanten') assert.ok(l.why.startsWith(K.krRole(hand, r.t).text), `コーチの理由：${l.why}`); }
  }
  /** あがったときの翻の平均（リーチ・ドラこみ）。手が進む牌を引いて、手が進む牌がいちばん多く残る牌を切る、をくり返す */
  const mean = (rest, gone, s) => { const g = grow(rest, gone); let sum = 0; for (const t of g.list) { const all = [...rest, t]; sum += g.left(t) * (g.far <= 0 ? countYaku({ hand: rest, win: t, riichi: true, seat: s.seat, round: s.round }).han + howMany(all, s.dora) : Math.max(...cuts(all, gone).best.map((x) => mean(less(all, x), [...gone, x], s)))); } return sum / g.n; };
  // 説明に書いたことが、手の牌でも本当か。c ＝ 切り方ごとの結果、a(牌) ＝ その牌を切ったあと
  const has = (list, x) => same(list, x.split(' ')), step = (s) => chunks(s.hand).map((g) => g.join(' '));
  // 返すもの：計算の結果（true）と、文の中にあるはずの言葉（数は、ここで数えたもの）
  const wait = (s, x) => makes(x.split(' ')).reduce((n, t) => n + 4 - howMany(s.hand, t), 0);
  const SAYS = {
    'hitori 3': (s, c, a) => has(a('m1').list, 's8'), 'hitori 4': (s) => [true, `ほかの${14 - lone(s.hand).length}枚は`], 'hitori 5': (s, c, a) => a('p4').far === 0 && howMany(s.hand, 'z6') === 2, 'hitori 6': (s, c) => has(c.best, 'z1 z7') && has(makes(['p8', 'p9']), 'p7'),
    'jun 2': (s, c, a) => [has(lone(s.hand), 'm7 z3 z4') && has(c.best, 'z3 z4'), `同じ西の${a('z4').left('z3')}枚だけ`], 'jun 3': (s, c, a) => has(lone(s.hand), 'm8 p1 s6 z1') && a('p1').n > a('m8').n && a('p1').n > a('s6').n, 'jun 4': (s) => has(lone(s.hand), 'm3 s1 s8'), 'jun 5': (s) => has(lone(s.hand), 'm1 p7 s3'), 'jun 6': (s) => has(lone(s.hand), 'm2 m6 s3'),
    'muttsu 3': (s) => seedsOf(s).length === 3, 'muttsu 6': (s, c) => [has(c.best, 'p1 p2 s6 s8') && wait(s, 'p1 p2') === wait(s, 's6 s8'), `どちらも${wait(s, 'p1 p2')}枚`],
    'atama 2': (s, c) => has(c.best, 's1 s3'), 'atama 3': (s, c, a) => has(a('m7').list, 's6'), 'atama 5': (s, c) => c.best.length === 3, 'atama 6': (s, c) => [has(makes(['m6', 'm7']), 'm5 m8') && c.best.length === 3, `5萬と8萬の${wait(s, 'm6 m7')}枚を待てる`], 'atama 7': (s, c) => has(c.best, 'z4 z7'),
    'nokosu 2': (s, c, a) => [a('z2').list.filter((t) => !a('p5').list.includes(t)).join(' ') === 'p5 s8', `${a('p5').n}枚になります`, `${c.n}枚のまま`], 'nokosu 3': (s, c, a) => c.n - a('p1').n === 4 && c.n - a('p5').n === 4 && wait(s, 'p1 p3 p5') === 8,
    'nokosu 4': (s, c) => has(c.best, 'p4'), 'nokosu 5': (s) => has(makes(['m2', 'm4', 'm6']), 'm3 m5'),
    'tonari 2': (s) => has(lone(s.hand), 'p4 s1'), 'tonari 3': (s, c) => has(c.best, 'p4 s6') && c.of('m5').n < c.n, 'tonari 4': (s) => has(lone(s.hand), 'p2 s6'), 'tonari 5': (s, c) => has(c.best, 's3 s6') && ['p3', 'p5', 'p6', 'p8'].every((t) => chain(['p4', 'p5', 'p6', 'p7'], t) === 2),
    'nokori 4': (s, c, a) => [true, `8筒は、${howMany(s.seen, 'p8')}枚見えていて、残り${a('p1').left('p8')}枚だけ`, `2筒が${a('p7').left('p2')}枚残っている`], 'nokori 5': (s, c, a) => [true, `5筒は残り${a('s1').left('p5')}枚`, `3索が${a('p4').left('s3')}枚残っている`],
    'tenpai 2': (s, c, a) => [has(a('p2').list, 'p4'), `4筒の${a('p2').n}枚だけ`], 'tenpai 3': (s, c, a) => [has(a('s4').list, 's3 s6') && has(a('s5').list, 'p7 s4') && a('s5').left('p7') === 2 && a('s5').left('s4') === 2, `3索と6索の${a('s4').n}枚待ち`, `7筒と4索が2枚ずつの、${a('s5').n}枚待ち`],
    'tenpai 4': (s, c, a) => [has(a('z4').list, 's3 s6') && ['s3', 's6'].every((t) => has(a(t).list, 'z4') && a(t).n === a('s3').n), `${a('z4').n}枚待ちです`, `北の${a('s3').n}枚だけを待つ`], 'tenpai 5': (s, c, a) => [has(a('s2').list, 's5') && has(a('s6').list, 's3'), `5索は${howMany(s.seen, 's5')}枚見えていて、残り${a('s2').n}枚`, `3索は、${a('s6').n}枚とも残っています`], 'tenpai 6': (s, c, a) => has(a('m3').list, 'm4 m7'),
    'takai 2': (s) => [wait(s, 'm1 m3') === wait(s, 'p1 p3') && s.dora === 'm3', `どちらも${wait(s, 'm1 m3')}枚待ち`], 'takai 5': () => [true, `（${M.yakuHan('sanshoku', true)}翻）`],
    'matome 2': (s) => has(lone(s.hand), 'm3 p9 s3'), 'matome 5': (s, c, a) => a('z1').left('p4') === 2, 'matome 7': (s, c, a) => has(a('p4').list, 'p5 p8'), 'matome 9': (s) => [true, `${wait(s, 's7 s8')}枚待てる7索8索`],
    'matome 11': (s, c, a) => [has(a('p6').list, 'p4 p7') && has(a('p5').list, 'p6 s8'), `4筒と7筒の${a('p6').n}枚待ち`, `6筒と8索の${a('p5').n}枚待ち`],
  };
  /** 2枚のタネ（両面・カンチャン・ペンチャン） */
  const seedsOf = (s) => chunks(s.hand).filter((g) => g.length === 2 && g[0] !== g[1]);
  /** つながった牌 g に t を足すと：2＝組と両面のタネになる、1＝組と、何かのタネか頭になる、0＝ならない */
  const chain = (g, t) => Math.max(0, ...kindsOf([...g, t]).flatMap((x) => [[x, x, x], ...(isNum(x) && num(x) < 8 ? [[x, up(x, 1), up(x, 2)]] : [])].map((set) => { const r = takeAway([...g, t], set); return !r || r.length !== 2 ? 0 : makes(r).length === 2 ? 2 : makes(r).length ? 1 : 0; })));
  const met = new Map();
  for (const l of kiru) l.steps.forEach((s, i) => {
    const part = l.id.replace('mahjong.kiru-', ''), id = `${l.id} ${i + 1}番目`, key = `${part} ${i + 1}`, hint = plainText(s.hint), why = plainText(s.why);
    if (s.type === 'play4') { assert.ok(!s.rule.naki && !!s.kiruNavi === (i === 1), `${id}：対局`); return; }
    if (s.type === 'teach') { if (s.kiru) assert.ok(M.toCounts([...s.kiru]).every((n) => n <= 4), `${id}：図の牌`); return; }
    assert.equal(s.type, 'kiru', `${id}：問題の種類`); assert.deepEqual([...ykTool.kiruErrors(s)], [], `${id}：自己診断`); kiruProblems++; kiruAsks[s.ask] = (kiruAsks[s.ask] || 0) + 1;
    const gone = [...(s.seen || [])], hand = [...(s.hand || [])], misses = Object.keys(s.misses || {}); assert.ok(hint && why && !/さっき|前の(?:問題|回|レッスン)|いま見つけた/.test(`${hint}${why}${plainText(s.prompt)}`), `${id}：ヒントと説明`);
    assert.ok(M.toCounts([...hand, ...gone, ...(s.shape || []), ...(s.have || [])]).every((n) => n <= 4), `${id}：同じ牌が5枚`);
    const said = (list) => { for (const [where, t] of [['説明', s.why], ['ヒント', s.hint], ...Object.values(s.misses || {}).map((x) => ['はずれの説明', x])]) for (const n of namesIn(t)) assert.ok(list.includes(n), `${id}：${where}の${M.tileName(n)}が、手にも、待っている牌にもない`); };
    if (hand.length) {
      // 牌の種類だけが入れかわった、同じ問題がないか
      const shape = NUM.map((c) => hand.filter((t) => t[0] === c).map((t) => t[1]).sort().join('')).sort().join('/') + `/${kindsOf(hand.filter((t) => !isNum(t))).map((t) => howMany(hand, t)).sort().join('')}`; assert.ok(!met.has(shape), `${id}：${met.get(shape)}と同じ手`); met.set(shape, id);
      assert.equal(hand.length, 14, `${id}：手の枚数`);
      const mine = chunks(hand), app = [...K.kiruSplit(hand)].map((b) => [...b.tiles].sort(order).join(' ')); if (mine.every((g) => g.length <= 3 && (g.length < 3 || setsIn(g) || makes(g).length > 1))) assert.ok(same(app, step(s)), `${id}：分け方（アプリ ${app.join('／')}）`);
    }
    if (s.ask === 'single') { assert.ok(lone(hand).length && same([...K.isolated(hand)], lone(hand)), `${id}：ひとりの牌`); said(hand.flatMap((t) => (isNum(t) ? [-1, 0, 1].map((d) => t[0] + (num(t) + d)) : [t]))); const m = hint.match(/全部で(\d)枚/); if (m) assert.equal(lone(hand).length, +m[1], `${id}：ヒントの枚数`); return; }
    if (s.ask === 'blocks') {
      const g = chunks(hand), n = g.filter((x) => x.length > 1).length, sets = g.filter((x) => setsIn(x) === 1).length, pairs = g.filter((x) => x.length === 2 && x[0] === x[1]).length; assert.ok(g.every((x) => x.length < 3 || (x.length === 3 && setsIn(x) === 1)) && s.opts.includes(n) && s.opts.length === 3, `${id}：かたまりの数`);
      const m = why.match(/組が(\d)つ、タネが(\d)つ、(?:頭が(\d)つ|同じ牌2枚が(\d)つ)で、(\d)つ/); assert.deepEqual(m && [+m[1], +m[2], +(m[3] || m[4]), +m[5]], [sets, n - sets - pairs, pairs, n], `${id}：説明の数`); const k = hint.match(/ひとりの牌が、(\d)枚/); if (k) assert.equal(g.length - n, +k[1], `${id}：ヒントの数`); if (/ひとりの牌は、ありません/.test(hint)) assert.equal(g.length, n, `${id}：ヒント`); return;
    }
    if (s.ask === 'count') { const all = [...s.shape, ...(s.have || []), ...gone], n = makes(s.shape).reduce((a, t) => a + 4 - howMany(all, t), 0); assert.ok(s.opts.includes(n) && new Set(s.opts).size === 3 && why.includes(`${n}枚`) && misses.every((k) => +k !== n && s.opts.includes(+k)), `${id}：答えは${n}枚`); for (const m of why.matchAll(/([1-9][萬筒索])は(?:(\d)枚見えていて、残り(\d)枚|あと(\d)枚)/g)) { const t = SUIT_OF[m[1][1]] + m[1][0], v = 4 - howMany(all, t); assert.ok((m[3] ? +m[3] === v && +m[2] === howMany(gone, t) : +m[4] === v), `${id}：${m[0]}`); } said([...all, ...makes(s.shape), ...s.shape.flatMap((t) => [-1, 1].map((d) => t[0] + (num(t) + d)))]); return; }
    if (s.ask === 'best' || s.ask === 'weak') { const v = s.shapes.map((x) => makes(x).reduce((a, t) => a + 4 - howMany([...x, ...gone], t), 0)), top = (s.ask === 'best' ? Math.max : Math.min)(...v), w = v.indexOf(top); assert.ok(v.filter((x) => x === top).length === 1 && namesIn(why).some((t) => s.shapes[w].includes(t)), `${id}：答え（${v.join('・')}枚）`); said([...s.shapes.flat(), ...s.shapes.flatMap(makes)]); if (gone.length) assert.ok(/もう5枚見えていて、残り3枚/.test(why) && v[0] === 3 && v[w] === 4, `${id}：残りの枚数`); return; }
    // 1枚切る：アプリの答え・枚数と、別の計算。2番目の切り方との差
    const c = cuts(hand, gone), app = ykTool.krTable(s), a = (t) => c.of(t), id2 = (t) => `${id}：${M.tileName(t)}`;
    for (const r of app.rows) { const q = c.of(r.tile); assert.ok(q.far === r.shanten && q.n === r.tiles && same(q.list, [...r.accept]), `${id2(r.tile)}切り（アプリ ${r.shanten}・${r.tiles}枚／ここ ${q.far}・${q.n}枚）`); }
    assert.ok(same([...app.best], c.best), `${id}：答え（アプリ ${[...app.best].join(' ')}／ここ ${c.best.join(' ')}）`);
    let good = c.best; const next = Math.max(...c.rows.filter((r) => r.far === c.far && !c.best.includes(r.t)).map((r) => r.n), -99), gap = c.n - next; kiruGap = Math.min(kiruGap, gap); assert.ok(gap >= (gone.length || c.far === 0 ? 3 : 4), `${id}：2番目の切り方との差が${gap}枚`);
    if (s.ask === 'high') {
      const mv = Object.fromEntries(c.best.map((t) => [t, mean(less(hand, t), [t], s)])), av = ykTool.krValue(s, c.best), top = Math.max(...Object.values(mv)); for (const t of c.best) assert.ok(Math.abs(mv[t] - av[t]) < 0.01, `${id2(t)}切りの翻（アプリ ${av[t]}／ここ ${mv[t]}）`);
      { const x = c.of(c.best[0]).list[0], s2 = { ...s, seen: [x, x, x] }, av2 = ykTool.krValue(s2, c.best); for (const t of c.best) { const v = mean(less(hand, t), [x, x, x, t], s2); assert.ok(Math.abs(v - av2[t]) < 0.01, `${id2(t)}切りの翻、${M.tileName(x)}が3枚見えているとき（アプリ ${av2[t]}／ここ ${v}）`); if (Math.abs(v - mv[t]) > 0.05) kiruMoved++; } }
      good = c.best.filter((t) => mv[t] > top - 0.05); assert.ok(good.length < c.best.length && c.best.every((t) => good.includes(t) || top - mv[t] >= 0.45), `${id}：高さの差（${Object.values(mv).map((x) => x.toFixed(2)).join('・')}）`); assert.ok(misses.length === c.best.length - good.length || part !== 'takai', `${id}：はずれの説明`);
    } else assert.equal(s.ask, 'cut', `${id}：聞き方`);
    // 答えは、ひとりの牌があればその中から（同じ牌2枚が3つ・くっついた形・テンパイの選び方の回をのぞく）
    if (/^(?:hitori|jun|nokosu|tonari)$/.test(part)) assert.ok(good.every((t) => lone(hand).includes(t)), `${id}：ひとりの牌ではない答え`);
    if (part === 'jun') { const rank = (t) => (!isNum(t) ? 0 : '19'.includes(t[1]) ? 1 : '28'.includes(t[1]) ? 2 : 3), low = Math.min(...lone(hand).map(rank)); assert.ok(same(good, lone(hand).filter((t) => rank(t) === low)), `${id}：切る順番`); }
    if (/^(?:muttsu|atama)$/.test(part)) assert.ok(chunks(hand).filter((g) => g.length > 1).length === (/^atama [37]$/.test(key) ? 5 : 6), `${id}：かたまりの数`);
    assert.ok(misses.every((t) => hand.includes(t) && !good.includes(t)), `${id}：はずれの説明の牌`);
    for (const t of kindsOf(hand)) if (!good.includes(t)) roleOk(hand, t, id);
    // 「ひとりの牌は、AとBです」は、ひとりの牌の全部。「AとBが、ひとりの牌です」は、その中の牌
    const read = (x) => [...x.matchAll(/([1-9])([萬筒索])|([東南西北白發中])/g)].map(([, n, c, z]) => (z ? ALL.find((v) => M.tileName(v) === z) : SUIT_OF[c] + n)), LIST = '((?:(?:[1-9][萬筒索]|[東南西北白發中])[・とも]*)+)', dup = kindsOf(hand).filter((v) => howMany(hand, v) === 2);
    for (const x of [hint, why]) for (const [re, fits] of [[`ひとりの牌は、${LIST}(?:の(\\d)枚)?です`, (l, n) => same(l, lone(hand)) && (!n || +n === l.length)], [`${LIST}が?、ひとりの牌です`, (l) => l.every((v) => lone(hand).includes(v))], [`同じ牌2枚は、${LIST}(?:の2つ|だけ)`, (l) => same(l, dup)]]) for (const m of x.matchAll(new RegExp(re, 'g'))) { kiruLone++; assert.ok(fits(read(m[1]), m[2]), `${id}：${m[0]}`); }
    // 説明の「〜を待つテンパイ」「〜が来れば、あがれます」
    const after = c.of(good[0]); if (/テンパイ/.test(why) && !/テンパイなら/.test(why)) assert.equal(after.far, 0, `${id}：テンパイ`);
    for (const m of why.matchAll(/((?:[1-9][萬筒索][かと]?)+)(?:の(\d+)枚)?(?:を待つテンパイ|が来れば、あがれます|を待ちます)/g)) assert.ok(same(namesIn(m[1]), after.list) && (!m[2] || +m[2] === after.n), `${id}：説明の待ち「${m[0]}」（${after.list.join(' ')}・${after.n}枚）`);
    said([...hand, ...gone, ...c.rows.filter((r) => r.far <= c.far + 1).flatMap((r) => r.list), ...chunks(hand).flatMap(makes)]);
    // 文の中の数：かたまり・タネ・同じ牌2枚・カンチャンの数、牌の枚数、手が進む牌の枚数
    const groups = chunks(hand).filter((g) => g.length > 1), seeds = seedsOf(s);
    for (const x of [hint, why, ...misses.map((k) => plainText(s.misses[k]))]) for (const [re, n] of [['かたまり(?:は|が)(?:もう)?(\\d)つ', () => groups.length], ['タネは(\\d)つ', () => seeds.length], ['カンチャンが、?(\\d)つ(?!重)', () => seeds.filter((g) => num(g[1]) - num(g[0]) === 2).length], ['同じ牌2枚が、?(\\d)つ(?!多い)', () => dup.length], ['手が進む牌は(\\d+)枚', () => after.n]]) for (const m of x.matchAll(new RegExp(re, 'g'))) { kiruNums++; assert.equal(+m[1], n(), `${id}：${m[0]}`); }
    for (const x of [hint, why, ...misses.map((k) => plainText(s.misses[k]))]) for (const m of x.matchAll(/(?<!・)([1-9][萬筒索]|[東南西北白發中])[はの](\d)枚(?=あるので|だけなので|で|は|と|なので|あります)/g)) { kiruNums++; assert.equal(howMany(hand, read(m[1])[0]), +m[2], `${id}：${m[0]}`); }
    // 「8索9索は、7索だけを待つペンチャン」「2萬だけを待つ1萬3萬（カンチャン）」
    for (const m of [...why.matchAll(/([1-9][萬筒索][1-9][萬筒索])は、([1-9][萬筒索])だけを待つ(カンチャン|ペンチャン)/g)].map((m) => [m[0], m[1], m[2], m[3]]).concat([...why.matchAll(/([1-9][萬筒索])だけを待つ([1-9][萬筒索][1-9][萬筒索])（(カンチャン|ペンチャン)）/g)].map((m) => [m[0], m[2], m[1], m[3]]))) { const g = read(m[1]); kiruNums++; assert.ok(same(makes(g), read(m[2])) && (num(g[1]) - num(g[0]) === 2) === (m[3] === 'カンチャン') && seeds.some((x) => same(x, g)), `${id}：${m[0]}`); }
    if (SAYS[key]) { kiruSaid.add(key); const [ok, ...must] = [SAYS[key](s, c, a)].flat(); assert.ok(ok, `${id}：説明の中身が、計算と合わない`); for (const x of must) { kiruNums++; assert.ok(`${hint}／${why}`.includes(x), `${id}：説明に「${x}」がない`); } }
  });
  assert.equal(kiruSaid.size, Object.keys(SAYS).length, `確かめていない説明：${Object.keys(SAYS).filter((k) => !kiruSaid.has(k)).join('、')}`);
  assert.deepEqual([kiru.length, kiruProblems], [14, 66], '何を切る：レッスンと問題の数');
  assert.ok(kiruLone >= 14 && kiruMoved > 0 && kiruNums >= 50, `確かめた文 ${kiruLone}・${kiruNums}、枚数で変わった高さ ${kiruMoved}`);
  // ── 説明のページの、数と図
  const page = (part, k = 0) => kiru.find((l) => l.id === `mahjong.kiru-${part}`).steps.filter((s) => s.type === 'teach')[k], words = (part, k) => plainText(page(part, k).body).replace(/\s+/g, ' '), cutOf = (part, k) => cuts([...page(part, k).kiru]);
  const friends = (t) => ALL.filter((x) => x === t || (isNum(t) && x[0] === t[0] && Math.abs(num(x) - num(t)) <= 2)).reduce((a, x) => a + 4 - (x === t ? 1 : 0), 0);
  { const w = words('jun'), m = [...w.matchAll(/(字牌|1・9|2・8|3〜7)(\d+)枚/g)].map((x) => [x[1], +x[2]]); assert.deepEqual(m, [['字牌', friends('z1')], ['1・9', friends('p1')], ['2・8', friends('p2')], ['3〜7', friends('p5')]], '説明：ひとりの牌を育てる枚数'); assert.ok(friends('p3') === friends('p5') && friends('p9') === friends('p1') && friends('p8') === friends('p2') && w.includes(`${friends('p5')}枚です`), '説明：5筒の枚数'); }
  { const w = words('kazu'), n = (x) => makes(x).reduce((a, t) => a + 4 - howMany(x, t), 0); assert.deepEqual([...w.matchAll(/(\d+)枚/g)].slice(0, 6).map((x) => +x[1]), [4, n(['m3', 'm4']), n(['m3', 'm5']), n(['m1', 'm2']), 2, n(['m7', 'm7'])].map((v, k) => (k === 0 ? 4 : v)), `説明：タネの枚数「${w}」`); }
  { const g = [...page('tonari').kiru], list = ALL.filter((t) => chain(g, t) > 0), n = list.reduce((a, t) => a + 4 - howMany(g, t), 0); assert.ok(list.join(' ') === 'm1 m2 m3 m4 m5 m6 m7 m8' && n === 28 && /1萬から8萬まで、8種類の28枚/.test(words('tonari')) && chain(g, 'm2') === 2 && chain(g, 'm7') === 2 && /19枚/.test(words('tonari')), '説明：3456 を育てる牌'); }
  { const g = chunks([...page('nokosu').kiru]); assert.ok(same(makes(g[0]), ['p2', 'p3', 'p5']) && same(makes(g[1]), ['s2', 's4']), '説明：334 と 135'); }
  { const c = cutOf('hitori'); assert.ok(same(c.best, ['z1']) && c.far === 0 && same(lone([...page('hitori').kiru]), ['z1']), '図：ひとりの牌を切ってテンパイ'); }
  { const c = cutOf('muttsu'); assert.ok(same(c.best, ['p1', 'p2']) && /1筒か2筒を切ります/.test(words('muttsu')), '図：6つのかたまり'); }
  { const c = cutOf('atama'), d = cutOf('atama', 1); assert.ok(same(c.best, ['s7', 's9']) && /7索9索/.test(words('atama')) && same(d.best, ['m6', 'p8', 's1']), '図：頭を残す'); }
  { const c = cutOf('tenpai'); assert.ok(same(c.best, ['s6']) && has(c.of('s6').list, 's2 s5') && c.of('s6').n === 8 && has(c.of('s3').list, 's5') && c.of('s3').n === 4, '図：待ちを選ぶ'); }
  { const g = page('itsutsu').groups; assert.ok(g.length === 5 && g.filter((x) => setsIn([...x]) === 1).length === 4 && g[4][0] === g[4][1], '図：あがりの形'); }
  assert.ok(same(lone([...page('wakeru').kiru]), ['z4']) && chunks([...page('wakeru').kiru]).length === 4, '図：4種類のかたまり');
}

// ── 将棋「駒得の手筋」 ──
const BIG = S.BIG, DEPTH = 9;   // 時間ではなく深さで読むので、結果は毎回同じ
const same = (a, b) => (a.from || null) === (b.from || null) && a.to === b.to && (a.drop || null) === (b.drop || null);
const find = (st, a) => S.allLegalMoves(st, BIG).filter((m) => same(m, a));
const MAX = { P: 18, L: 4, N: 4, S: 4, G: 4, B: 2, R: 2, K: 2 };
/** 局面として正しいか：駒の数・二歩・行き所のない駒・手番でない側への王手 */
function lint(id, st) {
  const n = {}, files = new Set();
  for (const [q, p] of Object.entries(st.board)) {
    const k = S.baseOf(p), w = S.colorOf(p) === 'w', row = w ? 10 - q[1] : Number(q[1]);
    n[k] = (n[k] || 0) + 1;
    assert.ok(q[0] >= 1 && q[0] <= 9 && q[1] >= 1 && q[1] <= 9, `${id}：盤の外 ${q}`);
    if (p === 'P' || p === 'p') { const f = p + q[0]; assert.ok(!files.has(f), `${id}：${q[0]}筋が二歩`); files.add(f); }
    if (!S.isPromoted(p)) assert.ok(!((k === 'P' || k === 'L') && row === 1) && !(k === 'N' && row <= 2), `${id}：行き所のない駒 ${q}`);
  }
  for (const c of ['b', 'w']) for (const [k, m] of Object.entries(st.hands[c])) n[k] = (n[k] || 0) + m;
  for (const [k, m] of Object.entries(n)) assert.ok(m <= MAX[k], `${id}：${k}が${m}枚`);
  assert.equal(n.K, 2, `${id}：玉の数`);
  assert.ok(!S.inCheck(st.board, S.opponent(st.turn), BIG), `${id}：手番でない側に王手がかかっている`);
}
/** 答えが、ほかのどの手よりも need 点（歩＝1点）以上得か */
function best(id, st, answers, need) {
  for (const a of answers) assert.ok(find(st, a).length, `${id}：答え ${JSON.stringify(a)} が指せない`);
  const all = S.allLegalMoves(st, BIG), isAnswer = (m) => answers.some((a) => same(m, a));
  const yes = all.filter(isAnswer), no = all.filter((m) => !isAnswer(m));
  const v = (only) => S.deep.think(st, BIG, { depth: DEPTH, timeMs: 20000, only }).score / 160;
  const gap = v(yes) - v(no);
  assert.ok(gap >= need, `${id}：ほかの手との差が ${gap.toFixed(1)}点しかない`);
  return gap;
}
let problems = 0, low = [Infinity, ''];
for (const l of koma) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}問目`;
  if (s.type === 'danger') { problems++; lint(id, s.state); assert.ok(K.hanging('shogi', s.state.board, 'w', BIG).length > 1, `${id}：取れる駒がない`); return; }
  if (s.type === 'quiz') { assert.ok(s.choices[s.answer], `${id}：答えの番号`); return; }
  if (s.type !== 'bestmove') return;
  problems++; lint(id, s.state);
  const gap = best(id, s.state, s.answers, 1.5);
  if (gap < low[0]) low = [gap, id];
  if (!s.follow) return;
  for (const a of s.answers) for (const m of find(s.state, a)) {
    const mid = S.applyMove(s.state, m, BIG), r = find(mid, s.follow.reply).find((q) => !!q.promote === !!s.follow.reply.promote);
    assert.ok(r, `${id}：相手の応手が指せない`);
    const next = S.applyMove(mid, r, BIG), ok = s.follow.answers.filter((q) => find(next, q).length);
    assert.ok(ok.length, `${id}：続きの答えが指せない`);
    assert.ok(ok.every((q) => next.board[q.to]), `${id}：続きの答えが、駒を取る手になっていない`);
  }
});

// ── 将棋「玉の守り方」 ──
// 詰みの読みは、王手をかける手を全部たどる（時間ではなく手数で止めるので、結果は毎回同じ）
const mamori = games.find((g) => g.id === 'shogi').chapters.find((c) => c.title.endsWith('玉の守り方')).lessons;
const nameOf = (m) => `${m.from || `*${m.drop}`}${m.to}`, matedIn = (st, n) => !!S.findMateIn(st, n, BIG, 1e9);
/** 手順を最後まで指せて、詰みで終わるか */
const endsInMate = (st, line) => {
  for (const x of line) { const m = find(st, x).find((q) => !!q.promote === !!x.promote); if (!m) return false; st = S.applyMove(st, m, BIG); }
  return S.isMate(st, BIG);
};
/** 2枚から同時に王手されている形は、片方が動いて、後ろの飛・角・香の道が開いたときだけ起こる */
const canBeDouble = (st, king, [a, b]) => [[a, b], [b, a]].some(([line, mover]) => {
  if (!['R', 'B', 'L'].includes(S.baseOf(st.board[line.from]))) return false;
  const [kf, kr] = S.idx(king), [f, r] = S.idx(line.from), df = Math.sign(kf - f), dr = Math.sign(kr - r), p = st.board[mover.from];
  for (let i = f + df, j = r + dr; i !== kf || j !== kr; i += df, j += dr) {
    const q = S.sq(i, j), b2 = { ...st.board }; delete b2[mover.from];
    if (!b2[q] && [p, p.replace('+', '')].some((x) => S.pseudoMoves({ ...b2, [q]: x }, q, BIG).includes(mover.from))) return true;
  }
  return false;
});
let guards = 0;
const seenBoards = new Map();
for (const l of mamori) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}番目`;
  if (s.type === 'teach' || s.type === 'play') return;
  guards++;
  if (s.type === 'quiz') { assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：答えの番号か、まちがいの理由がない`); return; }
  const st = s.state || { board: s.board, hands: S.emptyHands(), turn: 'b' }, king = S.findKing(st.board, 'b');
  lint(id, st);
  const checkers = K.attackers('shogi', st.board, king, 'w', BIG), sig = JSON.stringify(st);
  assert.ok(checkers.length < 2 || (checkers.length === 2 && canBeDouble(st, king, checkers)), `${id}：実戦では起こらない両王手`);
  assert.ok(!seenBoards.has(sig + s.type), `${id}：${seenBoards.get(sig + s.type)}と同じ局面`); seenBoards.set(sig + s.type, id);
  if (s.type === 'targets') {
    const to = S.pseudoMoves(st.board, king, BIG), safe = to.filter((q) => !S.inCheck(S.applyMove(st, { from: king, to: q }, BIG).board, 'b', BIG));
    assert.ok(s.from === king && checkers.length && safe.length && safe.length < to.length, `${id}：逃げられるマスと、逃げられないマスの両方がない`);
    return;
  }
  if (s.type === 'threat') {
    const foe = { ...st, turn: 'w' }, to = new Set(S.findMateIn1(foe, BIG).map((m) => m.to));
    assert.ok(!checkers.length && to.size === (/2つあります/.test(s.prompt) ? 2 : 1), `${id}：詰まされるマスが ${[...to].join('・') || 'ない'}`);
    return;
  }
  const all = S.allLegalMoves(st, BIG), isAnswer = (m) => s.answers.some((a) => same(a, m));
  for (const a of s.answers) assert.ok(find(st, a).length, `${id}：答え ${nameOf(a)} が指せない`);
  for (const k of Object.keys(s.misses || {})) assert.ok(all.some((m) => nameOf(m) === k && !isAnswer(m)), `${id}：説明のある手 ${k} が、指せないか、答えになっている`);
  const wrong = all.filter((m) => !isAnswer(m)).map((m) => S.applyMove(st, m, BIG));
  for (const m of all.filter(isAnswer)) assert.ok(!matedIn(S.applyMove(st, m, BIG), 5), `${id}：答えの ${nameOf(m)} でも、5手以内に詰まされる`);
  // 「取ってください」のように、守り方を指定した問題（soft）では、ほかの守り方でも詰まされないことがある
  if (!s.soft) for (const x of wrong) assert.ok(matedIn(x, 1) || matedIn(x, 3) || (s.lines || []).some((q) => endsInMate(x, q)), `${id}：答えのほかに、詰まされない手がある`);
  for (const q of s.lines || []) assert.ok(wrong.some((x) => endsInMate(x, q)), `${id}：使われない詰みの手順がある`);
  // 対局のめあて「玉を守る」：王手や詰まされる形を防いだ手だけをほめる
  const danger = checkers.length || S.findMateIn1({ ...st, turn: 'w' }, BIG).length;
  for (const m of all) {
    const after = S.applyMove(st, m, BIG), praised = checkGoals(['shogi.guard'], { before: st.board, after: after.board, move: m, color: 'b', ctx: BIG, turns: { before: st, after } }).length > 0;
    assert.equal(praised, !!danger && !matedIn(after, 1), `${id}：${nameOf(m)} を${praised ? 'ほめている' : 'ほめていない'}`);
  }
});

// ── 将棋「1手詰め」 ──
// アプリのルール（S）を使わずに、駒の動きの表だけで詰みを数える。[右へ, 下へ, どこまでも進むか]。先手から見た向き
const G1 = [[0, -1], [-1, -1], [1, -1], [-1, 0], [1, 0], [0, 1]], DIAG = [[-1, -1], [1, -1], [-1, 1], [1, 1]], ORTH = [[0, -1], [-1, 0], [1, 0], [0, 1]], far = (d) => d.map((x) => [...x, 1]);
const WALK = { P: [[0, -1]], L: far([[0, -1]]), N: [[-1, -2], [1, -2]], S: [[0, -1], ...DIAG], G: G1, '+P': G1, '+L': G1, '+N': G1, '+S': G1, K: [...DIAG, ...ORTH], B: far(DIAG), R: far(ORTH), '+B': [...far(DIAG), ...ORTH], '+R': [...far(ORTH), ...DIAG] };
const isW = (p) => p !== p.toUpperCase(), bare = (p) => p.replace('+', '').toUpperCase(), kindIn = (p) => (p[0] === '+' ? '+' : '') + bare(p), onBoard = (f, r) => f >= 1 && f <= 9 && r >= 1 && r <= 9;
/** q の駒が利いているマス（自分の駒がいるマスも入れる）。盤の筋は右から左へ数えるので、左右は逆になるが、動きは左右対称 */
const eyes = (b, q) => WALK[kindIn(b[q])].flatMap(([x, y, run]) => { const out = [], s = isW(b[q]) ? -1 : 1; for (let f = +q[0] + x * s, r = +q[1] + y * s; onBoard(f, r); f += x * s, r += y * s) { out.push(`${f}${r}`); if (!run || b[`${f}${r}`]) break; } return out; });
const seenBy = (b, q, white) => Object.keys(b).filter((x) => isW(b[x]) === white && eyes(b, x).includes(q)), kingAt = (b, k) => Object.keys(b).find((q) => b[q] === k);
/** 相手の玉が詰んでいるか。相手がどんな持ち駒を持っていてもよいように、間にマスがあれば、詰みとは数えない */
const matedByHand = (b) => {
  const k = kingAt(b, 'k'), by = seenBy(b, k, false), { [k]: king, ...rest } = b;
  if (!by.length) return false;
  for (const q of eyes(b, k)) if (!(b[q] && isW(b[q])) && !seenBy({ ...rest, [q]: king }, q, false).length) return false;
  if (by.length > 1) return true;
  for (const x of seenBy(b, by[0], true)) { if (x === k) continue; const { [x]: p, ...o } = b; if (!seenBy({ ...o, [by[0]]: p }, k, false).length) return false; }
  return kindIn(b[by[0]]) === 'N' || Math.max(Math.abs(k[0] - by[0][0]), Math.abs(k[1] - by[0][1])) === 1;
};
/** 先手が指せる手を全部ためして、詰む手だけを返す（'*G52'・'2322+'・'2322' の形） */
const matesByHand = ({ board: b, hands }) => {
  const out = [], stuck = (k, r) => (r === 1 && 'PLN'.includes(k)) || (r === 2 && k === 'N'), put = (name, n) => { if (!seenBy(n, kingAt(n, 'K'), true).length && matedByHand(n)) out.push(name); };
  for (const q of Object.keys(b)) if (!isW(b[q])) for (const to of eyes(b, q)) {
    if (b[to] && !isW(b[to])) continue;
    const { [q]: p, ...o } = b, r = +to[1], up = p[0] !== '+' && !'GK'.includes(p) && (r <= 3 || +q[1] <= 3);
    if (p[0] === '+' || !stuck(p, r)) put(q + to, { ...o, [to]: p });
    if (up) put(`${q}${to}+`, { ...o, [to]: `+${p}` });
  }
  for (const k of Object.keys(hands.b)) for (let f = 1; f <= 9; f++) for (let r = 1; r <= 9; r++) {
    const to = `${f}${r}`;
    if (b[to] || stuck(k, r) || k === 'P') continue;   // 歩を打って詰ますのは、反則（打ち歩詰め）
    put(`*${k}${to}`, { ...b, [to]: k });
  }
  return out;
};
const { checkWays, mateAnswer, tsumeReply, moveKey } = wazaTool, KAN = '一二三四五六七八九', sqOf = (x) => `${x[0]}${KAN.indexOf(x[1]) + 1}`, jpOf = (q) => `${q[0]}${KAN[q[1] - 1]}`;
const W0 = { hands: S.emptyHands(), turn: 'w' }, FULLHAND = { P: 2, L: 2, N: 2, S: 2, G: 2, B: 2, R: 2 }, PIECES = { '「と」': '+P', 成香: '+L', 成桂: '+N', 成銀: '+S', 馬: '+B', 竜: '+R', 飛車: 'R', 飛: 'R', 角: 'B', 金: 'G', 銀: 'S', 桂: 'N', 香: 'L', 歩: 'P', 玉: 'K' };
/** 文に出てくる「6三の銀」が、盤（boards のどれか）にほんとうにいるか */
const sayRight = (id, text, boards) => { for (const [all, q, name] of String(text || '').replace(/<[^>]+>/g, '').matchAll(/([1-9][一二三四五六七八九])の(「と」|成香|成桂|成銀|飛車|[馬竜飛角金銀桂香歩玉])/g)) assert.ok(boards.some((b) => b[sqOf(q)] && S.kindOf(b[sqOf(q)]) === PIECES[name]), `${id}：「${all}」が、盤にいない`); };
const mirror = (b) => Object.fromEntries(Object.entries(b).map(([q, p]) => [`${10 - q[0]}${q[1]}`, p])), shapeOf1 = (b, h) => JSON.stringify([Object.entries(b).filter(([, p]) => p !== 'K').sort(), h.b]);
// いまある将棋の問題と、同じ形（左右を入れかえた形も）を出していないか
const olds = new Map();
for (const c of games.find((g) => g.id === 'shogi').chapters) for (const l of c.lessons) if (!tsumi.includes(l)) l.steps.forEach((s, i) => { if (s.state?.board) olds.set(shapeOf1(s.state.board, s.state.hands), `${l.id} ${i + 1}番目`); });
let tsume = 0, shownReplies = 0;
for (const l of tsumi) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}番目`;
  if (s.type === 'play') { assert.ok(s.variant === 'shuban' && s.goals.includes('shogi.tsume'), `${id}：対局の種類`); return; }
  const pic = s.board?.position, W = W0;
  if (pic) {
    // 図：駒の動き・ふさがっているマス・逃げ道の印が、盤と合っているか。気づいていない1手詰めが残っていないか
    const at = (m) => Object.keys(s.board.marks || {}).filter((q) => s.board.marks[q] === m).sort().join(' '), k = S.findKing(pic, 'w');
    for (const a of s.board.arrows || []) assert.ok(eyes(pic, a.from).includes(a.to), `${id}：矢印 ${a.from}→${a.to} が、駒の動きと合わない`);
    if (!k) assert.equal(at('move'), eyes(pic, Object.keys(pic)[0]).sort().join(' '), `${id}：駒の動きの印`);
    else {
      const free = S.legalMovesFrom({ ...W, board: pic }, k, BIG).map((m) => m.to).sort(), shut = eyes(pic, k).filter((q) => !free.includes(q) && !(pic[q] && isW(pic[q])) && at('last') !== q).sort();
      if (at('target') || at('kiki')) assert.deepEqual([at('target'), at('kiki')], [free.join(' '), shut.join(' ')], `${id}：逃げ道と、ふさがっているマスの印`);
      if (!S.inCheck(pic, 'w', BIG)) assert.equal(S.findMateIn1({ board: pic, hands: S.emptyHands(), turn: 'b' }, BIG).length, 0, `${id}：図に1手詰めが残っている`);
    }
    sayRight(id, s.body || `${s.prompt}${s.why}${s.choices.map((c) => c.t).join()}`, [pic]);
  }
  if (s.type === 'teach') return;
  tsume++;
  assert.ok(!/さっき|いま見つけた|今度は|こんどは|前の問題|上の図/.test(`${s.prompt}${s.hint || ''}${s.why || ''}`), `${id}：1問だけ出すと、意味が通らない文がある`);
  if (s.type === 'quiz') {
    assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：答えの番号か、まちがいの理由がない`);
    if (pic) { const by = seenBy(pic, '22', false); assert.deepEqual([by.join(), eyes(pic, '35').sort().join(), eyes(pic, '24').join()], ['88', '23,43', '23'], `${id}：支えている駒の説明`); assert.equal(s.choices[s.answer].t, '8八の角', id); }
    return;
  }
  if (s.type === 'targets') {
    const free = S.legalMovesFrom({ ...W, board: s.board }, s.from, BIG).map((m) => m.to);
    lint(id, { board: s.board, hands: S.emptyHands(), turn: 'b' });
    assert.ok(s.board[s.from] === 'k' && s.prompt.includes(`（${jpOf(s.from)}）`) && free.length && free.length < S.pseudoMoves(s.board, s.from, BIG).length, `${id}：逃げられるマスと、逃げられないマスの両方がない`);
    return sayRight(id, s.why, [s.board]);
  }
  const st = s.state;
  if (s.type === 'matecheck') {
    // 詰んでいるか、防ぎ方が1種類だけか。問題文の駒とマスが、王手の駒と同じか
    const d = checkWays(st, BIG), ways = ['run', 'take', 'block'].filter((k) => d[k].length), said = s.prompt.match(/([1-9][一二三四五六七八九])(?:に|の)(飛車|金|銀|角)/);
    lint(id, { ...st, turn: 'b', board: Object.fromEntries(Object.entries(st.board).filter(([q]) => q !== s.last)) });
    assert.ok(st.turn === 'w' && d.by.join() === s.last && ways.length <= 1, `${id}：防ぎ方が ${ways.join('・') || 'ない'}（王手の駒 ${d.by}）`);
    assert.equal(mateAnswer(d) === 'mate', S.isMate(st, BIG), `${id}：詰みの判定`);
    assert.ok(said && sqOf(said[1]) === s.last && PIECES[said[2]] === st.board[s.last], `${id}：問題文の駒が、盤とちがう`);
    assert.match(s.why, { mate: /だから、詰みです|条件が、全部そろって/, run: /逃げられます/, take: /取れます|取られる/, block: /間に/ }[mateAnswer(d)], `${id}：説明が、答えとちがう`);
    return sayRight(id, s.why, [st.board]);
  }
  assert.ok(s.type === 'bestmove' && s.tsume, `${id}：問題の種類 ${s.type}`);
  lint(id, st);
  assert.ok(!S.inCheck(st.board, 'b', BIG), `${id}：自分の玉に王手がかかっている`);
  const all = S.allLegalMoves(st, BIG), names = all.map(moveKey), answer = s.answers.map(moveKey), win = all.find((m) => moveKey(m) === answer[0]);
  // 詰む手は、答えの1つだけ：アプリのルールと、別の数え方の両方で
  assert.deepEqual([...S.findMateIn1(st, BIG).map(moveKey)], [...answer], `${id}：詰む手`);
  assert.deepEqual(matesByHand(st), [...answer], `${id}：別の数え方での、詰む手`);
  const done = S.applyMove(st, win, BIG);
  assert.ok(S.isMate({ ...done, hands: { ...done.hands, w: FULLHAND } }, BIG), `${id}：相手の持ち駒によっては、詰まない`);
  // 歩も持っている問題は、同じマスに歩を打つと、ほんとうに打ち歩詰めになるか
  if (st.hands.b.P) assert.ok(win.drop && S.isMate(S.applyMove(st, { drop: 'P', to: win.to }, BIG), BIG) && !S.legalDrops(st, 'P', BIG).includes(win.to), `${id}：歩を打っても、打ち歩詰めにならない`);
  const sig = shapeOf1(st.board, st.hands), flip = shapeOf1(mirror(st.board), st.hands);
  assert.ok(!olds.has(sig) && !olds.has(flip), `${id}：${olds.get(sig) || olds.get(flip)}と同じ形`); olds.set(sig, id);
  // 文章：何手詰めか・駒の名前とマス・ヒントで答えのマスを言っていないか
  assert.ok(/1手で詰まして/.test(s.prompt) && s.hint && s.why, `${id}：問題文・ヒント・説明`);
  assert.ok(!(s.prompt + s.hint).includes(jpOf(win.to)), `${id}：ヒントか問題文で、答えのマス（${jpOf(win.to)}）を言っている`);
  sayRight(id, s.prompt + s.hint, [st.board]); sayRight(id, s.why, [st.board, done.board]);
  for (const [k, t] of Object.entries(s.misses || {})) { const m = all[names.indexOf(k)]; assert.ok(m && k !== answer[0], `${id}：説明のある手 ${k} が、指せないか、答えになっている`); sayRight(id, t, [st.board, S.applyMove(st, m, BIG).board]); }
  // まちがいの王手のあとに見せる手：指せる手で、エンジンの読みで、いちばん良い手とほとんど変わらないか。すぐ詰まされる手は、ほかに手があれば見せない
  for (const [k, r] of Object.entries(s.replies || {})) { const m = all[names.indexOf(k)], n = m && S.applyMove(st, m, BIG); assert.ok(n && S.inCheck(n.board, 'w', BIG) && S.allLegalMoves(n, BIG).some((x) => moveKey(x) === r), `${id}：見せる手 ${k} → ${r} が指せない`); }
  for (const m of all) {
    const n = S.applyMove(st, m, BIG);
    if (!S.inCheck(n.board, 'w', BIG) || S.isMate(n, BIG)) continue;
    shownReplies++;
    const d = checkWays(n, BIG), r = tsumeReply(s, m, n, BIG, d), soon = (x) => S.findMateIn1(S.applyMove(n, x, BIG), BIG).length > 0, ways = [...d.run, ...d.take, ...d.block];
    assert.ok(ways.includes(r) && (!soon(r) || ways.every(soon)), `${id}：${moveKey(m)} のあと、すぐ詰まされる ${moveKey(r)} を見せている`);
    const v = (x) => S.deep.think(n, BIG, { depth: 6, timeMs: 1e6, only: [x] }).score;
    assert.ok(ways.length === 1 || v(r) >= Math.max(...ways.map(v)) - 500, `${id}：${moveKey(m)} のあとに見せる ${moveKey(r)} が、相手にとって悪い手`);
  }
});
// 終盤から始まる対局：駒が40枚そろっていて、まだ1手詰めも3手詰めもなく、こちらが1回休んでも詰まされない。めあて「玉を詰ます」は、王手でない・タダで取られない・すぐ詰まされない手だけをほめる
shuban.forEach((x, i) => {
  const st = shubanStart(i), id = `終盤の${i + 1}番目（${x.foe}）`, n = {};
  lint(id, st);
  for (const k of [...Object.values(st.board).map(S.baseOf), ...['b', 'w'].flatMap((c) => Object.entries(st.hands[c]).flatMap(([k, m]) => Array(m).fill(k)))]) n[k] = (n[k] || 0) + 1;
  assert.deepEqual(Object.entries(n).sort(), Object.entries({ ...MAX, K: 2 }).sort(), `${id}：駒の枚数`);
  assert.ok(!S.inCheck(st.board, 'b', BIG) && !matedIn(st, 1) && !matedIn(st, 3) && !matedIn({ ...st, turn: 'w' }, 1) && !matedIn({ ...st, turn: 'w' }, 3), `${id}：もう詰みがある`);
  const runs = (b) => S.legalMovesFrom({ ...W0, board: b }, S.findKing(b, 'w'), BIG).length;
  let praisedMoves = 0;
  for (const m of S.allLegalMoves(st, BIG).filter((x, k) => x.from || k % 11 === 0)) {   // 打つ手は、11手に1つだけ調べる
    const after = S.applyMove(st, m, BIG), got = checkGoals(['shogi.tsume'], { before: st.board, after: after.board, move: m, color: 'b', ctx: BIG, turns: { before: st, after } })[0];
    const want = !S.inCheck(after.board, 'w', BIG) && !K.hanging('shogi', after.board, 'b', BIG).some((h) => h.sq === m.to) && !matedIn(after, 1) && (runs(after.board) < runs(st.board) || matedIn({ ...after, turn: 'b' }, 1));
    assert.equal(!!got, want, `${id}：${moveKey(m)} を${got ? 'ほめている' : 'ほめていない'}`); if (got) praisedMoves++;
  }
  assert.ok(praisedMoves, `${id}：ほめられる手が1つもない`);
  // 書き出した棋譜（KIF）の、始まりの局面の図が、盤と同じか
  const KIFNAME = { P: '歩', L: '香', N: '桂', S: '銀', G: '金', B: '角', R: '飛', K: '玉', '+R': '龍', '+B': '馬' }, rows = toKIF([st], '', BIG, { start: st }).split('\n').filter((x) => x[0] === '|');
  const drawn = rows.flatMap((row, r) => row.slice(1, 19).match(/../g).map((c, k) => [`${9 - k}${r + 1}`, c]).filter(([, c]) => c !== ' ・'));
  assert.deepEqual(Object.fromEntries(drawn), Object.fromEntries(Object.entries(st.board).map(([q, p]) => [q, `${isW(p) ? 'v' : ' '}${KIFNAME[kindIn(p)]}`])), `${id}：棋譜の図`);
});
// 逃げ道を減らす手でも、次にこちらが詰まされる（相手が金を持っていて、5八に打たれる）なら、ほめない
for (const [w, ok] of [[{}, true], [{ G: 1 }, false]]) {
  const st = { board: { 51: 'k', 57: 'p', 59: 'K' }, hands: { b: { G: 1 }, w }, turn: 'b' }, move = { drop: 'G', to: '53' }, after = S.applyMove(st, move, BIG);
  assert.equal(checkGoals(['shogi.tsume'], { before: st.board, after: after.board, move, color: 'b', ctx: BIG, turns: { before: st, after } }).length > 0, ok, `めあて「玉を詰ます」：相手の持ち駒が ${JSON.stringify(w)} のとき`);
}

// ── 将棋「合駒のある3手詰め」 ──
// 相手は残りの駒を全部持つ。どう防がれても（合駒をふくむ）次の1手で詰む初手が、1つだけか。アプリのルールは使わずに、上の表だけで調べる
let aigoma = 0, aigomaReplies = 0, byHand = null;   // byHand＝アプリのルールを使わない読み（下の「3手詰め」でも使う）
{
  const less = (b, q) => { const { [q]: _, ...o } = b; return o; }, safe = (b, k) => !seenBy(b, kingAt(b, k), k === 'K').length, dead = (k, r, white) => { const d = white ? 10 - r : r; return ('PL'.includes(k) && d === 1) || (k === 'N' && d <= 2); };
  /** 先手の王手ぜんぶ：[手の名前, 盤, 残りの持ち駒, 言い方] */
  const checksBy = ({ board: b, hands }) => {
    const out = [], NAME = { P: '歩', L: '香', N: '桂', S: '銀', G: '金', B: '角', R: '飛', '+B': '馬', '+R': '竜', '+P': 'と' }, add = (name, n, h, ja) => { if (safe(n, 'K') && !safe(n, 'k')) out.push([name, n, h, ja]); };
    for (const q of Object.keys(b)) if (!isW(b[q])) for (const to of eyes(b, q)) {
      if (b[to] && (!isW(b[to]) || b[to] === 'k')) continue;
      const p = b[q], h = { ...hands.b }; if (b[to]) h[bare(b[to])] = (h[bare(b[to])] || 0) + 1;
      if (p[0] === '+' || !dead(p, +to[1], false)) add(q + to, { ...less(b, q), [to]: p }, h, `${jpOf(to)}${NAME[p]}`);
      if (p[0] !== '+' && !'GK'.includes(p) && (+to[1] <= 3 || +q[1] <= 3)) add(`${q}${to}+`, { ...less(b, q), [to]: `+${p}` }, h, `${jpOf(to)}${NAME[p]}成`);
    }
    for (const [k, n] of Object.entries(hands.b)) if (n) for (let f = 1; f <= 9; f++) for (let r = 1; r <= 9; r++) { const to = `${f}${r}`; if (b[to] || dead(k, r, false) || (k === 'P' && (Object.keys(b).some((q) => q[0] === to[0] && b[q] === 'P') || matedByHand({ ...b, [to]: 'P' })))) continue; const h = { ...hands.b, [k]: n - 1 }; if (!h[k]) delete h[k]; add(`*${k}${to}`, { ...b, [to]: k }, h, `${jpOf(to)}${NAME[k]}打`); }
    return out;
  };
  /** 王手の防ぎ方ぜんぶ：[どう防いだか, 盤]。逃げる・王手の駒を取る・間に入れる（持ち駒 w のどれでも） */
  const guards = (b, w) => {
    const k = kingAt(b, 'k'), by = seenBy(b, k, false), out = [], add = (how, n) => { if (safe(n, 'k')) out.push([how, n]); };
    for (const q of eyes(b, k)) if (!(b[q] && isW(b[q]))) add(`玉${q}`, { ...less(b, k), [q]: 'k' });
    if (by.length > 1) return out;
    const c = by[0], df = k[0] - c[0], dr = k[1] - c[1], d = Math.max(Math.abs(df), Math.abs(dr)), gap = kindIn(b[c]) === 'N' ? [] : Array.from({ length: d - 1 }, (_, i) => `${+c[0] + Math.sign(df) * (i + 1)}${+c[1] + Math.sign(dr) * (i + 1)}`);
    for (const to of [c, ...gap]) for (const x of seenBy(b, to, true)) if (x !== k) add(`${x}${to}`, { ...less(b, x), [to]: b[x] });
    for (const to of gap) for (const [kind, n] of Object.entries(w)) if (n && !dead(kind, +to[1], true) && !(kind === 'P' && Object.keys(b).some((q) => q[0] === to[0] && b[q] === 'p'))) add(`${kind}*${to}`, { ...b, [to]: kind.toLowerCase() });
    return out;
  };
  byHand = { checksBy, guards };
  const l = games.find((g) => g.id === 'shogi').chapters.flatMap((c) => c.lessons).find((x) => x.id === 'shogi.dojo-aigoma'), WHOLE = { P: 18, L: 4, N: 4, S: 4, G: 4, B: 2, R: 2, K: 2 }, shapes = new Set();
  l.steps.forEach((s, i) => {
    if (s.type === 'teach') return;
    const id = `${l.id} ${i + 1}番目`, st = s.state, sum = {}; aigoma++;
    for (const p of Object.values(st.board)) sum[bare(p)] = (sum[bare(p)] || 0) + 1; for (const h of Object.values(st.hands)) for (const [k, n] of Object.entries(h)) sum[k] = (sum[k] || 0) + n;
    assert.deepEqual(Object.fromEntries(Object.entries(sum).sort()), Object.fromEntries(Object.entries(WHOLE).sort()), `${id}：駒の数（相手は残りを全部持つ）`);
    const shape = [shapeOf1(st.board, st.hands), shapeOf1(mirror(st.board), st.hands)]; assert.ok(!shape.some((x) => shapes.has(x)), `${id}：前の問題と、同じ形`); shape.forEach((x) => shapes.add(x));
    assert.equal(matesByHand(st).length, 0, `${id}：1手で詰む`);
    const good = checksBy(st).filter(([, n, h]) => guards(n, st.hands.w).every(([, m]) => { aigomaReplies++; return matesByHand({ board: m, hands: { b: h } }).length; }));
    assert.deepEqual(good.map((x) => x[3]), [s.why.match(/^初手は(.+?)。/)[1]], `${id}：詰む初手`);
    assert.equal(guards(good[0][1], st.hands.w).some(([how]) => how.includes('*')), /合駒で防ごうとします/.test(s.hint), `${id}：ヒントの、合駒ができるかどうか`);
    // 8問目の解説：1二に合駒 → 2一金打、玉が2二へ → 2三金打、はなれた所からの香には 1三に合駒 → 玉が1二へ
    if (/1二に合駒をされても/.test(s.why)) {
      const [, n, h] = good[0], w = st.hands.w; assert.deepEqual(guards(n, w).map(([how]) => how).sort(), ['玉22', ...'BGLNPRS'.split('').map((k) => `${k}*12`)].sort(), `${id}：防ぎ方`);
      for (const [how, m] of guards(n, w)) { const t = how === '玉22' ? '23' : '21'; assert.deepEqual(matesByHand({ board: m, hands: { b: h } }), [`*G${t}`], `${id}：${how} のあとの詰み`); if (t === '21') assert.ok(seenBy({ ...less(m, '12') }, '11', false).includes('13'), `${id}：合駒が動くと、玉が香に取られる`); }
      for (const t of ['1二に合駒をされても、その駒は動けない', '2一金打。', '2二へ逃げたら、2三金打', '1四や1五など、はなれた所から打つと、1三に合駒をされて、玉が1二へ逃げます']) assert.ok(s.why.includes(t), `${id}：解説の文「${t}」`);
      for (const q of ['14', '15']) { const far2 = { ...st.board, [q]: 'L' }, stop = guards(far2, w).filter(([how]) => how.endsWith('*13')); assert.ok(stop.length && stop.every(([, m]) => !matesByHand({ board: m, hands: { b: { G: 1 } } }).length && guards({ ...m, 21: 'G' }, w).some(([how]) => how === '玉12')), `${id}：${jpOf(q)}香打の逃れ方`); }
    }
  });
  assert.equal(aigoma, 8, '合駒のある3手詰め：問題の数');
}

// ── 将棋「3手詰め」 ──
// 3手で詰む1手目が、書いてある1つだけか。アプリのルールと、上の表（アプリのルールを使わない数え方）の、2通りで確かめる。相手が残りの駒を全部持っていても、同じ1手目で詰むか
let sanProblems = 0, sanReplies = 0, sanShown = 0;
{
  const { checksBy, guards } = byHand, { tsumeSay, tsume3Errors, spotAnswer: found } = wazaTool, sanIds = new Set(san.map((l) => l.id)), seen = new Map(), all = (t) => String(t || '').replace(/<[^>]+>/g, '');
  const put = (st, id) => { for (const x of [shapeOf1(st.board, st.hands), shapeOf1(mirror(st.board), st.hands)]) seen.set(x, id); };
  for (const c of games.find((g) => g.id === 'shogi').chapters) for (const l of c.lessons) if (!sanIds.has(l.id)) l.steps.forEach((s, i) => { if (s.state?.board) put(s.state, `${l.id} ${i + 1}番目`); });
  /** 盤にも、こちらの持ち駒にもない、残りの駒ぜんぶ */
  const rest = (st) => { const n = { ...MAX }; delete n.K; for (const p of Object.values(st.board)) if (bare(p) !== 'K') n[bare(p)]--; for (const [k, m] of Object.entries(st.hands.b)) n[k] -= m; return n; };
  /** 3手で詰む1手目ぜんぶ（表だけで）。w ＝ 相手の持ち駒 */
  const firsts = (st, w) => checksBy(st).filter(([, n, h]) => guards(n, w).every(([, m]) => { sanReplies++; return matesByHand({ board: m, hands: { b: h } }).length; })).map((x) => x[0]);
  const step = (st, key, id) => { const m = S.allLegalMoves(st, BIG).find((x) => moveKey(x) === key); assert.ok(m, `${id}：${key} が指せない`); return m && S.applyMove(st, m, BIG); };
  for (const l of san) l.steps.forEach((s, i) => {
    const id = `${l.id} ${i + 1}番目`, pic = s.board?.position;
    if (s.type === 'play') { assert.ok(s.variant === 'shuban3' && s.goals.includes('shogi.tsume'), `${id}：対局の種類`); return; }
    if (pic && s.type === 'teach') {
      // 図：王手をかけたところ。逃げられるマス（点線）と、ふさがっているマス（×）が、盤と合っているか。矢印が、駒の動きと合うか
      const at = (m) => Object.keys(s.board.marks).filter((q) => s.board.marks[q] === m).sort().join(' '), k = S.findKing(pic, 'w'), free = S.legalMovesFrom({ ...W0, board: pic }, k, BIG).map((m) => m.to).sort();
      const shut = eyes(pic, k).filter((q) => !free.includes(q) && !(pic[q] && isW(pic[q])) && at('last') !== q).sort();
      assert.deepEqual([S.inCheck(pic, 'w', BIG), at('target'), at('kiki')], [true, free.join(' '), shut.join(' ')], `${id}：図の、逃げ道と、ふさがっているマス`);
      for (const a of s.board.arrows) assert.ok(eyes(pic, a.from).includes(a.to), `${id}：矢印 ${a.from}→${a.to} が、駒の動きと合わない`);
      sayRight(id, s.body, [pic]);
    }
    if (s.type === 'teach') return;
    sanProblems++;
    const words = [s.prompt, s.hint, s.hint2, s.why, ...(s.also || []).map((x) => x[2])].map(all);
    assert.ok(!/さっき|いま見つけた|今度は|こんどは|前の問題|上の図|undefined/.test(words.join()), `${id}：1問だけ出すと、意味が通らない文がある`);
    if (s.type === 'quiz') return assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why) && s.why, `${id}：答えの番号か、まちがいの理由がない`);
    if (s.type === 'targets') {
      const free = S.legalMovesFrom({ ...W0, board: s.board }, s.from, BIG).map((m) => m.to);
      assert.ok(s.board[s.from] === 'k' && s.prompt.includes(`（${jpOf(s.from)}）`) && S.inCheck(s.board, 'w', BIG) && free.length > 1, `${id}：王手をかけられた玉の、逃げ道が2つ以上ない`);
      assert.deepEqual([...all(s.why).split('。')[0].matchAll(/[1-9][一二三四五六七八九]/g)].map((x) => sqOf(x[0])).sort(), [...free].sort(), `${id}：説明の逃げ道`);
      return sayRight(id, s.why, [s.board]);
    }
    if (s.type === 'spots') {
      const b = s.state.board, k = S.findKing(b, 'w'), want = []; for (let f = 1; f <= 9; f++) for (let r = 1; r <= 9; r++) { const q = `${f}${r}`; if (!b[q] && eyes({ ...b, [q]: s.drop }, q).includes(k)) want.push(q); }
      assert.ok(s.rule === 'ote' && s.state.hands.b[s.drop] && s.prompt.includes(`（${jpOf(k)}）`) && want.length > 2, `${id}：王手になるマス`);
      return assert.deepEqual([...found(s, BIG)].sort(), want.sort(), `${id}：王手になるマスの答え`);
    }
    assert.equal(s.type, 'tsume3', `${id}：問題の種類`);
    const st = s.state; lint(id, st); assert.ok(!S.inCheck(st.board, 'b', BIG) && !S.inCheck(st.board, 'w', BIG) && !Object.keys(st.hands.w).length, `${id}：はじめから王手か、相手の持ち駒がある`);
    for (const x of [shapeOf1(st.board, st.hands), shapeOf1(mirror(st.board), st.hands)]) assert.ok(!seen.has(x), `${id}：${seen.get(x)}と同じ形`); put(st, id);
    assert.equal(matesByHand(st).length + S.findMateIn1(st, BIG).length, 0, `${id}：1手で詰んでしまう`);
    assert.deepEqual([...tsume3Errors(s)], [], `${id}：アプリのルールでの点検`);
    assert.deepEqual(firsts(st, {}), [s.line[0]], `${id}：3手で詰む1手目（相手の持ち駒なし）`); assert.ok(firsts(st, rest(st)).includes(s.line[0]), `${id}：相手が駒を持っていると、詰まない`);
    // 相手の受けは、書いてあるか、書いてあるどれかと同じとどめで詰む
    const mid = step(st, s.line[0], id), ways = [[s.line[1], s.line[2], s.hint2], ...(s.also || [])], boards = [st.board, mid.board], names = S.allLegalMoves(mid, BIG).map(moveKey), endings = new Set(ways.map((x) => x[1]));
    for (const [r, end, tip] of ways) {
      const z = step(mid, r, id), won = step(z, end, id), to = moveKey(S.allLegalMoves(z, BIG).find((m) => moveKey(m) === end)).replace(/^\*.|\+$/g, '').slice(-2);
      boards.push(z.board, won.board); assert.ok(matedByHand(won.board), `${id}：${r} のあと、${end} で詰まない`);
      assert.ok(tip && !all(tip).includes(jpOf(to)), `${id}：とどめのヒントがないか、答えのマス（${jpOf(to)}）を言っている`);
    }
    for (const r of names) { const z = step(mid, r, id); assert.ok(ways.some(([x]) => x === r) || S.findMateIn1(z, BIG).some((m) => endings.has(moveKey(m))), `${id}：受け ${r} の詰まし方が、どこにも書いてない`); }
    // 文章：何手詰めか・持ち駒の枚数・駒の名前とマス・ヒントで1手目のマスを言っていないか
    const first = s.line[0].replace(/^\*.|\+$/g, '').slice(-2), hold = all(s.prompt).match(/持ち駒は、(.+?)。/);
    assert.ok(/3手で詰まして|とどめの1手を指して、詰まして/.test(all(s.prompt)) && s.why && (s.given ? !s.hint : s.hint), `${id}：問題文・ヒント・説明`);
    if (!s.given) assert.ok(!all(s.prompt + s.hint).includes(jpOf(first)), `${id}：ヒントか問題文で、1手目のマス（${jpOf(first)}）を言っている`);
    if (hold) assert.deepEqual(Object.fromEntries((hold[1].match(/^(.+)が([12])枚$/) ? [[RegExp.$1, +RegExp.$2]] : hold[1].split('と').map((x) => [x, 1])).map(([k, m]) => [PIECES[k], m]).sort()), Object.fromEntries(Object.entries(st.hands.b).sort()), `${id}：問題文の持ち駒「${hold[1]}」`);
    if (/持ち駒はありません/.test(all(s.prompt))) assert.equal(Object.keys(st.hands.b).length, 0, `${id}：持ち駒がある`);
    sayRight(id, words.join('／'), boards);
    if (/銀の王手だけでも、4通り/.test(all(s.prompt))) assert.equal(checksBy({ board: st.board, hands: { b: { S: 1 } } }).filter(([k]) => k[0] === '*').length, 4, `${id}：銀の王手の数`);
    // 「先に4二へ打つと、5二へ逃げられます」：とどめの駒を先に打つと、ほんとうに、そこへ逃げられるか
    for (const [, a, b2] of all(s.why).matchAll(/先に(?:([1-9][一二三四五六七八九])へ|金を)打つと、([1-9][一二三四五六七八九])へ逃げられます/g)) { const [, kind, sq] = s.line[2].match(/^\*(.)(..)$/); if (a) assert.equal(sqOf(a), sq, `${id}：「先に${a}へ」`); assert.ok(guards({ ...st.board, [sq]: kind }, {}).some(([how]) => how === `玉${sqOf(b2)}`), `${id}：${b2}へは逃げられない`); }
    // まちがいの1手目・とどめへの説明：指せて、詰まない手か。「金を先に使うと、とどめが銀だけに」は、残る駒が本当にその駒だけか
    for (const [k, from] of [['misses', st], ['misses2', step(mid, s.line[1], id)]]) for (const [m, t] of Object.entries(s[k] || {})) {
      const n = step(from, m, id); assert.ok(m !== s.line[k === 'misses' ? 0 : 2] && !S.isMate(n, BIG), `${id}：説明のある手 ${m} が、正解`); sayRight(id, t, [from.board, n.board]);
      const only = all(t).match(/(?:とどめが|とどめに使う駒が、)(銀|飛車)だけ/); if (only) assert.deepEqual(Object.keys(n.hands.b), [PIECES[only[1]]], `${id}：${m} のあとに残る駒`);
    }
    // 詰まない王手のあとに見せる、相手の受け：指せる手で、次の1手では詰まないか。その言い方が、盤と合っているか
    for (const [from, right] of [[st, s.line[0]], ...ways.map(([r, end]) => [step(mid, r, id), end])]) for (const m of S.allLegalMoves(from, BIG)) {
      const n = S.applyMove(from, m, BIG); if (moveKey(m) === right || !S.inCheck(n.board, 'w', BIG) || S.isMate(n, BIG)) continue;
      sanShown++;
      const d = checkWays(n, BIG), r = tsumeReply({}, m, n, BIG, d), list = [...d.run, ...d.take, ...d.block], open = (x) => !S.findMateIn1(S.applyMove(n, x, BIG), BIG).length, [head, body] = tsumeSay(n, r, d);
      assert.ok(list.includes(r) && (open(r) || !list.some(open)) && (from !== st || open(r)), `${id}：${moveKey(m)} のあとに見せる ${moveKey(r)}`);
      assert.ok(head && !/undefined/.test(body), `${id}：${moveKey(m)} のひとこと`); sayRight(id, body, [n.board]);
      if (/支えている駒がない/.test(body)) assert.equal(seenBy(Object.fromEntries(Object.entries(n.board).filter(([q]) => q !== d.king)), r.to, false).length, 0, `${id}：${moveKey(m)} は、支えがある`);
    }
  });
  // ヒントや説明の文を直しても、復習の記録が切れないか
  const reword = (s) => (s.type === 'tsume3' ? { ...s, hint: 'あ', hint2: 'い', why: 'う', misses: {}, misses2: {}, replies: {}, replies2: {}, also: s.also?.map(([r, end]) => [r, end, 'え']) } : s);
  for (const l of san) assert.deepEqual([...wazaTool.stepKeys({ ...l, steps: l.steps.map(reword) })], [...wazaTool.stepKeys(l)], `${l.id}：文を直すと、復習の記録が切れる`);
  assert.deepEqual([san.length, sanProblems, san.at(-1).steps.at(-1).variant], [14, 71, 'shuban3'], '3手詰め：レッスンと問題の数');
  // 3手詰めのある終盤から始まる対局：駒が40枚で、1手では詰まず、3手で詰む1手目が1つだけ。こちらの玉は、すぐには詰まされない
  sanEnds.forEach((x, i) => {
    const st = shubanStart(i, { list: sanEnds, key: '' }), id = `3手詰めのある終盤の${i + 1}番目（${x.foe}）`, n = {}; lint(id, st);
    for (const k of [...Object.values(st.board).map(S.baseOf), ...['b', 'w'].flatMap((c) => Object.entries(st.hands[c]).flatMap(([k, m]) => Array(m).fill(k)))]) n[k] = (n[k] || 0) + 1;
    assert.deepEqual(Object.entries(n).sort(), Object.entries({ ...MAX, K: 2 }).sort(), `${id}：駒の枚数`);
    assert.ok(!S.inCheck(st.board, 'b', BIG) && !matedIn(st, 1) && matedIn(st, 3) && !matedIn({ ...st, turn: 'w' }, 1) && !matedIn({ ...st, turn: 'w' }, 3), `${id}：詰みの手数`);
    const good = firsts(st, st.hands.w); assert.equal(good.length, 1, `${id}：3手で詰む1手目 ${good}`);
    // 見のがすと、コーチが「3手詰めがありました」と言って、「1手目の見つけ方」のレッスンをすすめる。見つけると、ほめる
    const talk = (m) => { const after = S.applyMove(st, m, BIG); return K.explainMove('shogi', st.board, after.board, m.drop ? { from: null, to: m.to, drop: m.drop } : m, 'b', BIG, { hands: st.hands, onlyDeep: !!m.drop, search: { before: st, after }, tellMate: true }); };
    const moves = S.allLegalMoves(st, BIG), quiet = moves.find((m) => m.from && 'P' === st.board[m.from] && !S.findMateIn1(S.applyMove(st, m, BIG), BIG).length), miss = talk(quiet).lines.find((l) => l.kind === 'missedmate');
    assert.ok(miss && miss.d.n === 3 && /3手詰めがありました/.test(miss.what) && miss.link === '#/shogi/shogi.san-sagasu', `${id}：見のがしたときのコーチ ${JSON.stringify(miss && [miss.what, miss.link])}`);
    assert.ok(!talk(moves.find((m) => moveKey(m) === good[0])).lines.some((l) => !['good', 'goal', 'tip'].includes(l.kind)), `${id}：正しい1手目を、コーチが悪く言う`);
  });
  assert.ok(sanEnds.length === 4 && new Set(sanEnds.map((x) => x.foe)).size === 4, '3手詰めのある終盤の数');
}

// ── 将棋「囲いと攻めの組み立て」 ──
let kumiProblems = 0, kumiReplies = 0, kumiNotes = 0, kumiLow = [0, ''];
{
  const { shogiReply, kumiNote, spotAnswer } = wazaTool, short = (m) => moveKey(m).slice(0, 4), see = (b, q) => (b[q] ? eyes(b, q) : []), gapOf = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), pay = (p) => S.PIECE_VALUE[S.kindOf(p)];
  const at = (st, x) => S.allLegalMoves(st, BIG).filter((m) => short(m) === x.slice(0, 4) && !!m.promote === x.endsWith('+')), walkTo = (st, line) => line.split(' ').reduce((a, x) => { const [m] = at(a, x); assert.ok(m, `手順の ${x} が指せない`); return S.applyMove(a, m, BIG); }, st);
  /** 自分で数える取り合い（アプリの計算は使わない）：white の側が q の駒を取り、安い駒から順に取り合ったときの得 */
  const trade = (b, q, white) => {
    if (!b[q] || kindIn(b[q]) === 'K') return 0;
    const by = seenBy(b, q, white).filter((x) => { if (kindIn(b[x]) !== 'K') return true; const { [x]: k, ...r } = b; return !seenBy({ ...r, [q]: k }, q, !white).length; }).sort((x, y) => pay(b[x]) - pay(b[y]))[0];
    if (!by) return 0;
    const { [by]: p, ...rest } = b;
    return Math.max(0, pay(b[q]) - trade({ ...rest, [q]: p }, q, !white));
  };
  /** そのマスに集まっている駒。前の駒が取り合いで消えると届く、うしろの駒も数える（玉は、のぞく） */
  const crowd = (b, q, white) => { const out = [], x = { ...b }; for (;;) { const now = seenBy(x, q, white).filter((k) => k !== q && kindIn(x[k]) !== 'K'); if (!now.length) return out.sort().join(' '); now.forEach((k) => { out.push(k); delete x[k]; }); } };
  const guards = (b, white) => Object.keys(b).filter((q) => isW(b[q]) === white && 'GS'.includes(kindIn(b[q])) && gapOf(q, kingAt(b, white ? 'k' : 'K')) <= 2).sort().join(' ');
  const safeTo = (b, from) => see(b, from).filter((q) => { if (b[q] && isW(b[q]) === isW(b[from])) return false; const { [from]: p, ...r } = b; return !seenBy({ ...r, [q]: p }, q, !isW(p)).length; }).sort().join(' ');
  const mino = (b) => b['28'] === 'K' && b['38'] === 'S' && b['49'] === 'G' && b['58'] === 'G', funa = (b) => b['78'] === 'K' && b['79'] === 'S' && b['69'] === 'G' && b['58'] === 'G', rookAt = (b) => kingAt(b, 'R');
  /** その手のあと、相手に取られて損をする駒があるか。取った駒のぶんは引く */
  const loses = (st, m, n) => Math.max(0, ...Object.keys(n).filter((q) => !isW(n[q])).map((q) => trade(n, q, true))) - (st.board[m.to] ? pay(st.board[m.to]) : 0) >= 1;
  const away = (m, st) => m.p === 'K' && Math.abs(m.t[0] - rookAt(st.board)[0]) > Math.abs(m.f[0] - rookAt(st.board)[0]), push = (q) => (m, st, n) => m.p === 'P' && m.t === q && n[`${q[0]}${q[1] - 1}`] === 'p', goes = (p, q) => (m) => m.p === p && m.t === q && !m.drop, drop87 = (m) => m.drop === 'P' && m.t === '87';
  // 問題の文に書いた条件（m ＝ { f 出発, t 到着, p 駒, drop 打つ駒 }、n ＝ 指したあとの盤）。この条件に合って、損をしない手が、ちょうど答えになっているか
  const WANT = {
    'nani 5': (m) => m.p === 'R' && m.t[0] === '6', 'hisha 2': away, 'hisha 3': away,
    'mino 2': goes('K', '28'), 'mino 3': (m, st) => m.p === 'S' && m.t[1] === '8' && gapOf(m.t, kingAt(st.board, 'K')) === 1, 'mino 4': (m, st, n) => mino(n),
    'mino2 3': (m, st, n) => see(n, '28').includes('17') && !n['17'], 'mino2 4': (m, st, n) => m.f === '79' && see(n, m.t).some((q) => q[1] < m.t[1] && !n[q]),
    'funa 2': goes('K', '78'), 'funa 3': (m) => m.f === '49' && m.t[1] === '8' && m.t[0] > 4, 'funa 6': (m, st, n) => see(n, '48').includes('37') && !n['37'],
    'kado 3': (m, st, n) => m.p === 'G' && see(n, m.t).includes('87'), 'kado 3の続き': goes('P', '86'), 'kado 3の続き2': drop87, 'kado 5': (m, st, n) => m.p === 'B' && see(n, m.t).includes('86'),
    'kazu 5': push('24'), 'kazu 5の続き': goes('R', '24'), 'kazu 5の続き2': (m, st) => m.p === 'R' && st.board[m.t] === 'p', 'kazu 6': (m, st, n) => m.f === '67' && see(n, m.t).includes('65'),
    'gin 2': (m, st, n) => m.f === '39' && see(n, m.t).includes('27'), 'gin 3': goes('S', '27'), 'gin 6': (m) => m.f === '37' && m.t[1] < 7,
    'bogin 2': push('24'), 'bogin 2の続き': goes('S', '24'), 'bogin 2の続き2': goes('S', '23'), 'bogin 2の続き3': goes('R', '23'), 'bogin 3': goes('P', '86'), 'bogin 3の続き': drop87, 'bogin 3の続き2': goes('S', '23'),
    'bogin 5': (m, st) => m.f === '23' && st.board[m.t] === 'n', 'tomaru 2': away, 'tomaru 3': push('35'), 'tomaru 3の続き': goes('S', '35'), 'tomaru 4': (m, st, n) => m.drop === 'P' && see(n, m.t).includes('33'),
    'tomaru 5': (m, st, n) => m.p === 'P' && see(n, '88').includes('33'), 'itsu 4': push('65'), 'itsu 5': (m) => m.t === '86' && !m.drop,
    'drill 3': away, 'drill 4': drop87, 'drill 5': push('24'), 'drill 7': (m, st, n) => mino(n), 'drill 8': push('35'), 'drill 8の続き': goes('S', '35'), 'drill 9': goes('S', '23'), 'drill 10': goes('P', '86'),
  };
  // まちがいの手に出すひとこと（問題に書いた misses と other）が、そのときの盤で本当か。「いまは、〜しましょう」のような案内だけの文は、のぞく
  const TRUE = {
    'nani 5 R': (m) => m.p === 'R' && m.t[0] !== '6', 'hisha 2 5958': (m, st) => !away(m, st) && m.t[0] === '5', 'hisha 3 5958': (m, st) => !away(m, st) && m.t[0] === '5', 'tomaru 2 5958': (m, st) => !away(m, st) && m.t[0] === '5',
    'mino 2 3848': (m) => gapOf(m.t, '28') > gapOf(m.f, '28'), 'mino 2 S': () => true, 'mino 3 3948': (m) => gapOf(m.t, '28') === 2, 'mino 3 S': (m) => m.f === '79',
    'mino 4 4958': (m) => m.f === '49', 'mino 4 6978': (m) => gapOf(m.t, '28') > gapOf(m.f, '28'), 'mino 4 6959': (m) => gapOf(m.t, '28') < gapOf(m.f, '28'), 'mino 4 G': (m) => m.f === '49',
    'mino2 3 2726': (m) => m.f === '27', 'mino2 3 9796': (m) => m.f === '97', 'mino2 3 G': (m, st) => guards(st.board, false).includes(m.f) || m.f === '58', 'mino2 3 S': (m, st) => m.f === '79' && mino(st.board), 'mino2 3 any': (m, st, n) => !see(n, '28').includes('17') || !!n['17'],
    'mino2 4 7988': (m, st, n) => ['77', '87', '97'].every((q) => see(n, '88').includes(q) && !isW(n[q])), 'mino2 4 G': (m, st) => mino(st.board),
    'funa 2 6877': (m) => m.t === '77' && gapOf('77', '88') === 1, 'funa 2 6859': (m) => m.t === '59', 'funa 2 6858': (m, st) => Math.abs(m.t[0] - rookAt(st.board)[0]) < Math.abs(m.f[0] - rookAt(st.board)[0]), 'funa 2 G': () => true,
    'funa 3 4959': (m, st) => m.t[1] === m.f[1] && kingAt(st.board, 'K')[1] === '8', 'funa 3 4938': (m) => m.t[0] < 4, 'funa 3 4939': (m) => m.t[0] < 4, 'funa 3 G': (m) => m.f === '69', 'funa 6 S': (m, st) => !!st.board['37'], 'funa 6 any': (m, st, n) => !!n['37'],
    'kado 3 7978': (m, st, n) => see(n, '78').includes('87'), 'kado 3 G': (m, st, n) => !see(n, m.t).includes('87'), 'kado 3 any': (m, st, n) => !seenBy(n, '87', false).length, 'kado 3の続き2 D': (m, st, n) => !see(n, m.t).includes('86'), 'kado 5 G': () => true, 'kado 5 any': (m, st, n) => seenBy(n, '86', false).length <= seenBy(st.board, '86', false).length,
    'kazu 5 any': (m, st) => crowd(st.board, '24', false) === '25 28' && crowd(st.board, '24', true) === '23', 'kazu 5の続き2 R': (m, st) => st.board[m.t] !== 'p', 'kazu 6 S': (m, st, n) => !see(n, m.t).includes('65'), 'kazu 6 G': (m, st) => mino(st.board),
    'gin 2 3948': (m, st, n) => !see(n, '48').includes('27'), 'gin 2 S': (m) => m.f === '79', 'gin 3 S': (m) => m.t !== '27', 'gin 6 S': (m) => !(m.f === '37' && m.t[1] < 7), 'gin 6 G': (m, st) => funa(st.board),
    'bogin 2 S': () => true, 'bogin 2 any': (m, st) => crowd(st.board, '24', false) === '15 25 28', 'bogin 2の続き 2824': (m, st, n) => { const x = { ...n, 14: 'p' }; delete x['13']; return n['13'] === 'p' && seenBy(x, '15', true).includes('14'); },
    'bogin 2の続き2 2415': (m) => m.t[1] > m.f[1], 'bogin 3の続き2 2415': (m) => m.t[1] > m.f[1], 'drill 9 2415': (m) => m.t[1] > m.f[1], 'bogin 3 any': (m, st) => st.board['86'] === 'p' && st.board['88'] === 'B', 'bogin 3の続き D': (m) => m.t !== '87', 'bogin 5 R': (m, st) => st.board[m.t] !== 'n',
    'bogin 3 2423': (m, st, n) => { const t = walkTo({ ...st, board: n, turn: 'w' }, '3223 2823 8687+'); return S.isPromoted(t.board['87']) && t.board['88'] === 'B'; },   // 飛車で取り返しても、と金を作られて、角にも当たる
    'tomaru 3 2524': (m, st) => crowd(st.board, '24', true) === '23 33', 'tomaru 3 S': () => true, 'tomaru 4 D': (m, st, n) => !see(n, m.t).includes('33'), 'tomaru 5 P': (m, st, n) => !see(n, '88').includes('33'),
    'itsu 4 5665': (m, st, n) => seenBy(n, '65', true).some((q) => n[q] === 'p'), 'itsu 4 G': (m, st) => mino(st.board), 'itsu 5 any': (m, st) => st.board['86'] === 'p',
    'drill 5 any': (m, st) => crowd(st.board, '24', false).split(' ').length > crowd(st.board, '24', true).split(' ').length, 'drill 7 3948': (m) => m.t !== '38', 'drill 7 4938': (m) => m.f === '49', 'drill 7 G': (m, st) => ['49', '58'].includes(m.f) && st.board['49'] === 'G' && st.board['58'] === 'G',
    'drill 8 4635': (m, st, n) => seenBy(n, '35', true).some((q) => n[q] === 'p'), 'drill 10 any': (m, st) => st.board['86'] === 'p' && st.board['88'] === 'B', 'drill 4 D': (m) => m.t !== '87',
  };
  const guide = (t) => /^(?:いまは、|まず、|先に、|その歩を、|取られた歩を、|持ち駒の歩を|飛車で、|せっかくの竜を、|2四の銀を、|銀で、|囲いを、先に|準備は終わっています。|ぶつかった歩は、)[^。]*(?:。6筋で、歩をぶつけましょう)?。$/.test(t);
  const flat = kumi.flatMap((l) => l.steps.map((s, i) => ({ s, l, id: `${l.id.replace('shogi.kumi-', '')} ${i + 1}` })));
  const value = (st, only, depth = 6) => S.deep.think(st, BIG, { depth, timeMs: 1e6, ...(only ? { only } : {}) }).score / 160;   // 歩＝1点
  /** 次の一手：条件に合う手＝答え。読みでも損をしない。まちがいの手に出るひとことと、見せる相手の手も確かめる */
  const check = (id, st, s) => {
    kumiProblems += !id.includes('続き');
    const all = S.allLegalMoves(st, BIG), ans = [...new Set(s.answers.map(short))].sort(), info = (m) => ({ f: m.from || null, t: m.to, p: m.drop || bare(st.board[m.from]), drop: m.drop || null });
    lint(id, st); assert.ok(!S.inCheck(st.board, 'b', BIG), `${id}：自分の玉に王手がかかっている`); assert.ok(WANT[id], `${id}：条件が書かれていない`);
    const fit = [...new Set(all.filter((m) => { const n = S.applyMove(st, m, BIG).board; return WANT[id](info(m), st, n) && !loses(st, m, n); }).map(short))].sort();
    assert.equal(fit.join(' '), ans.join(' '), `${id}：条件に合う手と、答え`);
    assert.equal(S.findMateIn1(st, BIG).length, 0, `${id}：1手詰めがある`);
    const best = value(st);
    for (const m of all.filter((x) => ans.includes(short(x)))) { const d = best - value(st, [m]); if (d > kumiLow[0]) kumiLow = [d, id]; assert.ok(d <= 0.5 || (best - d >= 1.5 && d <= 1.6), `${id}：答え ${moveKey(m)} が、いちばん良い手より ${d.toFixed(2)}点悪い`); }   // はっきり良い形（1.5点以上の得）では、成る・成らないの差は気にしない
    for (const k of Object.keys(s.misses || {})) assert.ok(all.some((m) => short(m) === k) && !ans.includes(k), `${id}：説明つきのまちがい ${k}`);
    for (const k of Object.keys(s.replies || {})) assert.ok(s.misses?.[k], `${id}：見せる手 ${k} に、説明がない`);
    assert.ok(s.other?.any && s.hint && !(s.prompt + s.hint).includes('正解です'), `${id}：ほかの手へのひとこと・ヒント`);
    const told = new Set(), seen = new Map();
    for (const m of all) {
      if (ans.includes(short(m))) continue;
      const next = S.applyMove(st, m, BIG), n = next.board, i = info(m), r = shogiReply(s, m, st, next, BIG), own = s.misses?.[short(m)], key = i.drop ? 'D' : i.p;
      if (own) assert.ok(TRUE[`${id} ${short(m)}`]?.(i, st, n), `${id}：${moveKey(m)} に「${own}」は合わない（または、確かめ方が書かれていない）`);
      if (r) {
        kumiReplies++;
        assert.ok(S.allLegalMoves(next, BIG).some((x) => moveKey(x) === moveKey(r)), `${id}：${moveKey(m)} のあとに見せる手が指せない`);
        if (r.kind === 'take' && !s.replies?.[short(m)]) assert.ok(!isW(n[r.to]) && trade(n, r.to, true) - (r.to === m.to && st.board[m.to] ? pay(st.board[m.to]) : 0) >= 1, `${id}：${moveKey(m)} のあとの ${moveKey(r)} は、得な取りではない`);
        // 見せる手が、相手にとって良い手か（同じ手を見せるものは、2つだけ読んで確かめる）
        const g = `${moveKey(r)} ${m.drop || ''}`; seen.set(g, (seen.get(g) || 0) + 1);
        if (seen.get(g) <= 2 || own) { const d = value(next, null, 5) - value(next, [r], 5); assert.ok(d <= 1.3, `${id}：${moveKey(m)} のあとに見せる ${moveKey(r)} が、いちばん良い手より ${d.toFixed(2)}点悪い`); }
        continue;
      }
      kumiNotes++;
      // 損な手なら、取られるところを見せる。見せないのは、取る手が相手にとって良い手ではないときだけ
      if (!own && loses(st, m, n)) { const d = value(next, null, 5) - value(next, S.allLegalMoves(next, BIG).filter((x) => n[x.to]), 5); assert.ok(d > 0.6, `${id}：${moveKey(m)} は損な手なのに、取られるところを見せていない（差 ${d.toFixed(2)}）`); }
      const said = own || kumiNote(st, m, s.other), used = own ? null : s.other[key] ? key : 'any';
      if (used) { told.add(used); assert.equal(said, s.other[used], `${id}：${moveKey(m)} のひとこと`); if (!guide(said)) assert.ok(TRUE[`${id} ${used}`]?.(i, st, n), `${id}：${moveKey(m)} に「${said}」は合わない（または、確かめ方が書かれていない）`); }
      if (/悪くありません/.test(said)) { const d = best - value(st, [m]); assert.ok(d <= 1, `${id}：${moveKey(m)} をほめすぎ（${d.toFixed(2)}点の損）`); }
    }
    assert.equal(Object.keys(s.other).filter((k) => k !== 'any' && !told.has(k)).join(' '), '', `${id}：使われないひとこと`);
  };
  /** 正解のあとの続き。成る・成らないなど、答えが2通りあるときは、どちらでも続けられるか */
  const chain = (id, st, s, n = 1) => {
    check(n === 1 ? id : `${id}の続き${n > 2 ? n - 1 : ''}`, st, s);
    if (!s.follow) return;
    s.answers.flatMap((a) => find(st, a)).forEach((m, k) => {
      const mid = S.applyMove(st, m, BIG), [r] = find(mid, s.follow.reply).filter((x) => !!x.promote === !!s.follow.reply.promote); assert.ok(r, `${id}：相手の応手が指せない`);
      const next = S.applyMove(mid, r, BIG), { follow, misses, replies, other, hint, why, ...rest } = s;
      // 相手の応手は、いちばん良い手に近いものにする。棒銀の「2三に歩を打つ」だけは別（受けきれないが、だれでも指したくなる受け。もっと良い 8六歩 は、次の問題で出す）
      if (!k) { const d = value(mid, null, 5) - value(mid, [r], 5); assert.ok(d <= (id === 'bogin 2' && n === 2 ? 2.6 : 1.3), `${id}：相手の応手 ${moveKey(r)} が、いちばん良い手より ${d.toFixed(2)}点悪い`); chain(id, next, { ...rest, ...follow, follow: follow.follow }, n + 1); }
      else assert.ok(follow.answers.every((a) => find(next, a).length), `${id}：${moveKey(m)} のあとの続きの答え`);
    });
  };
  const SPOT = { 'nani 2': '38 49', 'funa 4': '58 69 79', 'kado 2': '82 85', 'kazu 2': '15 25 28', 'kazu 3': '23 33', 'gin 4': '15', 'drill 2': '61 72', 'drill 6': '45 67' };
  // 選ぶ問題と説明カードの図が、書いてあるとおりか
  const turnBoard = (b) => Object.fromEntries(Object.entries(b).map(([q, p]) => [`${10 - q[0]}${10 - q[1]}`, p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase()])), before = (b, x) => { const { [x.slice(2, 4)]: p, ...r } = b; return { ...r, [x.slice(0, 2)]: p }; }, moved = (b, x) => { const { [x.slice(0, 2)]: p, ...r } = b; return { ...r, [x.slice(2, 4)]: p }; };
  const line = kumi.flatMap((l) => l.steps).find((s) => s.type === 'sline').line;
  const FACT = {
    'nani 1': (b) => mino(b) && b['68'] === 'R' && b['56'] === 'S', 'nani 3': (b) => mino(b) && b['51'] === 'k', 'nani 4': () => true, 'nani 6': (b) => funa(b) && b['28'] === 'R' && b['48'] === 'S',
    'hisha 1': (b) => b['28'] === 'R' && b['59'] === 'K' && !b['68'] && !b['78'], 'hisha 4': (b) => b['59'] === 'K' && b['68'] === 'R' && !b['28'] && !b['58'] && !b['78'], 'hisha 5': (b) => b['42'] === 'r' && b['51'] === 'k' && b['22'] === 'b',
    'mino 1': mino, 'mino 5': () => S.startBig().board['49'] === 'G', 'mino2 1': (b) => mino(b) && !b['59'] && !b['69'] && !b['16'] && !b['26'],
    // 竜の道は4九の金で止まり、持ち駒が金1枚なら、打っても竜を動かしても詰まない（アプリの読みと、盤を回して数える別の数え方の両方で）
    'mino2 2': (b) => mino(b) && b['89'] === '+r' && see(b, '89').includes('49') && !see(b, '89').includes('39') && !matedIn({ board: b, hands: { b: {}, w: { G: 1 } }, turn: 'w' }, 1) && !matesByHand({ board: turnBoard(b), hands: { b: { G: 1 } } }).length,
    'mino2 5': (b) => mino(b) && !b['47'] && see(b, '58').includes('47') && ['37', '46', '36'].every((q) => see(moved(b, '5847'), '47').includes(q)) && !see(moved(b, '5847'), '47').includes('59'),
    'funa 1': (b) => funa(b) && b['42'] === 'r', 'funa 5': () => true, 'kado 1': (b) => b['85'] === 'p' && b['82'] === 'r' && !see(b, '88').includes('87') && !seenBy(b, '87', false).length,
    'kado 4': (b) => b['87'] === 'P' && b['86'] === 'r' && !seenBy(b, '87', false).length && !see(b, '88').includes('86') && S.canPromote('r', '86', '87', BIG),
    'kazu 1': (b) => crowd(b, '24', false) === '15 25 28' && crowd(b, '24', true) === '23', 'kazu 4': (b) => crowd(b, '24', false) === '25 28' && crowd(b, '24', true) === '23 33' && (() => { const st = { board: b, hands: S.emptyHands(), turn: 'b' }; return value(st) - value(st, at(st, '2524')) >= 1; })(),
    'gin 1': (b) => b['26'] === 'S' && safeTo(b, '26') === '15' && seenBy(moved(b, '2635'), '35', true).join() === '34', 'gin 5': (b) => b['26'] === 'S' && seenBy(moved(b, '2615'), '15', true).includes('14'),
    // お手本の手順と同じ形で、取った駒・取られた駒が、書いてあるとおりか
    'bogin 1': (b) => crowd(b, '24', false) === '15 25 28', 'bogin 4': (b) => { let e = S.startBig(); const took = { b: '', w: '' }; for (const x of line) { const [m] = at(e, x); if (e.board[m.to]) took[e.turn] += bare(e.board[m.to]); e = S.applyMove(e, m, BIG); } return shapeOf1(e.board, {}) === shapeOf1(b, {}) && took.b === 'PPG' && took.w === 'PS'; },
    'tomaru 1': (b) => b['26'] === 'S' && safeTo(b, '26') === '' && seenBy(moved(b, '2615'), '15', true).includes('14') && seenBy(moved(b, '2635'), '35', true).includes('34'), 'tomaru 6': () => true,
    'itsu 1': (b) => mino(b) && crowd(b, '65', false) === '56 66 68', 'itsu 2': (b) => b['59'] === 'K' && b['56'] === 'S' && b['68'] === 'R', 'itsu 3': (b) => mino(b) && b['79'] === 'S' && crowd(b, '65', false) === '66 68', 'itsu 6': () => true, 'drill 11': (b) => b['59'] === 'K' && b['56'] === 'S' && b['68'] === 'R',
  };
  for (const { s, id } of flat) {
    const pic = s.board?.position, all = JSON.stringify(s);
    assert.ok(!/さっき|いま見つけた|前の問題|今度は/.test(all), `${id}：1問だけ見ると、分からない文`);
    if (pic) { lint(id, { board: pic, hands: id === 'mino2 2' ? { b: {}, w: { G: 1 } } : S.emptyHands(), turn: 'b' }); assert.ok(!S.inCheck(pic, 'b', BIG), `${id}：王手がかかっている`); for (const a of s.board.arrows || []) assert.ok(gapOf(a.from, a.to) === 1 || see(pic, a.from).includes(a.to), `${id}：矢印 ${a.from}→${a.to}`); }
    if (s.type === 'teach') { if (pic) { assert.ok(FACT[id]?.(pic), `${id}：図が、説明とちがう`); sayRight(id, s.body, [pic]); } continue; }
    if (s.type === 'play') { assert.ok(s.variant === 'kumi' && s.goals.includes('shogi.castle'), `${id}：対局の種類`); continue; }
    if (s.type === 'quiz') {
      kumiProblems++; assert.ok(s.choices[s.answer] && s.choices.every((c, k) => k === s.answer || c.why), `${id}：はずれの理由`); assert.ok(FACT[id]?.(pic), `${id}：盤が、説明とちがう`);
      if (pic) sayRight(id, `${s.prompt}${s.why}${s.choices.map((c) => c.why).join()}`, [pic, moved(pic, '5847'), moved(pic, '2615')]); continue;
    }
    if (s.type === 'spots') {
      kumiProblems++; lint(id, s.state); const w = s.side === 'w', mine = { guard: () => guards(s.state.board, w), crowd: () => crowd(s.state.board, s.at, w), safe: () => safeTo(s.state.board, s.from) }[s.rule]();
      assert.deepEqual([mine, [...spotAnswer(s, BIG)].sort().join(' ')], [SPOT[id], SPOT[id]], `${id}：答え（別の数え方・アプリの計算）`); sayRight(id, s.prompt + s.why, [s.state.board]); continue;
    }
    if (s.type === 'sline') {
      kumiProblems++; let st = S.startBig();
      s.line.forEach((x, k) => { const [m] = at(st, x); assert.ok(m, `${id}：${x} が指せない`); if (s.notes[k]) assert.ok(s.notes[k].includes(`（${S.moveLabel(st, m, BIG)}）`), `${id}：${k + 1}手目の説明「${s.notes[k]}」と、${S.moveLabel(st, m, BIG)}`); if (k % 2 === 0) assert.ok(s.notes[k], `${id}：${k + 1}手目の説明がない`); st = S.applyMove(st, m, BIG); });
      assert.ok(st.board['23'] === '+R' && s.why.includes(`${(s.line.length + 1) / 2}手で`), `${id}：最後の形`); continue;
    }
    if (s.type === 'build') {
      // いちばん早い5手で完成し、4手では足りない。はじめは、どの条件もできていない
      kumiProblems++; lint(id, s.state); const ok = (st) => s.checks.map((c) => c.test(st)), turn = (st) => ({ ...st, turn: 'b' }); assert.ok(!ok(s.state).some(Boolean) && s.limit >= 5, `${id}：はじめから、できている`);
      const steps = '5948 4838 3828 3938 6958'.split(' ').reduce((a, x) => { const [m] = at(a.at(-1), x); assert.ok(m, `${id}：${x}`); return [...a, turn(S.applyMove(a.at(-1), m, BIG))]; }, [turn(s.state)]); assert.deepEqual(steps.map((x) => ok(x).every(Boolean)), [false, false, false, false, false, true], `${id}：5手で完成`); continue;
    }
    assert.ok(s.type === 'bestmove' && s.aim === 'kumi' && s.show && s.gentle, `${id}：問題の種類`);
    const boards = [s.state.board]; { let st = s.state, f = s; while (f) { const [m] = f.answers.flatMap((a) => find(st, a)); if (!m) break; const n = S.applyMove(st, m, BIG); boards.push(n.board); f = f.follow; if (f) { st = S.applyMove(n, find(n, f.reply).find((x) => !!x.promote === !!f.reply.promote) || find(n, f.reply)[0], BIG); boards.push(st.board); } } }
    const text = (x) => (x ? `${x.prompt}${x.hint}${x.why || ''}${x.lead || ''}${x.say || ''}${text(x.follow)}` : ''); sayRight(id, text(s).replace(/（[^）]*）/g, ''), boards);
    chain(id, s.state, s);
  }
  assert.deepEqual([kumi.length, kumiProblems, kumi.find((l) => l.id === 'shogi.kumi-drill').steps.filter((s) => s.type !== 'teach').length, kumi.at(-1).steps.at(-1).variant], [13, 62, 10, 'kumi']);

  // 打った駒が取られるときの、コーチの言い方（「動かした」ではなく「打った」）
  { const st = walkTo(S.startBig(), '2726 8384 2625 8485 6978 4132 3938 8586 8786 8286'), n = S.applyMove(st, { drop: 'P', to: '84' }, BIG); assert.match(K.explainMove('shogi', st.board, n.board, { from: null, to: '84', drop: 'P' }, 'b', BIG, {}).lines[0].what, /^いま打った歩が、8六の飛に/); }

  // はじめの15手の点検：手順から、5つの仕事を正しく数えるか
  const frames = (moves) => { let st = S.startBig(); return [{ board: st.board, hands: st.hands, turn: 'b' }, ...(moves ? moves.split(' ') : []).map((x) => { const by = st.turn, [m] = at(st, x); assert.ok(m, `点検の手順 ${x}`); st = S.applyMove(st, m, BIG); return { board: st.board, hands: st.hands, mover: by, mv: m, turn: st.turn }; })]; };
  const score = (moves) => kumiScore(frames(moves)).map((x) => (x.ok ? '○' : '×')).join('');
  for (const [moves, want] of [
    ['', '×○××○'], ['2726 8384 2625 8485', '×○×○○'],   // 玉を動かさないと、4つにならない
    ['7776 8384 6766 8485 8877 3334 2868 7162 5948 5142 4838 4232 3828 6152 3938 5354 6958 1314 1716 7374 7978 6253 7867 4344 6756', '○○○○○'], ['2726 8384 2625 8485 6978 4132 3938 7172 3827 3334 2726 6364 5969 7263 2615 5142', '○○○○○'],
    ['7776 3334 6766 8384 2868 8485 8877 7162 5948 5142 4838 4232 3828', '○○○×○'], ['2726 8384 2625 8485 5948 3334', '○○×○○'],   // 玉が、飛車のほうへ寄った
    ['7776 3334 6766 8384 2868 8485 8877 7162 5948 5142 4838 4232 3828 6152 2818 5354 7978 7374 7867', '○×○×○'],   // 玉が端へ行きすぎて、金銀が1枚だけ・銀は、まだ7段目
    ['2726 3334 3938 8384 3827 8485 2736 7162 3635 3435', '×○×××'], ['7776 3334 2726 2288+', '×○××○'],   // 銀をタダで取られた・取られた角は、すぐ取り返せる
  ]) assert.equal(score(moves), want, `点検：${moves || 'はじめの形'}`);
}

// ── 囲碁「石の生き死に」 ──
const LETTERS = 'abcdefghijklmnopqrs', movesOf = (line) => line.match(/../g) || [], pt = (n, m) => (m === '--' ? -1 : LETTERS.indexOf(m[1]) * n + LETTERS.indexOf(m[0]));
/** 手番の側が、石（t）を取れる・生かせるか。読み切れなければ失敗にする */
const lifeWin = (id, s, n, t, pts, toMove, ko = -1) => { const r = GO.solveLD(s, n, { target: t, area: pts, toMove, ko, limitMs: 1e9, maxNodes: 1e9 }); assert.ok(!r.unsure, `${id}：読み切れない`); return r.win; };
const lifeState = (id, s, n, t, pts) => { const c = s[t]; return !lifeWin(id, s, n, t, pts, GO.other(c)) ? 'alive' : lifeWin(id, s, n, t, pts, c) ? 'first' : 'dead'; };
/** from とつながっている、空いた点ぜんぶ */
const flood = (s, n, from) => { const r = [...from], k = new Set(r); for (const a of r) for (const b of GO.nbr(n)[a]) if (s[b] === '.' && !k.has(b)) { k.add(b); r.push(b); } return r; };
/** その石の中の空いた点。その点を囲んでいる石（いちばん大きいかたまり） */
const inside = (s, n, t) => flood(s, n, GO.group(s, n, t).libs);
const ownerOf = (s, n, k) => flood(s, n, [k]).flatMap((q) => GO.nbr(n)[q]).filter((q) => s[q] !== '.').sort((a, b) => GO.group(s, n, b).stones.length - GO.group(s, n, a).stones.length)[0];
/** 空いた点の形の名前（向きと裏返しは、同じ形とみなす） */
const shapeKey = (cells) => { let c = cells; const out = []; for (let f = 0; f < 2; f++) { for (let r = 0; r < 4; r++) { const x = Math.min(...c.map((q) => q[0])), y = Math.min(...c.map((q) => q[1])); out.push(c.map(([a, b]) => `${b - y}${a - x}`).sort().join(' ')); c = c.map(([a, b]) => [-b, a]); } c = c.map(([a, b]) => [-a, b]); } return out.sort()[0]; };
const cellsOf = (pic) => pic.split('/').flatMap((row, y) => [...row].flatMap((v, x) => (v === ' ' ? [] : [[x, y]])));
const SHAPES = Object.fromEntries(Object.entries({ 'まっすぐ3つ': '...', '曲がった3つ': '../.', 'まっすぐ4つ': '....', '曲がった4つ': '.../.', '曲がった4つ（かぎ形）': '../ ..', 'T字の4つ': '.../ .', '四角の4つ': '../..', 'まっすぐ5つ': '.....', '四角＋1つ': '.../..', '十字': ' ./.../ .', '四角＋2つ': ' ./.../ ..' }).map(([name, pic]) => [shapeKey(cellsOf(pic)), name]));
const shapeOf = (n, pts) => SHAPES[shapeKey(pts.map((i) => [i % n, (i / n) | 0]))] || `${pts.length}つ`;
let lifeProblems = 0, lifeRead = 0;
const lifeSeen = new Map(), lifeAt = {};
for (const l of iki) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}番目`;
  if (s.type === 'teach') return;
  lifeProblems++;
  if (s.type === 'quiz') {
    // 眼が2つの白：外側はぜんぶふさがれていて、呼吸点はAとBだけ。黒はどちらにも打てない
    const p = GO.parse(s.go.board), [a, b] = [p.labels.a, p.labels.b];
    assert.deepEqual([...GO.group(p.s, p.n, GO.nbr(p.n)[a][0]).libs].sort((x, y) => x - y), [a, b], `${id}：白の呼吸点`);
    assert.ok([a, b].every((k) => GO.play(p.s, p.n, k, 'X').illegal === 'suicide') && s.choices.every((c, k) => k === s.answer || c.why), `${id}：AとBが、打てない点になっていない`);
    return;
  }
  const p = GO.parse(s.board), n = p.n, at = (v) => (Array.isArray(v) ? (v[1] - 1) * n + v[0] - 1 : p.labels[v]);
  if (s.type === 'gpick') {
    if (s.groups) {
      // 眼が2つある黒を選ぶ：答えの石だけが、取られない石か
      const alive = GO.bensonAlive(p.s, n, 'X'), picked = new Set(s.answer.flatMap((v) => GO.group(p.s, n, at(v)).stones));
      for (const g of GO.groups(p.s, n, 'X')) assert.ok(g.stones.every((q) => alive.has(q) === picked.has(q)), `${id}：生きている黒と、答えが合わない`);
    } else {
      // 本物の眼を選ぶ：ななめを相手に取られた数（はしは1つ、まん中は2つで欠け眼）と合っているか
      const real = s.labels.filter((k) => { const q = at(k), edge = GO.nbr(n)[q].length < 4, d = GO.diag(n)[q].filter((x) => p.s[x] === 'O').length; assert.ok(GO.nbr(n)[q].every((x) => p.s[x] === 'X'), `${id}：${k}は、黒に囲まれていない`); return d < (edge ? 1 : 2); });
      assert.deepEqual([...s.answer].sort(), [...real], `${id}：本物の眼と、答えが合わない`);
    }
    return;
  }
  assert.equal(s.type, 'glife', `${id}：問題の種類`);
  assert.deepEqual([...lifeErrors(s)], [], `${id}：手順`);
  const kill = s.ask === 'kill', hero = kill ? 'O' : 'X', foe = GO.other(hero), t = at(s.target), out = new Set(p.outside), sig = p.s + s.ask + (s.tree ? 't' : '');
  assert.ok(!lifeSeen.has(sig), `${id}：${lifeSeen.get(sig)}と同じ盤`); lifeSeen.set(sig, id);
  assert.equal(p.s[t], hero, `${id}：印の石`);
  // 打てる範囲。盤ぜんぶを使う問題では、印の石の中だけ
  const pts = out.size ? [...p.s].flatMap((_, k) => (out.has(k) ? [] : [k])) : inside(p.s, n, t);
  if (s.view) { const [x0, y0, x1, y1] = s.view; assert.ok(pts.every((k) => k % n >= x0 && k % n <= x1 && k / n >= y0 && k / n < y1 + 1) && x1 < n && y1 < n, `${id}：見えない所に、打てる点がある`); }
  // まわりの石は、問題の外に呼吸点があるか（取られないものとして解いているので）
  if (out.size) for (const g of GO.groups(p.s, n, foe)) assert.ok(g.libs.some((k) => out.has(k)) || g.libs.every((k) => !out.has(k) && GO.nbr(n)[k].every((q) => !out.has(q))), `${id}：まわりの石に、外の呼吸点がない（${GO.ptName(n, g.stones[0])}）`);
  /** 手順を並べて、最後に石が取られた（dead）か、眼が2つできた（alive）かを返す */
  const lay2 = (pos, ko, line, c) => {
    for (const m of movesOf(line)) { const q = pt(n, m); if (q < 0) { ko = -1; c = GO.other(c); continue; } const r = GO.play(pos, n, q, c, ko); assert.ok(!r.illegal && !out.has(q), `${id}：手順の ${m} が打てない`); pos = r.s; ko = r.ko; c = GO.other(c); }
    return pos[t] !== hero ? 'dead' : GO.bensonAlive(pos, n, hero).has(t) ? 'alive' : 'まだ';
  };
  if (s.ask === 'status') {
    lifeRead++;
    assert.equal(lifeState(id, p.s, n, t, pts), s.answer, `${id}：石のようす`);
    assert.equal(lay2(p.s, -1, s.seq.me, 'X'), s.answer === 'dead' ? 'dead' : 'alive', `${id}：黒が先の手順`);
    assert.equal(lay2(p.s, -1, s.seq.foe, 'O'), s.answer === 'alive' ? 'alive' : 'dead', `${id}：白が先の手順`);
    return;
  }
  const ok = kill ? 'dead' : 'alive', ng = kill ? 'alive' : 'dead', done = new Set();
  /** ある場面で打てる手が、ぜんぶ、正解・まちがい・はっきりしない手のどれかに入っていて、読みとも合うか */
  const scene = (pos, ko, q, long) => {
    if (done.has(pos + ko)) return; done.add(pos + ko);
    const legal = [...(s.only ? s.labels.map(at) : pts)].filter((k) => pos[k] === '.' && !GO.play(pos, n, k, 'X', ko).illegal).map((k) => LETTERS[k % n] + LETTERS[(k / n) | 0]).sort();
    assert.deepEqual([...Object.keys(q.good), ...Object.keys(q.bad), ...(q.fuzzy || [])].sort(), legal, `${id}：打てる手と、書いてある手が合わない`);
    assert.ok(Object.keys(q.good).length, `${id}：正解がない`);
    for (const m of legal) {
      const r = GO.play(pos, n, pt(n, m), 'X', ko), good = m in q.good;
      if (q.fuzzy?.includes(m)) continue;
      lifeRead++;
      assert.equal(!lifeWin(id, r.s, n, t, pts, 'O', r.ko), good, `${id}：${m} は${good ? '正解ではない' : 'まちがいではない'}`);
      if (!good) assert.equal(lay2(r.s, r.ko, q.bad[m], 'O'), ng, `${id}：${m} のあとの手順`);
      else if (!long) assert.equal(lay2(r.s, r.ko, q.good[m], 'O'), ok, `${id}：${m} のつづき`);
      else if (!q.good[m]) assert.equal(lay2(r.s, r.ko, '', 'O'), ok, `${id}：${m} で終わりではない`);
      else { const [a, next] = q.good[m], k = pt(n, a), r2 = k < 0 ? { s: r.s, ko: -1 } : GO.play(r.s, n, k, 'O', r.ko); assert.ok(!r2.illegal && !out.has(k), `${id}：白の応手 ${a}`); scene(r2.s, r2.ko, next, true); }
    }
  };
  if (s.starts) for (const [m, q] of Object.entries(s.starts)) { const r = GO.play(p.s, n, pt(n, m), 'O'); assert.ok(!r.illegal, `${id}：白の1手目 ${m}`); scene(r.s, r.ko, q, true); }
  else scene(p.s, -1, s.tree || s, !!s.tree);
  // まちがえたときの説明は、ほんとうにまちがいの手（か、A・B・C の印）についているか
  if (s.tell && typeof s.tell === 'object') for (const k of Object.keys(s.tell)) assert.ok(s.only ? s.labels.includes(k) && !(LETTERS[at(k) % n] + LETTERS[(at(k) / n) | 0] in s.good) : k in s.bad, `${id}：説明のある手 ${k} が、まちがいの手ではない`);
  lifeAt[id] = { s, p, n, t, pts };
  // A・B・C の問題：説明に書いた石のようすと、読みが合っているか
  if (s.only) for (const k of s.labels) {
    const stone = ownerOf(p.s, n, at(k)), room = inside(p.s, n, stone), text = s.tell[k] || '';
    assert.ok(room.length <= 6, `${id}：${k.toUpperCase()}の石が、囲まれていない`);
    const state = lifeState(id, p.s, n, stone, room);
    assert.equal(state, /まっすぐ4つ/.test(text) ? 'alive' : /もう助かりません|もう助からない/.test(text) ? 'dead' : 'first', `${id}：${k.toUpperCase()}の石のようす`);
  }
});
// 説明の中の「口をふさぐと、中は〇〇」が、盤の上でも本当か（手を順に打って、中の形を見る。はじめは黒）
for (const [id, line, want] of [
  ['go.iki-san 6番目', 'ca', '曲がった3つ'], ['go.iki-ikiru 3番目', 'ab', 'まっすぐ4つ'], ['go.iki-ikiru 4番目', 'ca', '四角＋1つ'], ['go.iki-ikiru 5番目', 'ie', 'T字の4つ'], ['go.iki-ikiru 7番目', 'da', '四角＋1つ'],
  ['go.iki-toru 4番目', '--ab', 'まっすぐ5つ'], ['go.iki-toru 4番目', 'abba', 'まっすぐ3つ'], ['go.iki-nisen 4番目', 'ei', 'まっすぐ4つ'], ['go.iki-nisen 5番目', 'ieif', 'まっすぐ3つ'], ['go.iki-matome 4番目', 'gi', '四角＋1つ'],
]) {
  const { p, n, t } = lifeAt[id]; let pos = p.s, c = 'X';
  for (const m of movesOf(line)) { if (m !== '--') pos = GO.play(pos, n, pt(n, m), c).s; c = GO.other(c); }
  // 2か所に分かれているときは、広いほうを見る
  const room = GO.group(pos, n, t).libs.map((k) => flood(pos, n, [k])).sort((a, b) => b.length - a.length)[0];
  assert.equal(shapeOf(n, room), want, `${id}：${line} のあとの、中の形`);
}
{
  // 「大きいほうから打つ」問題の、石の数
  const { s, p, n } = lifeAt['go.iki-isogu 5番目'], big = GO.group(p.s, n, (s.target[1] - 1) * n + s.target[0] - 1).stones.length, small = GO.group(p.s, n, ownerOf(p.s, n, p.labels.a)).stones.length;
  assert.ok(s.why.includes(`白は${big}個、黒は${small}個`), `石の数（白${big}・黒${small}）`);
  // 2線に並んだ石の表：隅は 4・5・6個、辺は 6・7・8個
  const row = (k, corner) => { const m = 13, a = Array(m * m).fill('.'), x0 = corner ? 0 : 2, put = (x, y, c) => { a[y * m + x] = c; }; for (let x = x0; x < x0 + k; x++) { put(x, 1, 'X'); put(x, 2, 'O'); } const ends = corner ? [[k, 1], [k + 1, 1], [k, 2], [k + 2, 0]] : [[1, 1], [k + 2, 1], [1, 2], [k + 2, 2], [0, 0], [k + 3, 0]]; ends.forEach(([x, y]) => put(x, y, 'O')); const pts = []; for (let x = 0; x < (corner ? k + 2 : k + 3); x++) if (a[x] === '.') pts.push(x); return lifeState(`2線の${k}個`, a.join(''), m, m + x0, [...pts, ...Array.from({ length: k }, (_, x) => m + x0 + x)]); };
  assert.deepEqual([4, 5, 6].map((k) => row(k, true)), ['dead', 'first', 'alive'], '隅の2線の石');
  assert.deepEqual([6, 7, 8].map((k) => row(k, false)), ['dead', 'first', 'alive'], '辺の2線の石');
  // 中の空いた点が2〜6つの形を、ぜんぶ作って読む：3つ・4つの分け方と、「5つ・6つで、あぶない形は3つだけ」が本当か
  const state = (cells) => { const m = 13, a = Array(m * m).fill('.'), c = cells.map(([x, y]) => (y + 3) * m + x + 3), ring = (from, v) => from.flatMap((k) => [-1, 0, 1].flatMap((d) => [-1, 0, 1].map((e) => k + d * m + e))).filter((k) => a[k] === '.' && !c.includes(k)).map((k) => { a[k] = v; return k; }); const black = ring(c, 'X'); ring(black, 'O'); return lifeState('中の形', a.join(''), m, black[0], c); };
  let forms = new Map([[shapeKey([[0, 0]]), [[0, 0]]]]); const bySize = {};
  for (let k = 2; k <= 6; k++) {
    const next = new Map();
    for (const c of forms.values()) for (const [x, y] of c) for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!c.some(([u, v]) => u === x + d && v === y + e)) { const z = [...c, [x + d, y + e]]; next.set(shapeKey(z), z); }
    forms = next; bySize[k] = [...forms.values()].map((c) => [SHAPES[shapeKey(c)] || 'ほか', state(c)]);
  }
  assert.deepEqual(Object.values(bySize).map((v) => v.length), [1, 2, 5, 12, 35], '中の形の数');
  assert.ok(bySize[2][0][1] === 'dead' && bySize[3].every((v) => v[1] === 'first'), '中が2つ・3つ');
  assert.deepEqual(Object.fromEntries(bySize[4]), { 'まっすぐ4つ': 'alive', '曲がった4つ': 'alive', '曲がった4つ（かぎ形）': 'alive', 'T字の4つ': 'first', '四角の4つ': 'dead' }, '中が4つ');
  assert.deepEqual([...bySize[5], ...bySize[6]].filter((v) => v[1] !== 'alive').map((v) => v.join()).sort(), ['十字,first', '四角＋1つ,first', '四角＋2つ,first'].sort(), 'あぶない形は3つだけ');
}

// ── 囲碁「攻め合い」 ──
/**
 * 攻め合いを、アプリとは別の方法で読む。打てる手を全部たどって局面をならべ、「黒がかならず取れる局面」「白がかならず取れる局面」を、終わりから逆に広げる
 * （取ったり取り返したりのくり返しがあっても、まちがえない）。out ＝ 問題の外の空いた点。だれも打たないので、まわりの石の呼吸点になる。
 * free ＝ コウを、いつでも取り返せる側。返り値 at(盤, 手番, コウ) → 1 黒が取る・0 どちらも残る・-1 白が取る
 */
function raceTable(s0, n, me, foe, out, { ko = -1, free = '', limit = 4e5 } = {}) {
  const near = Array.from({ length: n * n }, (_, i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter((k) => k >= 0)), pts = [...s0].map((_, i) => i).filter((i) => !out.has(i));
  const chain = (s, i) => { const st = [i], seen = new Set(st), libs = new Set(); for (const a of st) for (const q of near[a]) { if (s[q] === '.') libs.add(q); else if (s[q] === s[i] && !seen.has(q)) { seen.add(q); st.push(q); } } return { st, libs }; };
  const drop = (s, i, c, ko) => {
    if (s[i] !== '.' || i === ko) return null;
    const a = [...s], took = []; a[i] = c;
    for (const q of near[i]) if (a[q] !== '.' && a[q] !== c) { const g = chain(a, q); if (!g.libs.size) for (const k of g.st) { a[k] = '.'; took.push(k); } }
    const g = chain(a, i);
    return g.libs.size ? { s: a.join(''), ko: took.length === 1 && g.st.length === 1 && g.libs.size === 1 ? took[0] : -1, took: took.length } : null;
  };
  const id = new Map(), S = [], other = (c) => (c === 'X' ? 'O' : 'X');
  let sawKo = false;
  const add = (s, c, k, p) => { const q = s + c + k + p; let i = id.get(q); if (i === undefined) { i = S.length; assert.ok(i < limit, '攻め合いの読み：局面が多すぎる'); id.set(q, i); S.push({ s, c, k, p, next: [], v: s[foe] !== 'O' ? 1 : s[me] !== 'X' ? -1 : 0 }); } return i; };
  add(s0, 'X', ko, 0); add(s0, 'O', ko, 0);
  for (let i = 0; i < S.length; i++) {
    const t = S[i]; if (t.v) continue;
    for (const m of pts) { const r = drop(t.s, m, t.c, t.c === free ? -1 : t.k); if (r) { if (r.ko >= 0) sawKo = true; t.next.push(add(r.s, other(t.c), r.ko, 0)); } }
    if (!t.p) t.next.push(add(t.s, other(t.c), -1, 1)); else t.end = true;
  }
  const prev = S.map(() => []); S.forEach((t, i) => t.next.forEach((j) => prev[j].push(i)));
  const force = (c, v) => { const win = new Uint8Array(S.length), left = S.map((t) => t.next.length), q = []; S.forEach((t, i) => { if (t.v === v) { win[i] = 1; q.push(i); } }); for (const j of q) for (const i of prev[j]) if (!win[i] && (S[i].c === c || (--left[i] === 0 && !S[i].end))) { win[i] = 1; q.push(i); } return win; };
  const X = force('X', 1), O = force('O', -1);
  return { at: (s, c, k = -1) => { const i = id.get(s + c + k + 0); return i === undefined ? undefined : X[i] ? 1 : O[i] ? -1 : 0; }, drop, chain, sawKo, size: S.length };
}
let raceProblems = 0, raceMovesRead = 0, raceNotes = 0;
{
  const N = 9, xy = (v) => (v[1] - 1) * N + v[0] - 1, nameOf = (i) => LETTERS[i % N] + LETTERS[(i / N) | 0], plain = (h) => String(h || '').replace(/<[^>]*>/g, ''), seen = new Map();
  /** 向きや裏返しがちがうだけの盤は、同じ形とみなす */
  const canon = (rows) => { let best = ''; for (let k = 0; k < 8; k++) { const t = Array.from({ length: N }, () => Array(N)); rows.forEach((r, y) => [...r].forEach((c, x) => { let [a, b] = k & 4 ? [N - 1 - x, y] : [x, y]; for (let q = 0; q < (k & 3); q++) [a, b] = [N - 1 - b, a]; t[b][a] = /[a-z]/.test(c) ? '.' : c; }));
    const on = t.flatMap((r, y) => r.flatMap((c, x) => (c === ',' ? [] : [[x, y]]))), x0 = Math.min(...on.map((q) => q[0])), y0 = Math.min(...on.map((q) => q[1])), z = t.slice(y0, Math.max(...on.map((q) => q[1])) + 1).map((r) => r.slice(x0, Math.max(...on.map((q) => q[0])) + 1).join('')).join('/'); if (!best || z < best) best = z; } return best; };
  const count = (s, me, foe) => { const L = [me, foe].map((i, k) => (s[i] === 'XO'[k] ? GO.group(s, N, i).libs : [])); return { a: L[0].length, b: L[1].length, both: L[0].filter((i) => L[1].includes(i)).length }; };
  /** 数だけで見た勝ち負け。c の番 */
  const byCount = ({ a, b }, c) => (c === 'X' ? a >= b : a > b);
  const eye = (s, i, c) => GO.group(s, N, i).libs.some((k) => GO.nbr(N)[k].every((q) => s[q] === c));
  /** 文に出てくる数「黒は3つ、白は2つ」「黒3つ・白2つ」「どちらも3つ」「3つずつ」が、盤と同じか。ok ＝ はじめの [黒, 白]。late ＝ 1手打ったあとの [黒, 白]（「つめて、黒2つ・白1つ」「黒3つ・白2つになって」「1つふさいでも、2つと2つ」など） */
  const pairs = (text) => { const t = plain(text); return [...t.matchAll(/黒(?:は|が|の呼吸点は)?(\d)つ(?:、|・|で、)白(?:は|が|も)?(\d)つ|どちらも(\d)つ|(\d)つと(\d)つ|([2-9])つずつ/g)].map((m) => ({ v: m[1] ? [+m[1], +m[2]] : m[3] ? [+m[3], +m[3]] : m[4] ? [+m[4], +m[5]] : [+m[6], +m[6]], before: t.slice(0, m.index), after: /^になって/.test(t.slice(m.index + m[0].length)) || /(?:つめて|打てば|打つと|つめられると|ふさいでも|いまは)、?$/.test(t.slice(0, m.index)) })); };
  const numbers = (id, text, ok, late = ok) => {
    for (const { v: [a, b], after } of pairs(text)) { raceNotes++; assert.ok((after ? late : ok).some((q) => q[0] === a && q[1] === b), `${id}：文の数 黒${a}・白${b} が、盤とちがう（${(after ? late : ok).map((q) => q.join('と')).join(' / ')}）「${plain(text)}」`); }
  };
  /** 1つだけ出てくる数「白の呼吸点は、3つ」「つめるだけでは、1つ足りません」「共通の2つ」などが、はじめの形（c）と同じか */
  const single = (id, text, c) => {
    for (const [re, v] of [[/白の呼吸点(?:は、|を)(\d)つ/g, c.b], [/黒の呼吸点は、(?:あと)?(\d)つ/g, c.a], [/つめるだけでは、(\d)つ足りません/g, c.b - c.a], [/共通の(?:呼吸点が|呼吸点は|所が)?(\d)つ(?!以上|ずつ)/g, c.both], [/共通の所に打っていたら、黒も(\d)つにへって/g, c.a - 1], [/白の(\d)つだけをつめました/g, c.b]]) for (const m of plain(text).matchAll(re)) { raceNotes++; assert.equal(+m[1], v, `${id}：「${m[0]}」`); }
  };
  const answers = {}, allText = (s) => [s.prompt, s.why, s.body, s.title, ...(Array.isArray(s.hint) ? s.hint : [s.hint]), ...(typeof s.tell === 'string' ? [s.tell] : Object.values(s.tell || {})), ...(s.choices || []).flatMap((c) => [c.t || c, c.why])].filter(Boolean).map(plain);
  for (const l of seme) l.steps.forEach((s, i) => {
    const id = `${l.id} ${i + 1}番目`, part = l.id.replace('go.seme-', '');
    for (const t of allText(s)) assert.ok(!/さっき|前の(?:問題|回|レッスン)|いま見つけた|今度は、白|つづきの問題/.test(t), `${id}：1問だけ出したときに、意味が通らない文「${t}」`);
    if (s.type === 'play') return;
    // ── 図：丸の印と、文の中の数
    if (s.go && s.type !== 'glife') {
      const p = GO.parse(s.go.board), tri = Object.entries(s.go.marks || {}).filter(([, k]) => k === 'tri').map(([k]) => xy(k.split(',').map(Number)));
      assert.ok(tri.length === 2 && p.s[tri[0]] === 'X' && p.s[tri[1]] === 'O', `${id}：△の石`);
      const [me, foe] = tri, c = count(p.s, me, foe), want = {};
      for (const [q, k] of [[me, 'libX'], [foe, 'libO']]) for (const g of GO.group(p.s, N, q).libs) want[g] = want[g] ? 'libB' : k;
      const dots = Object.entries(s.go.marks).filter(([, k]) => /^lib/.test(k)).map(([k, v]) => [xy(k.split(',').map(Number)), v]);
      if (dots.length) assert.deepEqual(Object.fromEntries(dots), want, `${id}：呼吸点の丸`);
      const used = new Set(Object.values(want)), named = new Set([...String(s.body || '').matchAll(/aria-label="(黒い丸|白い丸|半分ずつの丸)"/g)].map((m) => ({ 黒い丸: 'libX', 白い丸: 'libO', 半分ずつの丸: 'libB' })[m[1]]));
      if (dots.length) for (const k of named) assert.ok(used.has(k), `${id}：文に出てくる丸（${k}）が、図にない`);
      answers[id] = { s, p, me, foe, c, out: new Set(p.outside) };
      if (part === 'jissen') { numbers(id, s.body, [[c.a, c.b]]); return; }
      const t = raceTable(p.s, N, me, foe, new Set(p.outside)), after = (m, w = 'X') => { const r = t.drop(p.s, m, w, -1), q = count(r.s, me, foe); return [q.a, q.b]; };
      // 文の数は、はじめの形か、どちらかの呼吸点に1つ打ったあとか、のどれか
      const near1 = [...GO.group(p.s, N, me).libs, ...GO.group(p.s, N, foe).libs].filter((m) => t.drop(p.s, m, 'X', -1)).map((m) => after(m));
      // 「白が印のついた石を打って、いまは」の問題では、はじめの形は1手前
      const text = `${s.body || ''}${s.prompt || ''}${s.why || ''}${(s.choices || []).map((q) => q.why || '').join('')}`; single(id, text, c);
      numbers(id, text, [[c.a, c.b], ...(part === 'dore' ? [[c.a + 1, c.b]] : [])], part === 'dore' ? [[c.a, c.b], [c.a - 1, c.b]] : near1);
      Object.assign(answers[id], { t, after });
      if (s.type === 'teach') return;
    }
    if (s.type === 'teach') return;
    raceProblems++;
    if (s.type === 'quiz') { assert.ok(s.choices.every((c, k) => (k === s.answer ? !c.t : c.why)) && s.choices.length === 3, `${id}：選択肢`); return; }
    const p = GO.parse(s.board), n = p.n, out = new Set(p.outside), key = canon(s.board), at = (v) => (Array.isArray(v) ? xy(v) : p.labels[v]);
    assert.equal(n, N, `${id}：盤の大きさ`); assert.ok(!seen.has(key), `${id}：${seen.get(key)}と同じ形の盤`); seen.set(key, id);
    if (s.view) { const [x0, y0, x1, y1] = s.view; [...p.s].forEach((_, k) => { if (!out.has(k)) assert.ok(k % n >= x0 && k % n <= x1 && ((k / n) | 0) >= y0 && ((k / n) | 0) <= y1, `${id}：見えない所に、石か空いた点がある`); }); }
    if (s.type === 'gpick' && s.groups) {
      // 攻め合いの相手：黒にとなり合い、外に出られない白だけ
      const me = xy(Object.keys(s.marks)[0].split(',').map(Number)), mine = GO.group(p.s, n, me).stones, shut = GO.groups(p.s, n, 'O').filter((g) => !g.libs.some((k) => out.has(k)) && g.stones.some((k) => GO.nbr(n)[k].some((q) => mine.includes(q))));
      assert.ok(shut.length === 1 && shut[0].stones.includes(xy(s.answer[0])) && !GO.group(p.s, n, me).libs.some((k) => out.has(k)), `${id}：囲まれている白`); return;
    }
    if (s.type === 'gpick') { const v = GO.group(p.s, n, xy(s.target)).libs.length; assert.ok(s.answer === 'libs' && s.why.includes(`${v}つ`), `${id}：呼吸点の数`); return; }
    if (s.type === 'gcount' && s.what === 'libs') { assert.ok(GO.group(p.s, n, xy(s.target)).libs.length >= 3, `${id}：数える数`); return; }
    const me = xy(s.me), foe = xy(s.target), c0 = count(p.s, me, foe);
    // 攻め合いがいくつもある盤では、ほかの攻め合いの空いた点は、読みに入れない（そこに打つのは、手を1つ休むのと同じ）
    const room = new Set(s.only ? flood(p.s, n, [me, foe].flatMap((q) => GO.group(p.s, n, q).libs)) : [...p.s].map((_, k) => k).filter((k) => !out.has(k))), apart = new Set([...p.s].map((_, k) => k).filter((k) => p.s[k] === '.' && !room.has(k))), table = raceTable(p.s, n, me, foe, apart);
    assert.ok(p.s[me] === 'X' && p.s[foe] === 'O', `${id}：印の石`);
    const kinds = { '1,1': 'me', '1,-1': 'first', '-1,-1': 'foe', '0,0': 'seki' }, kind = kinds[`${table.at(p.s, 'X')},${table.at(p.s, 'O')}`], byNum = c0.a > c0.b ? 'me' : c0.a === c0.b ? 'first' : 'foe';
    answers[id] = { s, p, me, foe, c: c0, t: table, out, kind };
    if (s.type === 'gcount') { assert.equal(kind, byNum, `${id}：数えた結果と、読んだ結果がちがう`); if (/黒の勝ち/.test(s.why)) assert.equal(kind, 'me', `${id}：説明`); return; }
    assert.equal(s.type, 'glife', `${id}：問題の種類`);
    assert.deepEqual([...lifeErrors(s)], [], `${id}：手順（アプリの自己診断）`);
    // コウしだいの形は、使わない
    if (table.sawKo) for (const free of 'XO') { const t2 = raceTable(p.s, n, me, foe, apart, { free }); for (const c of 'XO') assert.equal(t2.at(p.s, c), table.at(p.s, c), `${id}：コウしだいで、結果が変わる`); }
    // アプリの読みとくらべる。打つことがある点は、問題の中の空いた点と、外に呼吸点のない石
    const pts = [...p.s].map((_, k) => k).filter((k) => !apart.has(k) && (p.s[k] === '.' || (![me, foe].some((q) => GO.group(p.s, n, q).stones.includes(k)) && !GO.group(p.s, n, k).libs.some((q) => apart.has(q)))));
    const app = (pos, c, ko) => GO.raceRead(pos, n, { x: me, o: foe, pts }, c, ko), same = (pos, c, ko, what) => { const v = app(pos, c, ko); if (v !== null) assert.equal(v, table.at(pos, c, ko), `${id}：${what}の、アプリの読み`); };
    if (!table.sawKo) for (const c of 'XO') assert.equal(app(p.s, c, -1), table.at(p.s, c), `${id}：アプリの読み（${c}が先）`);
    /** 手順を並べて、最後にどちらが取ったか */
    const lay = (pos, ko, line, c) => { for (const m of movesOf(line)) { const q = pt(n, m); if (q >= 0) { const r = table.drop(pos, q, c, ko); assert.ok(r && !out.has(q), `${id}：手順の ${m} が打てない`); pos = r.s; ko = r.ko; } else ko = -1; c = GO.other(c); } return pos[foe] !== 'O' ? 'X' : pos[me] !== 'X' ? 'O' : '-'; };
    const plainCount = !/^(?:seki|me)$/.test(part) && !['seki'].includes(kind) && !(eye(p.s, me, 'X') || eye(p.s, foe, 'O'));   // 数だけで決まる形か（セキと眼の回はのぞく）
    if (s.ask === 'status') {
      raceMovesRead += 2;
      assert.equal(kind, s.answer, `${id}：答え`); if (plainCount) assert.equal(byNum, s.answer, `${id}：数えた結果とちがう`);
      if (s.answer !== 'me') assert.equal(lay(p.s, -1, s.seq.me, 'X'), s.answer === 'first' ? 'X' : 'O', `${id}：黒が先の手順`);
      if (s.answer !== 'foe') assert.equal(lay(p.s, -1, s.seq.foe, 'O'), s.answer === 'first' ? 'O' : 'X', `${id}：白が先の手順`);
      assert.equal(!!s.seki, part === 'seki' || kind === 'seki' || /matome/.test(part) && !!s.seki, `${id}：セキの選択肢`);
      numbers(id, s.why, [[c0.a, c0.b]], /白が先に1つふさいでも/.test(s.why) ? [[c0.a - 1, c0.b]] : /黒が先に1つふさいでも/.test(s.why) ? [[c0.a, c0.b - 1]] : []); single(id, `${s.why}／${s.hint || ''}`, c0);
      const w = plain(s.why);
      if (/共通の呼吸点は1つだけ/.test(w)) assert.equal(c0.both, 1, `${id}：共通の呼吸点の数`);
      if (/共通の(?:呼吸点が)?2つ/.test(w)) assert.equal(c0.both, 2, `${id}：共通の呼吸点の数`);
      if (/残っているのは、共通の呼吸点が2つだけ/.test(w)) assert.deepEqual([c0.a, c0.b], [2, 2], `${id}：残っている呼吸点`);
      if (/眼があるのは黒だけ/.test(w)) assert.ok(eye(p.s, me, 'X') && !eye(p.s, foe, 'O'), `${id}：眼`); else if (/眼があるのは白だけ/.test(w)) assert.ok(eye(p.s, foe, 'O') && !eye(p.s, me, 'X'), `${id}：眼`); else assert.ok(!eye(p.s, me, 'X') && !eye(p.s, foe, 'O'), `${id}：眼があるのに、説明がない`);
      return;
    }
    const goal = s.goal === 'seki' ? 0 : 1, long = !!(s.tree || s.starts), done = new Set(), free = (pos, ko) => (s.only ? [...s.labels].map(at) : [...pos].map((_, k) => k).filter((k) => !out.has(k))).filter((k) => table.drop(pos, k, 'X', ko)).map(nameOf).sort();
    const others = s.other ? s.other.map(xy) : [];
    const scene = (pos, ko, q) => {
      if (done.has(pos + ko)) return; done.add(pos + ko);
      const legal = free(pos, ko); assert.deepEqual([...Object.keys(q.good), ...Object.keys(q.bad), ...(q.fuzzy || [])].sort(), legal, `${id}：打てる手と、書いてある手が合わない`);
      assert.ok(Object.keys(q.good).length, `${id}：正解がない`); assert.ok(!q.fuzzy?.length || table.sawKo, `${id}：コウが出ないのに、はっきりしない手がある`);
      for (const m of legal) {
        if (q.fuzzy?.includes(m)) continue;
        const r = table.drop(pos, pt(n, m), 'X', ko), v = table.at(r.s, 'O', r.ko) ?? (s.only && !room.has(pt(n, m)) ? table.at(p.s, 'O') : undefined), good = m in q.good; raceMovesRead++;
        assert.equal(v >= goal, good, `${id}：${m} は${good ? '正解ではない' : 'まちがいではない'}（読み ${v}）`); if (r.s[foe] === 'O' && !s.only) same(r.s, 'O', r.ko, m);
        const c = count(pos, me, foe), c1 = count(r.s, me, foe);
        if (good) {
          if (plainCount && r.s[foe] === 'O' && goal) assert.ok(byCount(c1, 'O'), `${id}：${m} のあと、数えると負けている（黒${c1.a}・白${c1.b}）`);
          if (!long) { assert.equal(lay(r.s, r.ko, q.good[m], 'O'), goal ? 'X' : '-', `${id}：${m} のつづき`);
            const w = plain(s.why), up = w.match(/黒の呼吸点が(\d)つから(\d)つにふえました/), cap = w.match(/白石を(\d)つ取って/);
            if (up) { raceNotes++; assert.deepEqual([+up[1], +up[2]], [c.a, c1.a], `${id}：ふえた数`); } if (cap) { raceNotes++; assert.equal(r.took, +cap[1], `${id}：取った数`); }
            const than = w.match(/白の(\d)つより多い/); if (than) assert.ok(+than[1] === c1.b && c1.a > c1.b, `${id}：白の数`);
            if (/もうふえません/.test(w)) for (const [k] of [...r.s].entries()) { const z = out.has(k) ? null : table.drop(r.s, k, 'O', r.ko); if (z && z.s[me] === 'X') assert.ok(count(z.s, me, foe).b <= c1.b, `${id}：白が ${nameOf(k)} に打つと、呼吸点がふえる`); }
            if (/眼が1つできました/.test(w)) assert.ok(!eye(p.s, me, 'X') && eye(r.s, me, 'X'), `${id}：眼ができていない`);
            if (!s.only) { numbers(id, w, [[c.a, c.b]], [[c1.a, c1.b]]); numbers(id, `${s.prompt || ''}／${s.hint || ''}`, [[c.a, c.b]], []); }
          } else if (!q.good[m]) assert.equal(r.s[foe], '.', `${id}：${m} で終わりではない`);
          else { const [a, next] = q.good[m], k = pt(n, a), z = k < 0 ? { s: r.s, ko: -1 } : table.drop(r.s, k, 'O', r.ko); assert.ok(z && !out.has(k), `${id}：白の応手 ${a}`); scene(z.s, z.ko, next); }
          continue;
        }
        const line = q.bad[m], end = lay(r.s, r.ko, line, 'O'), want = v < 0 ? 'O' : '-'; assert.equal(end, want, `${id}：${m} のあとの手順（${line}）`);
        // だめな理由の文：数の変わり方が、ほんとうか
        const reply = line && line.slice(0, 2) !== '--' ? pt(n, line.slice(0, 2)) : -1, z = reply >= 0 ? table.drop(r.s, reply, 'O', r.ko) : null, c2 = z && z.s[me] === 'X' ? count(z.s, me, foe) : null, why = raceWhy(pos, r.s, n, me, foe, pt(n, m), r.ko, reply), k = pt(n, m), my = GO.group(pos, n, me).libs.includes(k), his = GO.group(pos, n, foe).libs.includes(k);
        raceNotes++;
        const num = (why.match(/\d+/g) || []).map(Number);
        if (/共通の呼吸点です/.test(why)) assert.ok(my && his && c1.a < c.a && c1.b < c.b, `${id}：${m}「${why}」`);
        else if (/黒の呼吸点です/.test(why)) assert.ok(my && !his && num[0] === c.a - c1.a, `${id}：${m}「${why}」`);
        else if (/白がのびて/.test(why)) assert.ok(his && num[0] === c1.b && c2 && num[1] === c2.b && c2.b > c1.b, `${id}：${m}「${why}」`);
        else if (/まにあいませんでした/.test(why)) assert.ok(his && num[0] === c.b - c1.b && !(c2 && c2.b > c1.b), `${id}：${m}「${why}」`);
        else if (/まだ足りません/.test(why)) assert.ok(c1.a > c.a, `${id}：${m}「${why}」`);
        else assert.ok(/ふえていません/.test(why) && c1.a === c.a && c1.b === c.b, `${id}：${m}「${why}」`);
        // 数えて、なっとくできるか：打ったあと、または白が応じたあとに、数で負けている
        if (plainCount && goal && !s.only) assert.ok(!byCount(c1, 'O') || (c2 && !byCount(c2, 'X')), `${id}：${m} のあと、数えても負けていない（黒${c1.a}・白${c1.b}）`);
        const told = plain(typeof s.tell === 'object' ? s.tell[m] || '' : ''), left = told.match(/黒の呼吸点も、残り(\d)つ/);
        if (/セキ/.test(told)) assert.equal(v, 0, `${id}：${m} は、セキではない`);
        if (left) assert.ok(+left[1] === c1.a && c1.a < c.a, `${id}：${m}「${told}」`);
      }
      if (!long && !s.only) assert.ok(Object.keys(q.bad).length >= (part === 'saigo' ? 0 : 2), `${id}：まちがいの手が少ない`);
    };
    if (s.starts) for (const [m, q] of Object.entries(s.starts)) { const r = table.drop(p.s, pt(n, m), 'O', -1); assert.ok(r, `${id}：白の1手目 ${m}`); scene(r.s, r.ko, q); }
    else scene(p.s, -1, s.tree || s);
    if (long) numbers(id, s.why, [[c0.a, c0.b]], []);
    if (!s.only) single(id, [s.prompt, s.why, ...(Array.isArray(s.hint) ? s.hint.slice(0, 1) : [s.hint]), ...(s.tell && typeof s.tell === 'object' ? Object.values(s.tell) : [])].join('／'), c0);
    assert.ok(!Array.isArray(s.hint) || (long && s.hint.length > 1), `${id}：ヒントの書き方`);
    if (s.tell && typeof s.tell === 'object') for (const k of Object.keys(s.tell)) assert.ok(s.only ? s.labels.includes(k) && nameOf(at(k)) in s.bad : k in s.bad, `${id}：説明のある手 ${k} が、まちがいの手ではない`);
    // ── 攻め合いが2つ・3つある盤：ほかの攻め合いは、もう決まっているか。文の数と、印の場所
    if (s.only) {
      assert.equal(kind, 'first', `${id}：急ぐ攻め合い`); const spots = Object.fromEntries(s.labels.map((k) => [k, at(k)]));
      const races = [[me, foe], ...others.flatMap((v, k) => (k % 2 ? [] : [[v, others[k + 1]]]))], where = (k) => races.findIndex(([a, b]) => [a, b].some((q) => GO.group(p.s, n, q).libs.includes(k)));
      races.slice(1).forEach(([a, b]) => { const c = count(p.s, a, b), t = raceTable([...p.s].join(''), n, a, b, new Set([...out, ...[...p.s].map((_, k) => k).filter((k) => p.s[k] === '.' && !flood(p.s, n, [...GO.group(p.s, n, a).libs, ...GO.group(p.s, n, b).libs]).includes(k))])); assert.equal(`${t.at(p.s, 'X')},${t.at(p.s, 'O')}`, c.a > c.b ? '1,1' : '-1,-1', `${id}：もう決まっている攻め合い`); assert.notEqual(c.a, c.b, `${id}：もう決まっている攻め合いの数`); });
      for (const { v, before } of pairs(s.why)) {
        const mark = before.match(/[△□A-C](?=[^△□A-C]*$)/)?.[0], w = !mark ? -1 : /[A-C]/.test(mark) ? where(spots[mark.toLowerCase()]) : (mark === '△') === !s.swap ? 0 : 1; assert.ok(w >= 0 && (/[A-C]/.test(mark) || races.length === 2), `${id}：どの攻め合いの数か、分からない「${plain(s.why)}」`);
        const c = count(p.s, ...races[w]); raceNotes++; assert.deepEqual(v, [c.a, c.b], `${id}：${mark} の数「${plain(s.why)}」`);
      }
      for (const [k, text] of Object.entries(s.tell)) { const w = where(spots[k]), [a, b] = races[w], c = count(p.s, a, b); numbers(id, text, [[c.a, c.b]], []); if (/もう黒の勝ち/.test(text)) assert.ok(w > 0 && c.a > c.b, `${id}：${k} の説明`); if (/もうまにあいません/.test(text)) assert.ok(w > 0 && c.a < c.b, `${id}：${k} の説明`); if (/黒の呼吸点です/.test(text)) assert.ok(GO.group(p.s, n, me).libs.includes(spots[k]), `${id}：${k} の説明`); }
    }
  });
  assert.deepEqual([seme.length, raceProblems], [14, 61], '攻め合い：レッスンと問題の数');
  // ── 図の説明「Aにのびると、2つから4つに」「Aに打つと、白石が2つ取れて、1つから3つに」「Aをつめれば、ふえない。Bだと、ふえる」
  const figAt = (part) => answers[`go.seme-${part} 1番目`], play = (f, k) => f.t.drop(f.p.s, f.p.labels[k], 'X', -1);
  { const f = figAt('nobi'), r = play(f, 'a'), c = count(r.s, f.me, f.foe), w = plain(f.s.body); assert.ok(/2つから4つ/.test(w) && /白の3つより多い/.test(w) && f.c.a === 2 && c.a === 4 && c.b === 3 && f.t.at(r.s, 'O') === 1 && f.kind === undefined && f.t.at(f.p.s, 'X') === 1, '図：のびる'); for (const k of GO.group(f.p.s, N, f.foe).libs) assert.equal(f.t.at(f.t.drop(f.p.s, k, 'X', -1).s, 'O'), -1, '図：つめるだけでは、まにあわない'); }
  { const f = figAt('toru'), r = play(f, 'a'), c = count(r.s, f.me, f.foe), w = plain(f.s.body); assert.ok(/白石が2つ取れて/.test(w) && /1つから3つ/.test(w) && r.took === 2 && f.c.a === 1 && c.a === 3 && f.t.at(r.s, 'O') === 1, '図：取ってふやす'); }
  { const f = figAt('tome'), a = play(f, 'a'), b = play(f, 'b'), grow = (s) => Math.max(...[...s].map((v, k) => (v === '.' && !f.out.has(k) ? f.t.drop(s, k, 'O', -1) : null)).filter((z) => z && z.s[f.me] === 'X').map((z) => count(z.s, f.me, f.foe).b)); assert.ok(f.t.at(a.s, 'O') === 1 && f.t.at(b.s, 'O') === -1 && grow(a.s) <= count(a.s, f.me, f.foe).b && count(f.t.drop(b.s, f.p.labels.a, 'O', -1).s, f.me, f.foe).b > count(b.s, f.me, f.foe).b && f.c.b === 2, '図：のびられる前に止める'); }
  { const f = figAt('soto'); for (const [k, v] of Object.entries(f.s.go.marks)) if (/^lib/.test(v)) assert.equal(f.t.at(f.t.drop(f.p.s, xy(k.split(',').map(Number)), 'X', -1).s, 'O'), v === 'libO' ? 1 : -1, '図：相手の呼吸点をつめる'); }
  { const f = figAt('seki'); assert.ok(f.c.a === 2 && f.c.b === 2 && f.c.both === 2 && f.t.at(f.p.s, 'X') === 0 && f.t.at(f.p.s, 'O') === 0, '図：セキ'); }
  { const f = figAt('me'); assert.ok(f.c.a === 2 && f.c.b === 2 && f.t.at(f.p.s, 'O') === 1 && GO.nbr(N)[f.p.labels.a].every((q) => f.p.s[q] === 'X') && !eye(f.p.s, f.foe, 'O'), '図：眼あり眼なし'); }
  { const f = figAt('saki'); assert.ok(f.t.at(f.p.s, 'X') === 1 && f.t.at(f.p.s, 'O') === -1, '図：同じ数'); }
  for (const [part, i, want] of [['nani', 1, '1,-1'], ['nani', 4, '1,-1'], ['kazoe', 1, '1,-1'], ['uchi', 1, '1,-1'], ['dore', 4, '1,-1']]) { const f = answers[`go.seme-${part} ${i}番目`]; assert.equal(`${f.t.at(f.p.s, 'X')},${f.t.at(f.p.s, 'O')}`, want, `図：${part} ${i}`); }
  { // 「白が印のついた石を打って、黒の呼吸点を1つつめた」：その石がなければ、黒3つ・白2つで、黒の勝ち
    const f = answers['go.seme-dore 4番目'], k = xy(Object.entries(f.s.go.marks).find(([, v]) => v === 'last')[0].split(',').map(Number)), s = [...f.p.s].map((v, i) => (i === k ? '.' : v)).join(''), c = count(s, f.me, f.foe); assert.ok(f.p.s[k] === 'O' && c.a === 3 && c.b === 2 && raceTable(s, N, f.me, f.foe, f.out).at(s, 'O') === 1, '図：数え直す'); }

  // ── アプリの攻め合いの読み（GO.races）を、弱い手どうしの対局の盤でも、上の別の読みとくらべる
  let read = 0; const hotAt = [], outOf = (st, r) => new Set([...st.s].map((_, i) => i).filter((i) => st.s[i] === '.' && !r.pts.includes(i)));
  for (let g = 0; g < 40 && read < 150; g++) {
    let st = { n: N, s: '.'.repeat(81), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 };
    for (let k = 0; k < 90 && st.passes < 2; k++) {
      st = GO.apply(st, GO.think({ ...st, playouts: 40, timeMs: 1e9, seed: g * 1000 + k + 1 }).move);
      for (const r of GO.races(st)) { if (r.pts.length > 9 || read >= 150) continue; read++; const t = raceTable(st.s, N, r.x, r.o, outOf(st, r)); assert.deepEqual([r.X, r.O], [t.at(st.s, 'X'), t.at(st.s, 'O')], `対局の盤の攻め合い（${GO.ptName(N, r.x)}と${GO.ptName(N, r.o)}）${GO.rowsOf(N, st.s).join('/')}`); if (r.X === 1 && r.O === -1) hotAt.push([st, r]); }
    }
  }
  assert.ok(read === 150 && hotAt.length > 10, `対局の盤で見つけた攻め合いの数（${read}・${hotAt.length}）`);
  for (const [st, r] of hotAt.slice(0, 40)) { const t = raceTable(st.s, N, r.x, r.o, outOf(st, r)), win = st.turn === 'X' ? 1 : -1, all = r.pts.filter((i) => { const z = t.drop(st.s, i, st.turn, st.ko); return z && t.at(z.s, GO.other(st.turn), z.ko) === win; }).sort((a, b) => a - b), got = [...GO.raceMoves(st, r)].sort((a, b) => a - b); assert.ok(got.every((i) => all.includes(i)) && (got.length === all.length || t.sawKo), `対局の盤の、攻め合いに勝つ手（アプリ ${got.map(nameOf).join(' ')}／ここ ${all.map(nameOf).join(' ')}）${GO.rowsOf(N, st.s).join('/')} ${st.turn}`); }

  // ── 攻め合いから始まる対局の、はじめの局面と、コーチのひとこと
  const cfg = setups.seme9, p = GO.parse(cfg.setup.split('/')), st = { n: N, s: p.s, turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }, [me, foe] = cfg.race.map(xy), list = GO.races(st), hot = GO.hotRace(list);
  assert.ok([...p.s].filter((v) => v === 'X').length === [...p.s].filter((v) => v === 'O').length && list.length === 1 && GO.group(p.s, N, hot.x).stones.includes(me) && GO.group(p.s, N, hot.o).stones.includes(foe) && hot.a === 3 && hot.b === 3, '対局のはじめ：攻め合いは1つで、どちらも3つ');
  assert.ok(GO.groups(p.s, N).every((g) => g.libs.length > 1), '対局のはじめ：アタリの石');
  assert.equal([...GO.raceMoves(st, hot)].map(nameOf).sort().join(' '), GO.group(p.s, N, foe).libs.map(nameOf).sort().join(' '), '対局のはじめ：攻め合いに勝つ手');
  assert.ok(new RegExp(`白石を${GO.group(p.s, N, foe).stones.length}つ取れて`).test(plain(seme.at(-1).steps[0].body)), '対局の説明：取れる石の数');
  const judge = (s0, m) => { const i = pt(N, m), after = GO.apply(s0, i); return GO.weigh(GO.review(s0, i), s0, i, GO.lossOf(s0, after, i, 6.5, 20000)); }, lineOf = (rv) => rv.lines[0];
  for (const i of GO.group(p.s, N, foe).libs) { const rv = judge(st, nameOf(i)); assert.ok(rv.level === 'ok' && lineOf(rv).d.grace && /黒が3つ、白が3つ/.test(lineOf(rv).why) && !rv.lines.some((l) => l.kind !== 'good'), `コーチ：攻め合いに勝つ手 ${nameOf(i)}`); }
  for (const [m, how, link] of [...GO.group(p.s, N, me).libs.map((i) => [nameOf(i), 'own', 'go.seme-soto']), ['ef', 'away', 'go.seme-dore'], ['hf', 'away', 'go.seme-dore']]) { const rv = judge(st, m), l = lineOf(rv); assert.ok(rv.level === 'blunder' && l.kind === 'gsemeai' && l.d.how === how && l.link === `#/go/${link}` && GO.raceMoves(st, hot).includes(l.better.to), `コーチ：${m}（${how}）→ ${rv.level} ${l.kind} ${l.d?.how}`); }
  { // 勝ったあとに、もう1手つめる：急がなくてよい、と言う。そのままにして終わっても、白は死んだ石
    let s1 = GO.apply(GO.apply(st, pt(N, 'fa')), pt(N, 'hg')); const rv = judge(s1, 'fb'); assert.ok(rv.lines[0].kind === 'gsemeai' && rv.lines[0].d.how === 'extra', `コーチ：もう勝っている攻め合い（${rv.lines[0].kind}）`);
    assert.ok(/黒（呼吸点3つ）と、[^（]*白（呼吸点2つ）/.test(rv.lines[0].why) && rv.lines[0].d.a === 3 && rv.lines[0].d.b === 2, `コーチ：呼吸点の数「${rv.lines[0].why}」`);
    const white = GO.group(s1.s, N, foe).stones, black = GO.group(s1.s, N, me).stones;
    for (const v of [0.4, -0.4, -1]) { const dead = GO.deadStones(s1, Array(81).fill(v)); assert.ok(white.every((i) => dead.includes(i)) && !black.some((i) => dead.includes(i)), '死んだ石：決着のついた攻め合い'); }
    // 決着のついた攻め合いをかたづけた局面：取り上げた石と、その中の空いた点には、もう打たない
    const clear = GO.raceClear(s1), sorted = (list) => [...new Set(list)].sort((a, b) => a - b); assert.ok(white.every((i) => clear.s[i] === '.') && black.every((i) => clear.s[i] === 'X'), '相手：決着のついた攻め合いを、かたづける');
    assert.deepEqual(sorted(clear.off || []), sorted([...white, ...hot.area.filter((i) => s1.s[i] === '.')]), '相手：もう打たない所');
    { const open = [...clear.s].map((_, i) => i).filter((i) => clear.s[i] === '.' && !clear.off.includes(i)), keep = open.slice(0, 3), r = GO.think({ n: N, s: clear.s, turn: 'O', playouts: 400, timeMs: 1e9, avoid: [...clear.off, ...open.slice(3)] }); assert.ok(r.top.every((t) => t.move < 0 || keep.includes(t.move)) && (r.move < 0 || keep.includes(r.move)), `相手：選ばないはずの点を、選んだ（${nameOf(r.move)}）`); }
    for (let k = 0; k < 3; k++) { const q = GO.pick({ st: { ...s1, turn: 'O' }, level: 'normal', race: true }); assert.ok(q.move < 0 || (s1.s[q.move] === '.' && !hot.area.includes(q.move)), `相手：もう負けている攻め合いに打った（${nameOf(q.move)}）`); }
    const lost = GO.apply(st, pt(N, 'ef')); assert.ok(GO.group(p.s, N, me).libs.includes(GO.pick({ st: lost, level: 'easy', race: true }).move), '相手：先に打てば勝てる攻め合いを、打たない'); }
  { // 共通の呼吸点を先につめた：外側から、と言う（レッスンの形を、そのまま広い盤に置いて）
    const f = answers['go.seme-uchi 4番目'], a = { ...st, s: f.p.s }, r = GO.hotRace(GO.races(a)), libs = (k) => GO.group(a.s, N, k).libs, both = libs(f.me).find((i) => libs(f.foe).includes(i)), l = judge(a, nameOf(both)).lines[0];
    assert.ok(r && r.a === 3 && r.b === 3 && l.kind === 'gsemeai' && l.d.how === 'both' && l.link === '#/go/go.seme-uchi', `コーチ：共通の呼吸点（${l.kind} ${l.d?.how}）`); }
}

// ── 囲碁「中盤の打ち方」 ──
// 考える時間ではなく試し打ちの回数で止め、乱数の種も決めてあるので、結果は毎回同じ
const think = (st, komi, playouts) => GO.think({ n: st.n, s: st.s, turn: st.turn, ko: st.ko ?? -1, caps: { X: 0, O: 0 }, last: st.last ?? -1, komi, playouts, timeMs: 120000, wantOwner: true, seed: 5 });
const area = (r) => r.owner.reduce((a, b) => a + b, 0);
/** コミを形勢に合わせる。どちらかが大差で勝っていると、良い手と悪い手の差が出にくくなるため */
function balance(st) {
  let k = 6.5;
  for (let i = 0; i < 2; i++) k = Math.floor((area(think(st, k, 1500)) + area(think({ ...st, turn: 'O' }, k, 1500))) / 2) + 0.5;
  return k;
}
/** 手順を順に並べる。打てない手があれば止める */
function lay(id, st, line, what) {
  let { s, ko = -1 } = st, c = st.turn;
  for (const i of line) { const r = GO.play(s, st.n, i, c, ko); assert.ok(!r.illegal, `${id}：${what}が打てない（${GO.ptName(st.n, i)}）`); s = r.s; ko = r.ko; c = GO.other(c); }
  return { ...st, s, ko, turn: c, last: line.at(-1) };
}
const chuban = games.find((g) => g.id === 'go').chapters.find((c) => c.title.endsWith('中盤の打ち方')).lessons;
let goProblems = 0, goRead = 0;
for (const l of chuban) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}問目`, board = s.board || s.go?.board;
  if (s.type === 'quiz') assert.ok(s.choices[s.answer], `${id}：答えの番号`);
  if (s.type === 'play') { const p = GO.parse(setups[s.variant].setup.split('/')); assert.equal(p.n, setups[s.variant].n, `${id}：盤の大きさ`); }
  if (!board) return;
  const p = GO.parse(board), n = p.n, at = (v) => (Array.isArray(v) ? (v[1] - 1) * n + v[0] - 1 : p.labels[v]);
  assert.ok(board.every((r) => r.length === n) && [9, 13].includes(n), `${id}：盤が四角でない`);
  for (const c of ['X', 'O']) for (const g of GO.groups(p.s, n, c)) assert.ok(g.libs.length, `${id}：呼吸点のない石がある（${GO.ptName(n, g.stones[0])}）`);
  const st = { n, s: p.s, turn: s.turn || 'X' };
  if (s.type === 'gline') { goProblems++; lay(id, st, s.line.map(at), '手順'); return; }
  if (s.type === 'gcount') { goProblems++; const sc = GO.score({ n, s: p.s, caps: { X: 0, O: 0 } }, [], 6.5); assert.ok([...p.s].every((c, k) => c !== '.' || sc.map[k]), `${id}：だれの陣地でもない点が残っている`); return; }
  if (s.type === 'gpick') {
    goProblems++;
    const color = p.s[at(s.answer[0])];
    assert.ok(color !== '.' && Object.keys(s.whys || {}).every((k) => p.s[at(k.split(',').map(Number))] === color), `${id}：石のない点がまざっている`);
    return;
  }
  if (s.type !== 'gmove') return;
  goProblems++;
  if (s.goal === 'kill' || s.goal === 'live') { assert.equal(GO.ldWinningMoves(p.s, n, { target: at(s.target), area: s.area.map(at), toMove: 'X' }).length, 1, `${id}：正解が1つではない`); return; }
  const ans = s.answers.map(at), labels = (s.labels || []).map(at);
  for (const a of ans) { const after = lay(id, st, [a], '答え'); if (s.after) lay(id, after, s.after.map(at), '続きの手順'); }
  for (const [k, to] of Object.entries(s.refutes || {})) lay(id, st, [at(k), at(to)], '相手の応手');
  if (s.punish) assert.equal(p.s[at(s.punish)], '.', `${id}：相手の応手が、石のある点`);
  for (const k of Object.keys(s.near || {})) { const i = at(k.split(',').map(Number)); lay(id, st, [i], 'おしい手'); assert.ok(!ans.includes(i), `${id}：答えが「おしい手」になっている`); }
  const komi = balance(st); goRead++;
  if (s.only) {
    // A・B・C の問題：答えが、ほかの2つより2目以上良いか
    const v = new Map(labels.map((m) => [m, area(think(lay(id, st, [m], '選ぶ点'), komi, 2500))]));
    const gap = Math.min(...labels.filter((m) => !ans.includes(m)).map((m) => v.get(ans[0]) - v.get(m)));
    assert.ok(gap >= 2, `${id}：ほかの点との差が ${gap.toFixed(1)}目しかない`);
  } else {
    // 好きな点に打つ問題：エンジンが自分で選ぶ手が、答えに入っているか。違う手を選んだときは、打ったあとをもっと深く読みくらべる
    const m = think(st, komi, 6000).move;
    if (ans.includes(m)) return;
    const v = (q) => area(think(lay(id, st, [q], '読みくらべる手'), komi, 9000));
    assert.ok(m >= 0 && Math.max(...ans.map(v)) - v(m) >= 1, `${id}：エンジンは ${m < 0 ? 'パス' : GO.ptName(n, m)} のほうが良いと読んでいる`);
  }
});

// ── 囲碁「終わり方と、地の数え方」 ──
const owari = games.find((g) => g.id === 'go').chapters.find((c) => c.title.endsWith('終わり方と、地の数え方')).lessons;
/** 空いた点のかたまりと、その持ち主（書き方をアプリと別にした、塗りつぶしの数え方）。owner は 'X'・'O'・''（両方にさわる） */
const landsOf = (s, n) => { const left = new Set([...s].flatMap((c, k) => (c === '.' ? [k] : []))), out = []; while (left.size) { const pts = flood(s, n, [[...left][0]]); pts.forEach((k) => left.delete(k)); const touch = new Set(pts.flatMap((k) => GO.nbr(n)[k]).map((k) => s[k]).filter((c) => c !== '.')); out.push({ pts, owner: touch.size === 1 ? [...touch][0] : '' }); } return out; };
/** 死んだ石を取り上げて数える。返り値 { X, O }＝それぞれの地、lifted＝取り上げた石の数 */
const landCount = (s, n, dead = []) => { const a = [...s], lifted = { X: 0, O: 0 }; for (const k of dead) { lifted[a[k]]++; a[k] = '.'; } const v = { X: 0, O: 0 }; for (const r of landsOf(a.join(''), n)) if (r.owner) v[r.owner] += r.pts.length; return { ...v, lifted }; };
/** 残っている石が生きていて、死んだ石が死んでいるか。どちらの番から打っても、乱打ちで確かめる */
const settled = (id, s, n, dead, low = 0.35) => {
  const lost = new Set(dead);
  for (const turn of ['X', 'O']) {
    const o = GO.ownership({ n, s, turn, playouts: 700, timeMs: 120000, seed: 4 });
    for (const g of GO.groups(s, n)) { const v = g.stones.reduce((a, k) => a + o[k], 0) / g.stones.length * (g.color === 'X' ? 1 : -1); assert.ok(g.stones.some((k) => lost.has(k)) ? v < -0.6 : v > low, `${id}：${GO.ptName(n, g.stones[0])}の${GO.COLOR_JA[g.color]}石は、${v < 0 ? '死んで' : '生きて'}いる見込み（${v.toFixed(2)}）`); }
  }
};
/** 手順を並べて数える（アプリの endRun・endCount とは別の書き方）。あとから打った石は、はじめからある石と、ついで（空いた点と新しい石だけを通って）つながらなければ、取り上げる */
const playOut = (id, p, line, dead0) => {
  const n = p.n, lost = new Set(dead0), root = (s, k) => s[k] !== '.' && s[k] === p.s[k] && !lost.has(k), got = { X: 0, O: 0 };
  let s = p.s, ko = -1, c = 'X';
  for (const m of movesOf(line)) { const k = pt(n, m); if (k >= 0) { const r = GO.play(s, n, k, c, ko); assert.ok(!r.illegal, `${id}：手順の ${m} が打てない（${line}）`); s = r.s; ko = r.ko; got[c] += r.captured.length; } else ko = -1; c = GO.other(c); }
  const off = [...s].flatMap((v, k) => {
    if (v === '.' || GO.group(s, n, k).stones.some((q) => root(s, q))) return [];
    const seen = new Set([k]), q = [k]; let home = false, wall = false;
    for (const a of q) for (const b of GO.nbr(n)[a]) { if (seen.has(b)) continue; const fixed = s[b] !== '.' && GO.group(s, n, b).stones.some((x) => root(s, x)); if (fixed && s[b] === v) home = true; else if (s[b] === GO.other(v)) { wall = true; } else { seen.add(b); q.push(b); } }
    return wall && !home ? [k] : [];
  }), t = landCount(s, n, off);
  return { s, off, X: t.X + got.X + t.lifted.O, O: t.O + got.O + t.lifted.X, diff: t.X + got.X + t.lifted.O - t.O - got.O - t.lifted.X, land: t };
};
let owProblems = 0, owRead = 0, owGames = 0;
const owAt = {}, owSeen = new Map(), owAsks = {};
for (const l of owari) l.steps.forEach((s, i) => {
  const id = `${l.id} ${i + 1}番目`, board = s.board || s.go?.board;
  if (s.type === 'play') { owGames++; assert.ok(setups[s.variant] && (setups[s.variant].late || s.ending), `${id}：対局の種類`); return; }
  if (s.type !== 'teach') { owProblems++; owAsks[s.type] = (owAsks[s.type] || 0) + 1; assert.ok(!/さっき|いま見つけた|前の問題|この前/.test(JSON.stringify(s)), `${id}：1問だけでは分からない書き方`); }
  if (!board) { if (s.type === 'quiz') assert.ok(s.answer === 0 && s.choices.slice(1).every((c) => c.why), `${id}：まちがいの理由`); return; }
  const p = GO.parse(board), n = p.n, at = (v) => (Array.isArray(v) ? (v[1] - 1) * n + v[0] - 1 : p.labels[v]), spot = (k) => at(k.split(',').map(Number));
  owAt[id] = { s, p, n, at };
  assert.ok(board.every((r) => r.length === n) && [7, 9].includes(n), `${id}：盤の大きさ`);
  assert.ok(GO.groups(p.s, n).every((g) => g.libs.length), `${id}：呼吸点のない石がある`);
  if (s.type !== 'teach' && s.type !== 'quiz') { const sig = `${s.type}${s.ask || ''}${p.s}${s.answer || ''}${s.color || ''}`; assert.ok(!owSeen.has(sig), `${id}：${owSeen.get(sig)}と同じ問題`); owSeen.set(sig, id); }
  const lands = landsOf(p.s, n), owner = (k) => lands.find((r) => r.pts.includes(k))?.owner;
  if (s.type === 'gpick') {
    if (s.groups) {
      const dead = s.answer.flatMap((v) => GO.group(p.s, n, at(v)).stones);
      settled(id, p.s, n, dead);
      assert.ok(GO.groups(p.s, n).some((g) => !g.stones.some((k) => dead.includes(k))) && Object.keys(s.whys || {}).every((k) => p.s[spot(k)] !== '.' && !dead.includes(spot(k))), `${id}：まちがいの候補と、その説明`);
      return;
    }
    settled(id, p.s, n, []);
    const kind = (k) => ({ X: '黒の地', O: '白の地', '': 'dame' })[owner(k)];
    if (s.answer === 'terr') { assert.ok(s.regions && lands.some((r) => r.owner !== s.color), `${id}：まちがいの候補がない`); const sizes = lands.filter((r) => r.owner === s.color).map((r) => r.pts.length); for (const [, k] of s.why.matchAll(/(\d+)目/g)) assert.ok(k === '1' || sizes.includes(+k), `${id}：説明の「${k}目」（じっさいは ${sizes.join('・')}目）`); }
    else {
      // ダメ：どちらの地でもない、1点だけの空き
      const free = lands.filter((r) => !r.owner); assert.ok(free.length && free.every((r) => r.pts.length === 1), `${id}：ダメの形`);
      if (Array.isArray(s.answer)) assert.deepEqual([...s.labels].filter((k) => !owner(p.labels[k])), [...s.answer], `${id}：ダメの答え`); else assert.equal(s.answer, 'dame');
    }
    for (const [k, t] of Object.entries(s.whys || {})) assert.ok(p.s[spot(k)] === '.' && (kind(spot(k)) === 'dame' ? /どちらの地でもありません/.test(t) : t.includes(kind(spot(k)))), `${id}：${k} の説明が、盤と合わない`);
    return;
  }
  const dead = s.type === 'gend' ? movesOf(s.dead || '').map((m) => pt(n, m)) : ((s.dead || s.go?.dead) || []).map(at);
  assert.ok(dead.every((k) => p.s[k] !== '.'), `${id}：死んだ石の場所に、石がない`);
  if (dead.length && (s.type === 'teach' || s.type === 'quiz')) settled(id, p.s, n, dead);
  if (s.type === 'gcount') {
    settled(id, p.s, n, dead);
    const v = landCount(p.s, n, dead), sc = GO.score({ n, s: p.s, caps: s.caps || { X: 0, O: 0 } }, dead, 6.5);
    assert.ok(sc.terr.X === v.X && sc.terr.O === v.O && sc.dead.X === v.lifted.X && sc.dead.O === v.lifted.O, `${id}：地の数が、別の数え方と合わない`);
    assert.ok(landsOf([...p.s].map((c, k) => (dead.includes(k) ? '.' : c)).join(''), n).every((r) => r.owner), `${id}：どちらの地でもない点が残っている`);
    if (s.what === 'lead') assert.ok(v.X !== v.O, `${id}：差がない`);
    if (s.what === 'fill') { const c = s.color, k = (s.caps?.[GO.other(c)] || 0) + v.lifted[c]; assert.ok(k > 0 && v[c] - k > 1, `${id}：うめる石の数`); }
    return;
  }
  if (s.type !== 'gend') return;
  assert.deepEqual([...endErrors(s)], [], `${id}：手順`);
  const goods = Object.keys(s.good), best = playOut(id, p, goods[0] + s.good[goods[0]], dead), end = GO.yose({ n, s: p.s, dead, depth: 12, nodes: 150000, timeMs: 1e9 }), key = (k) => (k < 0 ? '--' : LETTERS[k % n] + LETTERS[Math.floor(k / n)]);
  owRead++;
  settled(id, best.s, n, best.off);
  // 方法1：さかい目の読み切り。いちばん良い手がどれも正解に入っていて、目数も手順と同じ。表にない正解は、打ったあとを読む
  const top = end.list[0].v, tops = end.list.filter((q) => q.v === top).map((q) => key(q.move)).filter((m) => !s.only || Object.values(p.labels).includes(pt(n, m)));
  assert.ok(best.diff === top && tops.every((m) => goods.includes(m)), `${id}：読み切り ${tops.join('・')}（${top}目）と、答え ${goods.join('・')}（${best.diff}目）が合わない`);
  const after = (m) => { const k = pt(n, m), r = k < 0 ? { s: p.s, ko: -1, captured: [] } : GO.play(p.s, n, k, 'X'); if (r.illegal) return null; const z = GO.yose({ n, s: r.s, turn: 'O', ko: r.ko, dead: [...dead.filter((q) => r.s[q] !== '.'), ...(k >= 0 ? [k] : [])], depth: 9, nodes: 12000, timeMs: 1e9 }); return z.list[0].v + r.captured.length; };
  for (const m of goods) if (!tops.includes(m)) assert.equal(after(m), top, `${id}：${m} も正解になっている`);
  // ほかの手は、どれも損。さかい目の近くの手は、見せる手順の目数が、読み切りとも合うか
  for (const q of end.list) if (!goods.includes(key(q.move)) && (!s.only || Object.values(p.labels).includes(q.move))) { const m = key(q.move), shown = playOut(id, p, m + (s.bad?.[m] ?? s.foe ?? ''), dead).diff; assert.ok(Math.abs(shown - q.v) <= 1 && shown < top, `${id}：${m} のあとの目数（見せる手順 ${shown}・読み切り ${q.v}・正解 ${top}）`); }
  if (n === 7 && !s.only) for (let k = 0; k < n * n; k++) { const m = key(k); if (p.s[k] !== '.' || goods.includes(m) || end.list.some((q) => q.move === k)) continue; const v = after(m); assert.ok(v === null || v < top, `${id}：${m} でも損をしない`); }
  // 方法2：乱打ちの読み（面積）。正しく終わったときより1目きびしいコミなら黒は足りず、ゆるいコミなら勝てる。得をする手があるときは、パスだと負ける
  const full = (() => { const a = [...best.s]; for (const k of best.off) a[k] = '.'; const t = landCount(a.join(''), n); return t.X - t.O + a.filter((c) => c === 'X').length - a.filter((c) => c === 'O').length; })();
  const sim = (turn, komi) => { const r = GO.think({ n, s: p.s, turn, ko: -1, caps: { X: 0, O: 0 }, last: -1, komi, playouts: 5000, timeMs: 120000, seed: 5 }); return { m: key(r.move), x: turn === 'X' ? r.winrate : 1 - r.winrate }; };
  if (goods.includes('--')) {
    const hard = sim('X', full + 1).x, easy = sim('O', full - 1).x;
    assert.ok(hard < 0.35 && easy > 0.55, `${id}：乱打ちの読みでは、まだ打つ所がある（黒番 ${hard.toFixed(2)}・パスのあと ${easy.toFixed(2)}）`);
  } else {
    const first = sim('X', full - 1), pass = sim('O', full - 1).x;
    assert.ok(goods.includes(first.m) && pass < 0.35, `${id}：乱打ちの読みは ${first.m}（答えは ${goods.join('・')}）、パスのあとの見込み ${pass.toFixed(2)}`);
  }
  // 書いてある目数と、石のようす
  for (const [, k] of (s.why || '').matchAll(/(\d+)目へるところでした/g)) assert.equal(top - end.pass, +k, `${id}：説明の「${k}目」`);
  if (s.last) assert.equal(p.s[pt(n, s.last)], 'O', `${id}：白がいま打った石`);
  if (s.ask === 'over') assert.ok(!s.passed && goods.includes('--') === (goods.length === 1 && goods[0] === '--'), `${id}：終わりかどうかが、はっきりしない`);
});
assert.deepEqual([owari.length, owProblems, owGames], [13, 61, 2], 'レッスンと問題の数');
{
  // 説明の図と、問題文・説明に書いた数
  const fig = (id) => owAt[id], lose = (id, m) => { const { p, n } = fig(id), r = GO.yose({ n, s: p.s, depth: 12, nodes: 150000, timeMs: 1e9 }); return r.list.find((q) => q.move === pt(n, m)).v - r.pass; };
  assert.ok(lose('go.owari-kyoukai 1番目', 'ef') >= 8, '図のAがすき間で、入られると大きくへる');
  const da = fig('go.owari-dame 1番目'); assert.equal(landsOf(da.p.s, da.n).find((r) => r.pts.includes(da.p.labels.a)).owner, '', '図のAがダメ');
  const { p: k, n } = fig('go.owari-kazoeru 1番目'), low = landsOf(k.s, n).find((r) => r.pts.includes(80));
  assert.ok(low.owner === 'X' && low.pts.length === 29 && low.pts.filter((q) => q >= 54).length === 27, '3×9と、右の2目');
  const { p: u, at } = fig('go.owari-shindaishi 1番目'); settled('go.owari-shindaishi 1番目', u.s, 7, [at([7, 5])]);
  assert.deepEqual([7 - 6.5, 6 - 6.5, 48 - 46.5, 0.5].map(GO.resultText), ['黒の半目勝ち', '白の半目勝ち', '黒の1目半勝ち', '黒の半目勝ち'], 'コミの計算');
  const sum = (id) => { const { s, p, n, at } = fig(id), v = landCount(p.s, n, (s.dead || []).map(at)); return [v.X + (s.caps?.X || 0) + v.lifted.O, v.O + (s.caps?.O || 0) + v.lifted.X]; };
  assert.deepEqual(['go.owari-komi 4番目', 'go.owari-komi 5番目', 'go.owari-komi 6番目', 'go.owari-matome 10番目', 'go.owari-matome 11番目'].map((id) => { const [x, o] = sum(id); return [x - o, GO.resultText(x - o - 6.5)]; }),
    [[6, '白の半目勝ち'], [8, '黒の1目半勝ち'], [9, '黒の2目半勝ち'], [-1, '白の7目半勝ち'], [7, '黒の半目勝ち']], '結果の問題と、その説明');
  // 白の眼が2つ（左上の、2つの空いた点）あるという説明
  const { p: w } = fig('go.owari-shindaishi 4番目'); assert.ok([0, 2].every((q) => w.s[q] === '.') && GO.bensonAlive(w.s, 9, 'O').has(1), '左上の白は、眼が2つ');
}
{
  // 「もうすぐ終わりの碁」：残っている所の大きさ・いちばん大きい所。大きい所から打てば黒の勝ち、むだな手で始めると白の勝ち
  const cfg = setups.owari9, p = GO.parse(cfg.setup.split('/')), n = p.n, base = { n, s: p.s, turn: 'X', ko: -1, caps: { ...cfg.caps }, passes: 0, moves: 0, last: -1 };
  const read = (st) => GO.endgame(st, GO.ownership({ n, s: st.s, ko: st.ko, turn: st.turn, playouts: 500, timeMs: 120000, seed: 3 }), { timeMs: 1e6 }), e = read(base);
  assert.ok(!e.rough && !e.shaky.length && !e.dead.length, '練習の局面：石の生き死に');
  assert.deepEqual([...e.spots].map((q) => q.size), [6, 3, 2], '練習の局面：残っている所の大きさ');
  assert.equal(GO.ptName(n, e.spots[0].X.move), '9の六', 'いちばん大きい所');
  const run = (first) => { let st = first === null ? base : GO.apply(base, first), k = 0; for (; k < 40 && st.passes < 2; k++) st = GO.apply(st, GO.endgameMove(st, read(st))); assert.ok(st.passes === 2, '終わらない'); const own = GO.ownership({ n, s: st.s, playouts: 500, timeMs: 120000, seed: 1 }); return GO.score(st, GO.deadStones(st, own), cfg.komi).diff; };
  assert.deepEqual([run(null), ...[e.spots[1].X.move, e.spots[2].X.move, -1].map((f) => run(f) < 0)], [2.5, true, true, true], '大きい所から打てば勝ち、後まわしにすると負け');
  // コーチの講評：大きい所はほめ、小さい所・自分の地・相手の地は、理由をつけて直す
  const say = (k, st = base, x = e) => { const r = GO.endgameReview(st, k, x); return `${r.level} ${r.lines[0].kind} ${r.lines[0].d.gbest ? 'best' : r.lines[0].d.gdame ? 'dame' : r.lines[0].d.pts ?? ''}`; };
  assert.deepEqual([...e.spots.map((q) => q.X.move), 72].map((k) => say(k)), ['ok good best', 'miss gyose 3', 'miss gyose 4', 'miss gyose 6'], '講評');
  // 相手の手は、いちばん大きい所。黒が後まわしにして、白に入られたあとは、さかい目が広くあくので、ふつうの読みにまかせる
  const reply = (st) => GO.ptName(n, GO.lateMove(st, base.s, read(st)));
  assert.deepEqual([reply(GO.apply(base, -1)), reply(GO.apply(base, e.spots[0].X.move))], ['9の六', '3の九'], '相手の手');
  assert.ok(read(GO.apply(GO.apply(base, e.spots[1].X.move), e.spots[0].O.move)).rough, 'さかい目が広くあいた局面');
  // さわりあっている石の呼吸点は、はなれていても、1つの場所として読む（黒が1の六に打たないと、白1の九で、2つ取られる）
  const hot = read({ n, s: GO.parse('.XOOO..../OOOXOOOO./XXXXXXXOO/......XXX/..XXXX.../.XXOOXXX./OXOO.OOXX/XOO...OOO/.XO......'.split('/')).s, turn: 'X', ko: -1, caps: { X: 0, O: 0 } }).spots[0];
  assert.deepEqual([hot.size, GO.ptName(n, hot.X.move), GO.ptName(n, hot.O.move)], [3, '1の六', '1の九'], 'アタリの石');
  const q = GO.parse(owAt['go.owari-pass 6番目'].s.board), fin = { n: 7, s: q.s, turn: 'X', ko: -1, caps: { X: 0, O: 0 } }, z = read(fin);
  assert.deepEqual([z.spots.length, z.open, z.dame.length, say(z.dame[0], fin, z), say(0, fin, z), say(21, fin, z)], [0, 0, 2, 'ok good dame', 'miss gfill 1', 'miss gyose 1'], '終わった局面の講評');
  assert.deepEqual([0, 21].map((k) => { const [l] = GO.endgameReview(fin, k, z).lines; return `${l.what} ${l.why.slice(0, 5)}`; }), ['自分の地の中に打ちました 空いた点が', '白の地の中に打ちました 助からない'], '終わった局面の、講評の文');
}

// ── 囲碁「19路盤の始め方」 ──
// 布石の答えは、アプリの計算（NS_GO.fuseki）を使わずに求め直す。基本の形は、隅から見た絵を、4つの隅と、たて・横の向きに重ねて数える
let fuProblems = 0, fuWrong = 0, fuMoves = 0;
{
  const N = 19, { fuAnswer } = wazaTool, plain = (t) => String(t || '').replace(/<[^>]+>/g, ''), idx = (x, y) => (y - 1) * N + x - 1, name = (i) => `${(i % N) + 1},${((i / N) | 0) + 1}`, SIDE = '上右下左', CORNER = ['左上', '右上', '左下', '右下'];
  const stonesOf = (rows) => rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === 'X' || c === 'O' ? [{ x: x + 1, y: y + 1, c }] : [])));
  /** 隅 q（0 左上・1 右上・2 左下・3 右下）から数えた [横, 縦] ⇔ 盤の点 */
  const seen = (q, x, y) => [q & 1 ? N + 1 - x : x, q & 2 ? N + 1 - y : y], spot = (q, u, v) => idx(...seen(q, u, v)), near = (x, y) => (x > 10 ? 1 : 0) + (y > 10 ? 2 : 0);
  /** 辺 e にそって何本目か（t）と、その辺から何線か（d）。辺から6線より高い石は数えない */
  const along = (st, e) => st.map((s) => ({ ...s, t: e % 2 ? s.y : s.x, d: [s.y, N + 1 - s.x, N + 1 - s.y, s.x][e] })).filter((s) => s.d <= 6).sort((a, b) => a.t - b.t || a.d - b.d).filter((s, i, l) => !i || l[i - 1].t !== s.t), onSide = (e, t, d) => idx(...[[t, d], [N + 1 - d, t], [t, N + 1 - d], [d, t]][e]);
  const lineAt = (i) => Math.min((i % N) + 1, N - (i % N), ((i / N) | 0) + 1, N - ((i / N) | 0));
  // 隅から見た絵：左上が盤のすみ。S＝もとの石、F＝近づいてきた石、1＝答え
  const PIC = { komoku: ['......', '......', '....11', '..S.11'], hoshi: ['.......', '.......', '.....11', '...S.1.'], uke: ['.......', '.......', '.....FF', '...S.F.', '.......', '..11...', '..1....'], osae: ['....', '....', '..F1', '...S'] };
  /** 絵を、隅 q に重ねる。flip ＝ 横と縦を入れかえる。返り値は { S, F, ans } */
  const lay = (pic, q, flip) => { const out = { S: -1, F: [], ans: [] }; PIC[pic].forEach((row, v) => [...row].forEach((c, u) => { const i = flip ? spot(q, v + 1, u + 1) : spot(q, u + 1, v + 1); if (c === 'S') out.S = i; if (c === 'F') out.F.push(i); if (c === '1') out.ans.push(i); })); return out; };
  /** 隅 q から、横（flip なし）・縦（flip）の辺を先へ見て、はじめてある石 */
  const ahead = (st, q, flip) => st.map((s) => { const [u, v] = seen(q, s.x, s.y); return flip ? { t: v, d: u, c: s.c } : { t: u, d: v, c: s.c }; }).filter((s) => s.d <= 6 && s.t >= 8).sort((a, b) => a.t - b.t)[0] || { t: 20, c: '' };
  /** 横と縦の、どちらの辺が大事か。はっきりしていれば [flip]、同じくらいなら [false, true]。中途半端な問題は、作らない */
  const better = (st, q, me, id) => { const [a, b] = [false, true].map((f) => ahead(st, q, f)), pt = (x) => (x.c === me ? 6 : 0) + x.t, gap = pt(a) - pt(b); assert.ok(!gap || Math.abs(gap) >= 5, `${id}：どちらの辺が広いか、はっきりしない（${pt(a)}と${pt(b)}）`); return gap > 0 ? [false] : gap < 0 ? [true] : [false, true]; };
  const gapsOf = (st) => [0, 1, 2, 3].flatMap((e) => { const l = along(st, e); return l.slice(1).map((b, k) => ({ e, a: l[k], b, size: b.t - l[k].t - 1 })); }).sort((x, y) => y.size - x.size);
  /** 辺の石 s が、左右のとなりの石とどうなっているか */
  const lone = (st, s, e) => { const l = along(st, e), k = l.findIndex((z) => z.x === s.x && z.y === s.y), me = l[k]; if (!me) return null; const tall = me.d === 3 && st.some((z) => idx(z.x, z.y) === onSide(e, me.t, 4) && z.c === s.c), n = [l[k - 1], l[k + 1]].map((z) => (z ? { dist: Math.abs(z.t - me.t), c: z.c } : { dist: 9, c: '' })); return { me, tall, n, step: tall ? 4 : 3 }; };
  /** 1つの形の答え：{ 種類: [[答えの点], …] }。盤の全体を見て、黒の番の仕事を全部さがす（急ぐ順は、レッスンに書いた順番） */
  const jobs = (st) => {
    const out = { uke: [], tobi: [], hiraki: [], sumi: [], fast: [], star: [] }, free = (l) => l.filter((i) => !st.some((z) => idx(z.x, z.y) === i));
    for (let q = 0; q < 4; q++) {
      const inside = st.filter((s) => near(s.x, s.y) === q && seen(q, s.x, s.y).every((k) => k <= 7)), [one] = inside;
      if (!inside.length) { out.sumi.push([[4, 4], [3, 4], [4, 3], [3, 3], [3, 5], [5, 3], [4, 5], [5, 4]].map(([u, v]) => spot(q, u, v))); continue; }
      if (inside.length === 1) {
        const i = idx(one.x, one.y);
        for (const f of [false, true]) if (lay('komoku', q, f).S === i) out.fast.push(lay('komoku', q, f).ans);
        if (one.c === 'O' && lay('hoshi', q, false).S === i) out.star.push({ q, i });
      }
      if (inside.length === 2) for (const f of [false, true]) { const p = lay('uke', q, f), own = inside.find((s) => s.c === 'X'), foe = inside.find((s) => s.c === 'O'); if (own && foe && idx(own.x, own.y) === p.S && p.F.includes(idx(foe.x, foe.y))) out.uke.push(p.ans); }
    }
    for (let e = 0; e < 4; e++) for (const s of along(st, e)) {
      if (s.c !== 'X' || s.d < 3 || s.d > 4 || s.t < 5 || s.t > 15) continue;
      const group = st.filter((z) => z.c === 'X' && Math.abs(z.x - s.x) + Math.abs(z.y - s.y) === 1).length, L = lone(st, s, e); if (group > (L.tall ? 1 : 0)) continue;
      if (L.n.some((z) => z.c === 'X' && z.dist <= 4) || !L.n.some((z) => z.c === 'O' && z.dist <= 4)) continue;
      const open = L.n.findIndex((z) => z.dist >= L.step + 2);
      if (!L.tall && L.n.every((z) => z.c === 'O' && z.dist <= 5)) out.tobi.push([onSide(e, s.t, s.d + 2)]);
      else if (open >= 0) out.hiraki.push((L.tall ? [3] : [3, 4]).map((d) => onSide(e, s.t + (open ? 1 : -1) * L.step, d)));
    }
    return { ...out, free };
  };
  const wide = (st, id) => { const [g, h] = gapsOf(st); assert.ok(g.size >= h.size + 2, `${id}：いちばん広い辺が、はっきりしない（${g.size}本と${h.size}本）`); const m = (g.a.t + g.b.t) / 2, out = []; for (let t = g.a.t + 3; t <= g.b.t - 3; t++) if (Math.abs(t - m) < 3) out.push(onSide(g.e, t, 3), onSide(g.e, t, 4)); return out; };
  /** 問題の答えを、ここの数え方で求める */
  const solve = (s, st, id) => {
    const at = s.at && idx(...s.at), by = s.by && idx(...s.by), q = s.at || s.by ? near(...(s.ask === 'osae' || s.ask === 'hasami' ? s.by : s.at)) : 0, own = (p) => st.find((z) => idx(z.x, z.y) === p)?.c;
    if (s.ask === 'sumi') return jobs(st).sumi.flat();
    if (s.ask === 'ooba') return wide(st, id);
    if (s.ask === 'shimari' || s.ask === 'kakari') {
      assert.equal(own(at), s.ask === 'shimari' ? 'X' : 'O', `${id}：△の石の色`);
      const k = [false, true].map((f) => lay('komoku', q, f)).find((p) => p.S === at); if (k) return k.ans;
      assert.equal(lay('hoshi', q, false).S, at, `${id}：△の石が、星でも小目でもない`); return better(st, q, 'X', id).flatMap((f) => lay('hoshi', q, f).ans);
    }
    if (s.ask === 'uke') { const p = [false, true].map((f) => lay('uke', q, f)).find((z) => z.S === at && z.F.includes(by)); assert.ok(p && own(at) === 'X' && own(by) === 'O', `${id}：星へのカカリではない`); return p.ans; }
    if (s.ask === 'osae') { const f = better(st, q, 'X', id); assert.ok(f.length === 1 && own(spot(q, 4, 4)) === 'X' && own(by) === 'O' && by === spot(q, 3, 3), `${id}：星への三々入りではない`); return lay('osae', q, f[0]).ans; }
    if (s.ask === 'hasami') { const [u, v] = seen(q, ...s.by), flip = v > u, t = Math.max(u, v); assert.ok(own(by) === 'O' && own(spot(q, 4, 4)) === 'X' && ahead(st.filter((z) => idx(z.x, z.y) !== by), q, flip).t - t > 5, `${id}：はさめる広さがない`); return [2, 3, 4].flatMap((k) => [3, 4].map((d) => (flip ? spot(q, d, t + k) : spot(q, t + k, d)))); }
    const J = jobs(st);
    if (s.ask === 'tobi' || s.ask === 'hiraki') { const e = [0, 1, 2, 3].find((k) => lone(st, { x: s.at[0], y: s.at[1], c: 'X' }, k)?.me.d <= 4), L = lone(st, { x: s.at[0], y: s.at[1], c: 'X' }, e), hit = J[s.ask].find((l) => l.some((i) => (s.ask === 'tobi' ? i === onSide(e, L.me.t, L.me.d + 2) : Math.abs((e % 2 ? ((i / N) | 0) : i % N) + 1 - L.me.t) === L.step))); assert.ok(hit, `${id}：${s.ask} の形ではない`); return s.ask === 'hiraki' ? hit.filter((i) => i === onSide(e, L.me.t + L.step, L.me.d) || i === onSide(e, L.me.t - L.step, L.me.d)) : hit; }
    // 盤の全体：急ぐ順に見て、はじめに見つかった仕事。同じ急ぎ方の仕事が2つあれば、問題がよくない
    const list = [J.uke, J.tobi, J.hiraki, J.sumi, J.fast].find((l) => l.length) || J.star.map(({ q: c }) => better(st, c, 'X', id).flatMap((f) => lay('hoshi', c, f).ans));
    assert.equal(list.length, 1, `${id}：いちばん急ぐ仕事が、${list.length}つある`); return list[0];
  };
  /** まちがいのときの文が、盤の上でも本当か */
  const honest = (id, t, i, s, st, a) => {
    const say = (ok, what) => assert.ok(ok, `${id}：${name(i)} の「${t}」── ${what}`), q = near((i % N) + 1, ((i / N) | 0) + 1), touch = [a.at, a.by].some((k) => k >= 0 && Math.abs((k % N) - (i % N)) + Math.abs(((k / N) | 0) - ((i / N) | 0)) === 1);
    say(t && !/undefined|NaN/.test(t), '文がおかしい');
    for (const [, d] of t.matchAll(/(?:^|打った所は|。)([12])線(?:は|で)、低すぎ/g)) say(lineAt(i) === +d, `${lineAt(i)}線の点`);
    if (/低すぎ/.test(t)) say(lineAt(i) <= 2, '低くない'); if (/高すぎます/.test(t)) say(lineAt(i) >= 5, '高くない');
    if (/打った所は中央|中央は、囲うのに|中央より、辺/.test(t)) say(lineAt(i) >= 5, '中央ではない');
    if (/くっつけ|となりにのびる/.test(t)) say(touch, 'くっついていない');
    if (/その隅には、もう石/.test(t)) say(st.some((z) => near(z.x, z.y) === q && seen(q, z.x, z.y).every((k) => k <= 7)), '隅に石がない');
    for (const [, k, e, m] of t.matchAll(/あいだが(\d+)本です。(.)の辺は、(\d+)本/g)) { const g = gapsOf(st), pt = [(i % N) + 1, ((i / N) | 0) + 1]; say(g[0].size === +m && SIDE[g[0].e] === e && g.some((x) => x.size === +k && along([{ x: pt[0], y: pt[1], c: '' }], x.e).some((z) => z.t > x.a.t && z.t < x.b.t)), '本数がちがう'); }
    for (const [, c] of t.matchAll(/(左上|右上|左下|右下)の(?:隅|白|黒)/g)) say(CORNER[near(((a.at >= 0 ? a.at : a.by) % N) + 1, (((a.at >= 0 ? a.at : a.by) / N) | 0) + 1)] === c, '隅の名前がちがう');
    for (const [, e] of t.matchAll(/白は(.)の辺へのびます/g)) say(gapsOf(st).length && along([{ x: (a.by % N) + 1, y: ((a.by / N) | 0) + 1, c: '' }], SIDE.indexOf(e)).length, '辺の名前がちがう');
    const f = a.foe(i); if (!f) return;
    say(a.p.s[f.to] === '.' && f.to !== i && f.say && !/undefined/.test(f.say + (f.soon || '')), '白の手が、打てない');
    if (f.soon) say(a.good.includes(f.to) && !/[0-9一二三四五六七八九十]の[一二三四五六七八九十]/.test(f.soon), '見せる白の手が、答えの点ではない');
    else { const e = [0, 1, 2, 3].find((k) => { const L = lone(st, { x: (a.at % N) + 1, y: ((a.at / N) | 0) + 1, c: 'X' }, k); return L && L.me.d <= 4 && along([{ x: (i % N) + 1, y: ((i / N) | 0) + 1, c: '' }], k).length; }), T = (k) => (e % 2 ? (k / N) | 0 : k % N) + 1; say((T(f.to) - T(a.at)) * (T(f.to) - T(i)) < 0 && lineAt(f.to) === 3, '打ち込みが、あいだに入っていない'); }
  };
  const BAN = /さっき|いま見つけた|今度は|こんどは|前の問題|上の図|undefined/;
  for (const l of fuseki) l.steps.forEach((s, k) => {
    const id = `${l.id} ${k + 1}番目`, rows = s.board || s.go?.board, st = rows?.length === N ? stonesOf(rows) : [], words = [s.prompt, s.hint, s.why, s.body, ...(s.choices || []).flatMap((c) => [c.t, c.why]), ...Object.values(s.whys || {}), ...Object.values(s.wrongs || {}), ...Object.values(s.notes || {}), ...Object.values(s.hints || {})].map(plain).join('／');
    if (s.type !== 'teach' && s.type !== 'play') { fuProblems++; assert.ok(!BAN.test(words), `${id}：1問だけ出すと、意味が通らない文がある`); }
    // 文に出てくる、隅の打ち方・あいている本数・端からの数
    for (const part of words.split(/[。／]/)) { const c = /(黒|白)は、/.exec(part)?.[1]; for (const [, q, , kind] of part.matchAll(/(左上|右上|左下|右下)(が|の白は、|の黒は、|は)(星|小目)/g)) { const n = CORNER.indexOf(q), z = st.filter((o) => near(o.x, o.y) === n && (kind === '星' ? seen(n, o.x, o.y).join() === '4,4' : ['3,4', '4,3'].includes(seen(n, o.x, o.y).join()))); assert.ok(z.length === 1 && (!c || GO.COLOR_JA[z[0].c] === c), `${id}：「${part}」が、盤とちがう`); } }
    for (const [, e, n] of words.matchAll(/([上右下左])の辺(?:は|が|は、いちばん広い所でした（|が、いちばん広い所でした（)、?(\d+)本/g)) assert.equal(gapsOf(st).find((g) => SIDE[g.e] === e).size, +n, `${id}：${e}の辺の本数`);
    for (const [, e, n] of words.matchAll(/([上右下左])は(\d+)本/g)) assert.equal(gapsOf(st).find((g) => SIDE[g.e] === e).size, +n, `${id}：${e}の本数`);
    for (const [, e1, e2, n] of words.matchAll(/([上右下左])と([上右下左])は、(\d+)本ずつ/g)) for (const e of [e1, e2]) assert.equal(gapsOf(st).find((g) => SIDE[g.e] === e).size, +n, `${id}：${e}の本数`);
    for (const [, e, n] of words.matchAll(/△の(?:石|白)は、([上右下左])の端から(\d)つ目/g)) assert.equal([s.at[1], N + 1 - s.at[0], N + 1 - s.at[1], s.at[0]]['上右下左'.indexOf(e)], +n, `${id}：△の石の、${e}の端からの数`);
    if (/2つ立って(?:いま|いる)/.test(plain(s.prompt))) assert.ok(solve(s, st, id) && st.filter((z) => z.c === 'X' && Math.abs(z.x - s.at[0]) + Math.abs(z.y - s.at[1]) === 1).length === 1, `${id}：2つ立っていない`);
    if (s.type === 'quiz') return assert.ok(s.choices[s.answer] && s.choices.every((c, i) => i === s.answer || c.why) && s.why, `${id}：答えの番号か、まちがいの理由がない`);
    if (s.type === 'gline') { let x = { n: N, s: s.board.join(''), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }; s.line.forEach(([a, b], i) => { x = GO.apply(x, idx(a, b)); assert.ok(x, `${id}：${i + 1}手目 ${a},${b} が打てない`); assert.ok(i % 2 || s.hints[i + 1], `${id}：${i + 1}手目のヒント`); }); return; }
    if (s.type !== 'gfu') return;
    // 布石の1手：答えの点が、ここの数え方と同じか。見える範囲にあるか。まちがいの点は、全部、文と白の手を見る
    const a = fuAnswer(s), want = [...new Set(solve(s, st, id))].filter((i) => a.p.s[i] === '.').sort((x, y) => x - y), good = [...a.good].sort((x, y) => x - y), [x0, y0, x1, y1] = s.view || [0, 0, 18, 18], shown = (i) => i % N >= x0 && i % N <= x1 && ((i / N) | 0) >= y0 && ((i / N) | 0) <= y1;
    assert.deepEqual(good.map(name), want.map(name), `${id}：答えの点（${s.ask}）`); assert.ok(good.every(shown) && st.filter((z) => z.c === 'X').length + 1 >= st.filter((z) => z.c === 'O').length && s.hint && s.why, `${id}：答えが見えない・石の数・ヒント`);
    if (!s.view) assert.equal(st.filter((z) => z.c === 'X').length, st.filter((z) => z.c === 'O').length, `${id}：黒の番なのに、石の数が合わない`);
    for (let i = 0; i < N * N; i++) {
      if (a.p.s[i] !== '.' || !shown(i) || good.includes(i)) continue;
      if (a.near[i]) { assert.ok(lineAt(i) >= 3 && !/undefined/.test(a.near[i]), `${id}：おしい手 ${name(i)}`); continue; }
      fuWrong++; honest(id, a.say(i), i, s, st, a);
    }
    // 対局のコーチも、同じことを言うか：盤の全体で考える問題では、答えの手をほめて、中央の手には、答えの点をすすめる
    if (s.ask === 'best') { const none = { level: 'ok', lines: [] }, [g] = GO.fusekiReview(a.st, good[0], none).lines, bad = GO.fusekiReview(a.st, idx(10, 9), none); assert.ok(g.kind === 'good' && bad.level === 'miss' && bad.lines[0].kind === 'gfuseki' && good.includes(bad.lines[0].better.to) && ids.has(bad.lines[0].link.slice(5)), `${id}：コーチのひとこと`); }
  });
  assert.deepEqual([fuseki.length, fuProblems, fuseki.at(-1).steps.at(-1).variant], [14, 69, 'fuseki19'], '19路盤の始め方：レッスンと問題の数');

  for (const kind of ['sumi', 'osae', 'uke', 'hasami', 'shimari', 'kakari', 'hiraki', 'tobi', 'ooba']) assert.ok(new RegExp(`${kind}: 'go\\.fu-[a-z]+'`).test(get('core.js')) && ids.has(new RegExp(`${kind}: '(go\\.fu-[a-z]+)'`).exec(get('core.js'))[1]), `コーチがすすめるレッスン（${kind}）`);
  const step = (id, k) => fuseki.find((l) => l.id === id).steps[k - 1];
  { // 9目を囲む石の数：隅6・辺9・中央12
    const s = step('go.fu-nani', 3), st = stonesOf(s.go.board), marks = Object.keys(s.go.marks).map((k) => k.split(',').map(Number)), box = [[1, 1], [12, 1], [9, 10]].map(([x, y]) => marks.filter(([a, b]) => a >= x && a < x + 3 && b >= y && b < y + 3));
    const wall = box.map((l) => st.filter((z) => l.some(([x, y]) => Math.abs(z.x - x) + Math.abs(z.y - y) === 1)).length);
    assert.deepEqual([box.map((l) => l.length), wall, marks.length, st.length], [[9, 9, 9], [6, 9, 12], 27, 27], '9目を囲む石の数');
    assert.ok(box.every((l) => l.every(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const X = x + a, Y = y + b; return X < 1 || Y < 1 || l.some(([p, r]) => p === X && r === Y) || st.some((z) => z.x === X && z.y === Y); }))), '囲いに、すきまがある');
  }
  { // 石の動きの名前：一間トビ・コスミの点。ケイマの切り方と、つながりは、9路盤で最後まで読む
    const dist = (s, dx, dy) => { const [x, y] = Object.keys(s.marks)[0].split(',').map(Number), want = []; for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) { const d = [Math.abs(a - x), Math.abs(b - y)].sort().join(); if (d === [dx, dy].sort().join()) want.push(`${a},${b}`); } assert.deepEqual([...s.answer].map(String).sort(), want.sort(), `「${plain(s.prompt)}」の答え`); };
    dist(step('go.fu-ugoki', 2), 0, 2); dist(step('go.fu-ugoki', 3), 1, 1);
    /** c の2つの石が、c の番から m 手以内につながれるか（相手もじゃまをする。2つの石のまわりだけ） */
    const joins = (s, c, a, b, m, ko = -1) => { const box2 = []; for (let i = 0; i < 81; i++) if (s[i] === '.' && Math.min(...[a, b].map((k) => Math.max(Math.abs((k % 9) - (i % 9)), Math.abs(((k / 9) | 0) - ((i / 9) | 0))))) <= 2) box2.push(i); return box2.some((i) => { const r = GO.play(s, 9, i, c, ko); if (r.illegal) return false; if (GO.group(r.s, 9, a).stones.includes(b)) return true; return m > 1 && box2.every((j) => { const z = GO.play(r.s, 9, j, GO.other(c), r.ko); return z.illegal || (z.s[a] === c && z.s[b] === c && joins(z.s, c, a, b, m - 1, z.ko)); }); }); };
    const p9 = (x, y) => (y - 1) * 9 + x - 1, cut = step('go.fu-ugoki', 5), board = cut.board.join(''), ws = [...board].flatMap((c, i) => (c === 'O' ? [i] : []));
    assert.deepEqual([Math.abs((ws[0] % 9) - (ws[1] % 9)), Math.abs(((ws[0] / 9) | 0) - ((ws[1] / 9) | 0))].sort(), [1, 2], 'ケイマの形'); assert.ok(joins(board, 'O', ws[0], ws[1], 2), '白が先なら、つながれる');
    for (const [x, y] of cut.answers) { const r = GO.play(board, 9, p9(x, y), 'X', -1); assert.ok(!joins(r.s, 'O', ws[0], ws[1], 2, r.ko) && !GO.canCapture(r.s, 9, p9(x, y), r.ko), `ケイマを ${x},${y} で切れない`); }
    const kos = step('go.fu-ugoki', 4), kb = kos.board.join(''), [ka, kc] = kos.connect.map(([x, y]) => p9(x, y)), ways = [...kb].flatMap((c, i) => { if (c !== '.') return []; const r = GO.play(kb, 9, i, 'X', -1); return !r.illegal && GO.group(r.s, 9, ka).stones.includes(kc) ? [i] : []; });
    assert.equal(ways.length, 1, 'コスミをつなぐ点');
  }
  // 三々の手順のあとの形が、次の問題の図と同じか。黒の壁が、白にさえぎられずに、外へ向いているか（どの黒石も、呼吸点が2つ以上のかたまり）
  { const s = step('go.fu-sansan', 5); let x = { n: N, s: s.board.join(''), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }; for (const [a, b] of s.line) x = GO.apply(x, idx(a, b)); assert.equal(stonesOf(step('go.fu-sansan', 6).go.board).map((z) => `${z.x},${z.y}${z.c}`).sort().join(' '), [...x.s].flatMap((c, i) => (c === '.' ? [] : [`${name(i)}${c}`])).sort().join(' '), '三々の、次の問題の図'); assert.ok(GO.groups(x.s, N, 'X').every((g) => g.libs.length >= 2) && !GO.canCapture(x.s, N, idx(3, 17), x.ko), '三々のあとの、黒と白の石'); }

  // 対局の相手とコーチ：19路・13路のはじめは、隅から打つか。低い所へ打たないか。9路では、いままでどおりか
  assert.equal(GO.fuseki({ n: 9, s: '.'.repeat(81), turn: 'X', ko: -1, last: -1 }).length, 0, '9路では使わない');
  { // 隅の近くの石から2間にひらくとき、2線（低すぎる所）まで行かない
    const near = [...'.'.repeat(169)]; for (const [i, c] of [[42, 'O'], [47, 'O'], [44, 'X'], [120, 'X'], [127, 'X']]) near[i] = c;
    const list = GO.fuseki({ n: 13, s: near.join(''), turn: 'O', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 5, last: 44 }); assert.ok(list.length > 5 && list.every((z) => { const c = GO.cornerOf(13, z.i); return Math.min(c.u, c.v) >= 3; }), '13路のヒラキが、2線になる');
  }
  for (const n of [19, 13]) for (let g = 0; g < 25; g++) {
    let x = { n, s: '.'.repeat(n * n), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }; const used = new Set();
    for (let k = 0; k < (n === 19 ? 16 : 8); k++) { const list = GO.fuseki(x); if (!list.length) break; for (const z of list) { const e = GO.cornerOf(n, z.i); assert.ok(Math.min(e.u, e.v) >= 3, `${n}路の${k + 1}手目の候補に、低すぎる点（${z.kind} ${z.i}）`); } const m = GO.pick({ st: x, level: ['easy', 'normal', 'hard'][g % 3] }).move, c = GO.cornerOf(n, m), d = Math.min(c.u, c.v); fuMoves++; assert.ok(d >= 3 && d <= 6 && list.some((z) => z.i === m), `${n}路の${k + 1}手目が ${m}（${d}線）`); if (k < 4) { assert.ok(Math.max(c.u, c.v) <= 5 && !used.has(c.q), `${n}路の${k + 1}手目が、空いている隅ではない`); used.add(c.q); } x = GO.apply(x, m); }
  }
  // はじめの20手の点検
  const run20 = (black, white) => { let x = { n: N, s: '.'.repeat(N * N), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }; const moves = []; for (let k = 0; k < 20; k++) { const i = (k % 2 ? white : black)(x, k >> 1); moves.push({ color: x.turn, i }); x = GO.apply(x, i); } return fusekiScore(moves, N); }, play20 = (black, white) => run20(black, white).map((z) => (z.ok ? 1 : 0)).join('');
  const book = (x) => GO.fuseki(x)[0]?.i ?? [...x.s].findIndex((c, i) => c === '.' && lineAt(i) === 4), some = (list) => (x, k) => list.map(([a, b]) => idx(a, b)).find((i, j) => j >= k && x.s[i] === '.');
  const low = some([8, 10, 12].flatMap((t) => [[t, 2], [2, t], [18, t], [t, 18]])), mid = some([7, 9, 11, 13].flatMap((a) => [7, 9, 11].map((b) => [a, b])));
  assert.equal(play20(book, book), '11111', '点検：お手本どおりに打ったとき');
  for (const [f, word] of [[low, '低すぎる手（1線・2線）が10回'], [mid, '中央の手が、少し早いです']]) { const z = run20(f, book); assert.ok([0, 1, 3, 4].every((k) => !z[k].ok) && z[4].text.startsWith(word), `点検：${word}（${z.map((q) => q.text).join('／')}）`); }
  { const plan = [[16, 4], [4, 16], [16, 10], [4, 10], [10, 4], [10, 16], [12, 10], [8, 10], [10, 12], [10, 8]].map(([a, b]) => idx(a, b)), foe = [[4, 4], [16, 16], [17, 6], [6, 17], [14, 3], [3, 14], [6, 3], [17, 14], [14, 17], [3, 6]].map(([a, b]) => idx(a, b)); assert.equal(play20((x, k) => plan[k], (x, k) => foe[k])[2], '0', '点検：カカられた隅を、そのままにしたとき'); }
}

// ── 囲碁「コウ争い」 ──
// アプリの読み（NS_KOU）とは別に、ここでもう1つ書いた読みで、コウ争いを最後まで読む。
//   ちがう所：石が取られないかは「相手だけが続けて打っても取れないか」で調べる。値は、地を数えず、取った石の数だけで比べる。手をしぼらない
let kouProblems = 0, kouWrong = 0, kouTurns = 0;
{
  const { kouSetup, kouWhy, kouResult, kouTalk, kouHint, kouErrors } = wazaTool, plain = (t) => String(t || '').replace(/<[^>]+>/g, ''), un = (m, n) => (m.charCodeAt(1) - 97) * n + m.charCodeAt(0) - 97, pt = ([x, y], n) => (y - 1) * n + x - 1, PLACE = '左上 右上 左下 右下 左 右 上 下'.split(' ');
  class Kou2 {
    constructor(rows, walls = false, bare = false) {   // walls：小文字の x・o を、取られない石とみなす（本物の盤のとき）、bare：石を置く計算だけに使う
      this.n = rows.length; this.b0 = walls ? rows.join('') : rows.join('').replace(/[a-z]/g, '.'); const n = this.n; this.N = [...Array(n * n).keys()].map((i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter((j) => j >= 0 && j < n * n));
      this.part = []; this.of = Array(n * n).fill(-1); this.memo = new Map(); this.deadMemo = new Map(); this.locals = new Map();
      for (let i = 0; i < n * n; i++) if ('.XO'.includes(this.b0[i]) && this.of[i] < 0) { const q = [i]; this.of[i] = this.part.length; for (const k of q) for (const j of this.N[k]) if ('.XO'.includes(this.b0[j]) && this.of[j] < 0) { this.of[j] = this.part.length; q.push(j); } this.part.push(q.sort((a, b) => a - b)); }
      // はじめに、相手だけが続けて打てば取れてしまう石（あぶない石）。コウで1個ずつ取りあう石はのぞく
      this.risk = bare ? [] : this.part.map((q) => q.filter((i) => 'XO'.includes(this.b0[i]) && this.loose(this.b0, i) && !['X', 'O'].some((c) => q.some((j) => this.b0[j] === '.' && this.put(this.b0, j, c, -1)?.ko === i))));
    }
    chain(b, i) { const s = [i], seen = new Set(s), lib = new Set(); let free = false; for (const k of s) for (const j of this.N[k]) { if (b[j] === ',' || b[j] === b[i].toLowerCase()) free = true; else if (b[j] === '.') lib.add(j); else if (b[j] === b[i] && !seen.has(j)) { seen.add(j); s.push(j); } } return { s, lib, free }; }
    put(b, i, c, ko) {
      if (b[i] !== '.' || i === ko) return null; const a = [...b]; a[i] = c; let took = [];
      for (const j of this.N[i]) if (a[j] !== c && 'XO'.includes(a[j])) { const g = this.chain(a, j); if (!g.lib.size && !g.free) { for (const k of g.s) a[k] = '.'; took.push(...g.s); } }
      const me = this.chain(a, i); if (!me.lib.size && !me.free) return null; return { b: a.join(''), took, ko: took.length === 1 && me.s.length === 1 && me.lib.size === 1 && !me.free ? took[0] : -1 };
    }
    /** 相手だけが続けて打てば、取れてしまう c の石の点（場所 k だけ） */
    looseIn(b, k, c) {
      const key = `${k}${c}${this.part[k].map((i) => b[i]).join('')}`, old = this.deadMemo.get(key); if (old) return old;
      const foe = c === 'X' ? 'O' : 'X', out = new Set(), seen = new Set([b]), q = [b], own = this.part[k].filter((i) => b[i] === c && !this.chain(b, i).free);
      if (own.length) for (const x of q) for (const j of this.part[k]) { if (x[j] !== '.' || !this.N[j].some((m) => own.includes(m) || x[m] !== '.')) continue; const r = this.put(x, j, foe, -1); if (!r || seen.has(r.b)) continue; for (const i of own) if (r.b[i] !== c) out.add(i); seen.add(r.b); if (out.size < own.length) q.push(r.b); }
      this.deadMemo.set(key, out); return out;
    }
    loose(b, i) { return this.looseIn(b, this.of[i], b[i]).has(i); }
    /** 場所 k の1つの形 t：もう終わったか（あぶない石が、取られたか、取られない石になった）・取った石の差・打てる手 */
    local(k, t) {
      const key = `${k}:${t}`, old = this.locals.get(key); if (old) return old; const q = this.part[k], a = [...this.b0].map((c) => ('.XO'.includes(c) ? '.' : c)); q.forEach((i, j) => { a[i] = t[j]; }); const b = a.join('');
      let score = 0; for (const i of q) if (this.b0[i] === 'O' && b[i] !== 'O') score++; else if (this.b0[i] === 'X' && b[i] !== 'X') score--;
      const e = { k, t, id: this.locals.size, score, over: this.risk[k].every((i) => b[i] !== this.b0[i] || !this.loose(b, i)), mv: {} }; this.locals.set(key, e);
      // 自分の石だけに囲まれた点は、アタリの石をつなぐとき（コウの所など）だけ打つ
      e.moves = (c) => (e.mv[c] ||= q.flatMap((i) => { const r = b[i] === '.' && !this.N[i].every((j) => b[j] === c && (this.chain(b, j).free || this.chain(b, j).lib.size > 1)) && this.put(b, i, c, -1); return r ? [{ i, ko: r.ko, took: r.took.length, to: this.local(k, q.map((j) => r.b[j]).join('')) }] : []; })); return e;
    }
    split(b) { return this.part.map((q, k) => this.local(k, q.map((i) => b[i]).join(''))); }
    read(L, c, ko, pass, a, z, path) {
      const base = L.reduce((v, e) => v + e.score, 0), live = L.filter((e) => !e.over); if (pass > 1 || !live.length) return base;
      const here = live.map((e) => e.id).join(), key = `${here}|${c}${ko}|${pass}`, old = this.memo.get(key); if (old) { if (old[0] + base >= z) return old[0] + base; if (old[1] + base <= a) return old[1] + base; if (old[0] === old[1]) return old[0] + base; }
      const me = c === 'X' ? 1 : -1, foe = c === 'X' ? 'O' : 'X', A = a, Z = z; let best = -99 * me; path.push(here);
      const list = live.flatMap((e) => e.moves(c).filter((m) => m.i !== ko).map((m) => ({ e, m }))).sort((p, q) => q.m.took - p.m.took);
      for (const x of [...list, null]) { let v; if (x) { const L2 = L.map((e) => (e === x.e ? x.m.to : e)); if (L2.some((e) => !e.over) && path.includes(L2.filter((e) => !e.over).map((e) => e.id).join())) continue; v = this.read(L2, foe, x.m.ko, 0, a, z, path); } else v = this.read(L, foe, -1, pass + 1, a, z, path); if (v * me > best * me) best = v; if (me > 0) a = Math.max(a, best); else z = Math.min(z, best); if (a >= z) break; }
      path.pop(); const e = old || [-999, 999]; if (best <= A) e[1] = Math.min(e[1], best - base); else if (best >= Z) e[0] = Math.max(e[0], best - base); else e[0] = e[1] = best - base; this.memo.set(key, e); return best;
    }
    /** 1手ずつの値（取った石の数の差） */
    each(b, c, ko) { const foe = c === 'X' ? 'O' : 'X', L = this.split(b), here = L.filter((e) => !e.over).map((e) => e.id).join(), out = new Map(); for (const e of L) for (const m of e.moves(c)) if (m.i !== ko) out.set(m.i, this.read(L.map((x) => (x === e ? m.to : x)), foe, m.ko, 0, -99, 99, [here])); out.set(-1, this.read(L, foe, -1, 1, -99, 99, [here])); return out; }
  }
  /** 「,」を、もとの盤と同じ所に入れる */
  const veil = (z, s) => [...s].map((c, i) => ('.XO'.includes(z.b0[i]) ? c : z.b0[i])).join('');
  const where = (R, i) => { const q = R.islands[R.isleOf(i)], n = R.n, x = q.reduce((v, j) => v + (j % n), 0) / q.length / (n - 1), y = q.reduce((v, j) => v + ((j / n) | 0), 0) / q.length / (n - 1); return `${x < 0.4 ? '左' : x > 0.6 ? '右' : ''}${y < 0.4 ? '上' : y > 0.6 ? '下' : ''}`; };
  /** はじめの局面 st から、正しい手で最後まで打つ。どの番でも、正解・まちがいの手・白の返事を、上の読みとくらべる */
  const walk = (id, z, R, st, k, s = {}) => {
    const n = z.n;
    for (let ply = 0; ply < 14; ply++) {
      const b = veil(z, st.s), r = R.right(st, k), v0 = z.each(b, 'X', st.ko), v = { get: (i) => v0.get(i) ?? v0.get(-1) }, best = Math.max(...v0.values()); kouTurns++;   // 自分の眼をうめる手は、パスと同じ
      assert.ok(r.right.length && r.right.every((i) => v0.get(i) === best), `${id} ${ply + 1}手目：正解 ${r.right.map((i) => GO.ptName(n, i))} が、いちばん良くない（${r.right.map((i) => v.get(i))}・${best}）`);
      for (const x of r.list) {
        if (x.i < 0 || r.right.includes(x.i) || r.near.includes(x.i)) continue; kouWrong++;
        assert.ok(v.get(x.i) < best, `${id} ${ply + 1}手目：まちがいの ${GO.ptName(n, x.i)} が、正解と同じ（${v.get(x.i)}）`);
        const t = s.misses?.[`${(x.i % n) + 1},${((x.i / n) | 0) + 1}`] || kouWhy(R, st, k, x.i, s.other); assert.ok(t && !/undefined|null|NaN|もっと良い手/.test(t), `${id}：${GO.ptName(n, x.i)} の理由（${t}）`);
        for (const [, c, m] of t.matchAll(/(黒石|白石)(\d+)個/g)) assert.ok(z.part.some((_, j) => z.risk[j].filter((i) => z.b0[i] === (c === '黒石' ? 'X' : 'O')).length === +m), `${id}：${t}`);
      }
      assert.ok(kouHint(R, st, k) && !/undefined/.test(kouHint(R, st, k)), `${id}：ヒント`);
      const i = r.right[0], nx = R.step(st, i), r2 = z.put(b, i, 'X', st.ko); assert.equal(veil(z, nx.s), r2.b, `${id}：盤の進み方`); assert.equal(nx.ko, r2.ko, `${id}：コウの点`); st = nx;
      if (R.settled(st, k) || s.one) break;
      const f = R.reply(st, k), t = kouTalk(R, st, f, k, true), v2 = z.each(veil(z, st.s), 'O', st.ko); assert.ok(v2.get(f) <= Math.min(...v2.values()) + 1 && t && !/undefined/.test(t), `${id}：白の返事 ${f}（${v2.get(f)}）${t}`); for (const [, m] of t.matchAll(/黒石(\d+)個/g)) assert.ok(z.part.some((_, j) => z.risk[j].filter((i) => z.b0[i] === 'X').length === +m), `${id}：白の手の説明「${t}」`); { const spot = /^白が、(左上|右上|左下|右下|上|下|左|右|まん中)に打ちました/.exec(kouTalk(R, st, f, k, false)); if (spot) assert.equal(spot[1], where(R, f) || 'まん中', `${id}：白の手の場所`); } const big = R.threats(st, 'O', k), mine = f >= 0 && R.isleOf(f) !== k && !R.pending(R.split(st.s)[R.isleOf(f)], 'X') && R.pending(R.split(R.step(st, f).s)[R.isleOf(f)], 'O');
      if (mine) assert.ok(mine.gain >= big[0].gain, `${id}：白は、大きいコウ材から使う（${mine.gain}・${big[0].gain}）`);
      st = R.step(st, f);
      if (R.settled(st, k)) break; assert.ok(ply < 13, `${id}：終わらない`);
    }
    return st;
  };
  for (const l of kou) l.steps.forEach((s, q) => {
    const id = `${l.id} ${q + 1}番目`, rows = s.board || s.go?.board; if (s.type !== 'teach' && s.type !== 'play') { kouProblems++; assert.ok(!/さっき|いま見つけた|前の問題|上の図|undefined/.test(plain([s.prompt, s.hint, s.why].join('')) ), `${id}：1問だけ出すと、意味が通らない`); assert.ok(s.type === 'quiz' ? s.choices.every((c, i) => i === s.answer || c.why) : s.hint, `${id}：ヒントか、まちがいの理由がない`); }
    if (rows) { const z = new Kou2(rows); for (let i = 0; i < z.n ** 2; i++) if ('XO'.includes(z.b0[i])) { const g = z.chain(z.b0, i); assert.ok(g.free || g.lib.size, `${id}：呼吸点のない石がある`); } }
    if (s.type !== 'gkou') return;
    const { R, st: st0, k } = kouSetup(s), z = new Kou2(s.board);
    assert.ok(s.at || k >= 0 || s.one, `${id}：コウがない`);
    assert.equal([...kouErrors(s)].join('、'), '', `${id}：アプリの自己診断`);
    // 「白が、コウを取りました（○）」の問題だけ、すぐには取り返せない点がある。その点は、○の石が取った所
    assert.equal(!!s.ko, /白が、?(先に、?)?[^。]*コウを取りました（○）/.test(plain(s.prompt)), `${id}：取り返せない点と、問題文がちがう`);
    if (s.ko) { const g = z.put(z.b0, pt(s.ko, z.n), 'X', -1), last = pt(s.last, z.n); assert.deepEqual([g.took, g.ko], [[last], last], `${id}：白がコウを取ったところ`); }
    const st = walk(id, z, R, st0, k, s);
    if (!s.one) { const e = kouResult(R, st, k); assert.ok([...R.split(st.s)].every((x, j) => j === k || (!R.pending(x, 'X') && !R.pending(x, 'O'))), `${id}：受けていないコウ材が、残ったまま終わる`); assert.ok(e.win && R.settled(st, k) && /白石\d+個を取りました|黒石\d+個が、助かりました/.test(e.say), `${id}：コウに勝てていない（${e.say}）`); }
    // 文の中の「右上のコウ」「左下の白石6個」が、盤と合っているか
    const words = plain([s.prompt, s.hint, s.why, ...Object.values(s.misses || {})].join('。')), at = (w) => R.islands.map((l2) => where(R, l2[0])).flatMap((x, j) => (x === w || (w.length === 1 && x.includes(w)) ? [j] : []));
    for (const [, w] of words.matchAll(/(左上|右上|左下|右下|(?<![左右])[上下左右])のコウ(?!材)/g)) assert.ok(k < 0 ? at(w).length : at(w).includes(k), `${id}：「${w}のコウ」`);
    for (const [, w, , c, m] of words.matchAll(/(左上|右上|左下|右下|(?<![左右])[上下左右])(の|は、|で|には、|でねらえる|でねらわれている)?(黒石|白石)(?:は、|を|も)?(\d+)個/g)) assert.ok(at(w).some((j) => [z.risk[j].filter((i) => z.b0[i] === (c === '黒石' ? 'X' : 'O')).length, 1].includes(+m)), `${id}：「${w}の${c}${m}個」（${at(w).map((j) => z.risk[j].length)}）`);
    for (const [, c, m] of words.matchAll(/コウ(?:は|に勝てば|に勝つと|に勝って|に負けると|で取れる).{0,8}?(黒石|白石).{0,4}?(\d+)個/g)) assert.equal(z.risk[k]?.filter((i) => z.b0[i] === (c === '黒石' ? 'X' : 'O')).length, +m, `${id}：コウの大きさ「${c}${m}個」`);
  });
  assert.deepEqual([kou.length, kouProblems], [13, 60], 'コウ争い：レッスンと問題の数');
  // 図と、選ぶ問題：印の点・石の数・勝ち負けを、上の読みで確かめる
  {
    const step = (id, q) => kou.find((l) => l.id === `go.kou-${id}`).steps[q - 1], mark = (r, m) => r.join('').indexOf(m), fill = (r) => new Kou2(r);
    /** c が点 i に打ったあと、もう1手続けて打つと取れる石の数（その場所だけ）。相手が受ける点 guard */
    const threat = (z, i, c, b = z.b0) => { const foe = c === 'X' ? 'O' : 'X', r = z.put(b, i, c, -1), k = z.of[i]; if (!r) return null; let n = 0, guard = []; for (const j of z.part[k]) { const a = z.put(r.b, j, c, -1); if (a) n = Math.max(n, z.risk[k].filter((q) => z.b0[q] === foe && a.b[q] !== foe).length); const g = z.put(r.b, j, foe, -1); if (g && z.over(g.b, k)) guard.push(j); } return { n, guard }; };
    Kou2.prototype.over = function (b, k) { return this.risk[k].every((i) => b[i] !== this.b0[i] || !this.loose(b, i)); };
    /** コウのある場所：c が取る点・うしろにいる石の数 */
    const ko = (z, c) => { for (let k = 0; k < z.part.length; k++) for (const i of z.part[k]) { const r = z.b0[i] === '.' && z.put(z.b0, i, c, -1); if (r && r.ko >= 0) { let n = 0; for (const j of z.part[k]) { const a = z.put(r.b, j, c, -1); if (a) n = Math.max(n, z.risk[k].filter((q) => z.b0[q] !== c && a.b[q] !== z.b0[q]).length); } return { i, k, n, last: r.ko }; } } return null; };
    const same = (a, b, what) => assert.deepEqual(a, b, `コウ争い：${what}`);
    { const z = fill(step('rule', 2).board), r = ['a', 'b', 'c'].map((m) => z.put(z.b0, mark(step('rule', 2).board, m), 'X', -1)); same(r.map((x) => [x.took.length, x.ko >= 0]), [[1, true], [1, false], [2, false]], 'コウになるのはどれ'); same([...step('rule', 2).answers], ['a'], 'コウになるのはどれ、の答え'); same(fill(step('rule', 1).go.board).put(fill(step('rule', 1).go.board).b0, mark(step('rule', 1).go.board, 'a'), 'X', -1).ko >= 0, true, 'はじめの図'); }
    { const s = step('rule', 3), z = fill(s.board), i = pt(s.answer[0], 9), r = z.put(z.b0, i, 'X', -1); same([r.took, r.ko >= 0], [[pt(Object.keys(s.marks)[0].split(',').map(Number), 9)], true], 'いま打てない点'); }
    { const s = step('rule', 6), z = fill(s.go.board), hit = [...z.b0].flatMap((c, i) => { const r = c === '.' && z.put(z.b0, i, 'O', -1); return r && r.took.length === 1 ? [r] : []; }); same([hit.length, s.answer], [1, 0], '2個取ったあと'); const two = pt([3, 5], 9), was = [...z.b0]; was[two + 1] = 'O'; was[two] = 'O'; was[hit[0].took[0]] = '.'; assert.notEqual(hit[0].b, was.join(''), '前と同じ形になっている'); }
    for (const [id, q, m, n, c = 'X'] of [['zai', 1, 'a', 6], ['sagasu', 1, 'a', 6], ['okisa', 6, 'a', 6], ['kazu', 1, 'a', 6], ['kazu', 1, 'b', 6], ['kazu', 1, 'c', 1], ['kazu', 4, 'a', 6], ['kazu', 4, 'b', 6, 'O'], ['kazu', 4, 'c', 6, 'O'], ['kazu', 5, 'a', 6], ['kazu', 5, 'b', 6], ['kazu', 5, 'c', 6, 'O'], ['saki', 1, 'a', 6], ['saki', 1, 'b', 6, 'O'], ['saki', 2, 'a', 6], ['saki', 2, 'b', 6, 'O'], ['saki', 4, 'a', 6], ['saki', 4, 'b', 6, 'O'], ['muda', 1, 'a', 6], ['muda', 3, 'a', 6], ['matome', 6, 'a', 6], ['matome', 6, 'b', 6, 'O'], ['matome', 6, 'c', 6, 'O']]) { const r = step(id, q).go.board; same(threat(fill(r), mark(r, m), c)?.n, n, `${id} ${q}番目の図の ${m}`); }
    for (const [id, q] of [['zai', 1], ['sagasu', 1]]) { const r = step(id, q).go.board, z = fill(r), a = mark(r, 'a'), t = threat(z, a, 'X'), six = z.risk[z.of[a]].find((i) => z.b0[i] === 'O' && z.chain(z.b0, i).s.length === 6); assert.ok(t.guard.includes(mark(r, 'b')) && six !== undefined, `${id}：B で受けられる`); if (id === 'sagasu') same([...z.chain(z.b0, six).lib].sort(), [a, mark(r, 'b')].sort(), '白6個の呼吸点は2つ'); }
    for (const [id, q, m, n] of [['okisa', 1, 'a', 5], ['okisa', 4, 'a', 3], ['okisa', 4, 'b', 5], ['hana', 1, 'a', 5], ['hana', 2, '', 5]]) { const r = step(id, q).go.board, z = fill(r), i = m && mark(r, m), k = m ? z.of[i] : 0, a = m ? z.put(z.b0, i, 'X', -1) : null; const f = m ? a : (() => { const o = ko(z, 'X'); return z.put(z.b0, o.i, 'X', -1); })(), kk = m ? k : ko(z, 'X').k; assert.ok(f.ko >= 0, `${id} ${q}：コウを取る点`); same(Math.max(...z.part[kk].map((j) => { const x = z.put(f.b, j, 'X', -1); return x ? z.risk[kk].filter((p2) => z.b0[p2] === 'O' && x.b[p2] !== 'O').length : 0; })), n, `${id} ${q}：コウの大きさ`); }
    { const r = step('hana', 1).go.board, z = fill(r), i = mark(r, 'b'), a = z.put(z.b0, i, 'X', -1); assert.ok(a.took.length === 1 && a.ko >= 0 && !z.risk[z.of[i]].length, '半コウの図'); }
    for (const [q, n] of [[2, 4], [3, 5]]) { const s = step('okisa', q), z = fill(s.board), g = z.chain(z.b0, pt(s.answer[0], z.n)); assert.ok(g.s.length === n && g.lib.size === 1 && !g.free && s.answer.length === 1 && /(\d)個/.exec(plain(s.why))[1] === String(n), `コウの大きさ ${q}：取れるかたまり`); const last = pt(Object.keys(s.marks)[0].split(',').map(Number), z.n); assert.ok([...z.chain(z.b0, last).lib].some((j) => z.put(z.b0, j, z.b0[last] === 'X' ? 'O' : 'X', -1)?.ko >= 0), `コウの大きさ ${q}：○はコウの石`); }
    { const s = step('ukeru', 1), z = fill(s.go.board), last = pt(Object.keys(s.go.marks)[0].split(',').map(Number), z.n), k = z.of[last]; same([z.b0[last], z.risk[k].filter((i) => z.b0[i] === 'X').length, ko(z, 'O') ? 0 : 0], ['O', 6, 0], '受けるか終わらせるかの図'); }
    // 選ぶ問題の答え（上の計算と、説明の文を読んで、手で書き出したもの。答えの番号だけが入れかわっても気づくように）
    assert.deepEqual([...kou].flatMap((l) => [...l.steps].flatMap((s, i) => (s.type === 'quiz' ? [`${l.id.slice(7)} ${i + 1} ${plain(s.choices[s.answer].t)}`] : []))), ['rule 6 取り返せる', 'zai 5 つぎに、相手の石をたくさん取れる手', 'okisa 4 B', 'okisa 5 約8目', 'okisa 6 Aを受ける', 'kazu 4 白', 'kazu 5 黒', 'saki 2 黒', 'saki 4 白',
      'muda 3 コウ争いのときに、コウ材として打つ', 'sakeru 6 おたがいのコウ材を、数える', 'hana 2 黒', 'hana 4 1目', 'hana 5 黒石6個を、助ける', 'matome 6 白'], 'コウ争い：選ぶ問題の答え');
    // コウ材をタップする問題：コウより大きいコウ材の点の全部。小さいコウ材には、理由がついている
    for (const [q, c] of [[2, 'X'], [3, 'O']]) { const s = step('kazu', q), z = fill(s.board), k0 = ['X', 'O'].map((x) => ko(z, x)).find(Boolean).k, n = z.risk[k0].length, big = [], small = []; for (let i = 0; i < z.b0.length; i++) if (z.b0[i] === '.' && z.of[i] !== k0) { const t = threat(z, i, c); if (t?.n && t.guard.length) (t.n > n ? big : small).push(i); } same([...s.answer].map((a) => pt(a, z.n)).sort(), big.sort(), `コウ材を数える ${q}`); same(Object.keys(s.whys).map((a) => pt(a.split(',').map(Number), z.n)).sort(), small.sort(), `小さいコウ材 ${q}`); same(+/(\d)個の取りあい/.exec(plain(s.prompt))[1], n, `コウの大きさ ${q}`); }
    // どちらが勝つか：黒の番から最後まで読んだ値が、「黒がコウに勝っただけ」の値と同じなら黒、「白が勝っただけ」なら白
    for (const [id, q] of [['kazu', 4], ['kazu', 5], ['saki', 2], ['saki', 4], ['matome', 6]]) {
      const s = step(id, q), r = s.go.board, z = fill(r), last = Object.keys(s.go.marks)[0], att = ko(z, 'X'), ban = last ? [...z.chain(z.b0, pt(last.split(',').map(Number), z.n)).lib].find((j) => z.put(z.b0, j, 'X', -1)?.ko >= 0) : -1, v = z.each(z.b0, 'X', ban ?? -1), best = Math.max(...v.values()), stake = z.risk[att.k], mine = stake.some((i) => z.b0[i] === 'O'), win = mine ? stake.length + 1 : 1, lose = mine ? [0, 1] : [-stake.length, 1 - stake.length];   // コウの石1個も、数に入る
      assert.ok(best === win || lose.includes(best), `${id} ${q}：フリカワリになっている（${best}）`); same(plain(s.choices[s.answer].t), best === win ? '黒' : '白', `${id} ${q}：コウに勝つのは`); if (last) assert.ok(ban >= 0, `${id} ${q}：いま取り返せない点`);
    }
  }
  // 対局 kou9 の局面：コウに勝てば黒の勝ち、コウ材を使わなければ白の勝ち。どの番も、正しい手と白の返事を、上の読みとくらべる
  {
    const cfg = setups.kou9, n = 9; assert.ok(cfg.late && cfg.boards.length >= 3 && new Set(cfg.boards.map((B) => B.setup)).size === cfg.boards.length, 'kou9：局面が3つ以上');
    let seed = 7; const rnd = (m) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * m); };
    cfg.boards.forEach((B, no) => {
      const id = `対局 kou9 の局面${no + 1}`, s = B.setup.split('/').join(''), z0 = new Kou2(B.setup.split('/'), false, true); assert.ok(s.length === 81 && !/[^.XO]/.test(s), id);
      // 相手だけが続けて、でたらめに打っても取れない石 ＝ 取られない石
      const loose = new Set();
      for (const c of ['X', 'O']) for (let q = 0; q < 400; q++) {
        let b = s; for (let miss = 0; miss < 40;) { const e = [...b].flatMap((x, i) => (x === '.' ? [i] : [])), r = e.length && z0.put(b, e[rnd(e.length)], c, -1); if (!r) { miss++; continue; } miss = 0; b = r.b; for (const i of r.took) if (s[i] === (c === 'X' ? 'O' : 'X')) loose.add(i); }
      }
      const wall = [...s].map((c, i) => (c !== '.' && !loose.has(i) ? c.toLowerCase() : c)), seen = new Set();
      for (let i = 0; i < 81; i++) if ('.XO'.includes(wall[i]) && !seen.has(i)) {   // 1色の、取られない石だけに囲まれた所は、もう地に決まっている（中に石はない）
        const q = [i], edge = new Set(); seen.add(i); for (const k of q) for (const j of z0.N[k]) if ('xo'.includes(wall[j])) edge.add(wall[j]); else if (!seen.has(j)) { seen.add(j); q.push(j); }
        if (edge.size === 1) { assert.ok(q.every((j) => s[j] === '.'), `${id}：地の中に石がある`); for (const j of q) wall[j] = ','; }
      }
      const z = new Kou2([0, 1, 2, 3, 4, 5, 6, 7, 8].map((y) => wall.slice(y * 9, y * 9 + 9).join('')), true), R = KOU.whole(n, s, cfg.kou), st0 = { s, ko: B.ko ? pt(B.ko, 9) : -1, turn: 'X' }, k = R.koIsle(st0);
      const line = (l) => [...l].map((q) => [...q].sort((x, y) => x - y).join()).sort(); assert.deepEqual(line(R.islands), line(z.part), `${id}：まだ決まっていない所`);
      const end = walk(id, z, R, st0, k); assert.ok(R.settled(end, k) && kouResult(R, end, k).win, `${id}：コウに勝てない`);
      // 最後まで打って、地とアゲハマを数える（コミを引く）
      const count = (use) => {
        let st = st0; const caps = { X: 0, O: 0, ...B.caps };
        for (let q = 0; q < 40 && !R.settled(st, k); q++) { const r = st.turn === 'X' && R.right(st, k), i = r ? (r.why === 'zai' && !use ? -1 : r.right[0] ?? -1) : R.reply(st, k), nx = R.step(st, i); caps[st.turn] += nx.took; st = nx; }
        let d = caps.X - caps.O - cfg.komi; const done = new Set(); assert.ok(R.settled(st, k), `${id}：終わらない`);
        for (let i = 0; i < 81; i++) if (st.s[i] === '.' && !done.has(i)) { const q = [i], edge = new Set(); done.add(i); for (const a of q) for (const j of z0.N[a]) if (st.s[j] !== '.') edge.add(st.s[j]); else if (!done.has(j)) { done.add(j); q.push(j); } if (edge.size === 1) d += edge.has('X') ? q.length : -q.length; }
        return d;
      };
      const win = count(true), lose = count(false); assert.ok(win > 1 && win < 12 && lose < -1, `${id}：コウに勝つと${win}目、コウ材を使わないと${lose}目`);
      const zs = R.koSize(st0, k); assert.ok(R.right(st0, k).why === (B.ko ? 'zai' : 'take') && (zs.X.n || zs.O.n) >= 2, `${id}：はじめに打つ手`); if (B.ko) { const g = z0.put(s, pt(B.ko, 9), 'X', -1); assert.deepEqual([g.took, g.ko], [[pt(B.last, 9)], pt(B.last, 9)], `${id}：白がコウを取ったところ`); }
    });
  }
}

console.log(`PASS: chapter order, lesson ids, ${notes} notes between similar lessons, ${wordCount} words (${wordFigs} figures checked against the rules), ${chessProblems} chess piece-safety and tactics problems (smallest margin ${chessLow[0].toFixed(1)} at ${chessLow[1]}, ${chessReplies} replies shown after wrong moves), ${kachiProblems} chess winning-endgame problems (${kachiSpots} positions and ${kachiWrong} wrong moves checked against an exact table), ${openProblems} chess first-ten-moves problems (${openReplies} replies and ${openNotes} comments on wrong moves checked), ${seProblems} chess king-attack problems (${seMoves} answers searched with separate rules, ${seReplies} replies to wrong moves and ${seTexts} pieces named in the texts checked), ${hiProblems} problems on playing against people (${hiMoves} moves in reviewed games, ${hiFigures} figures and ${hiClocks} clock readings recomputed), ${nakiProblems} mahjong calling problems (smallest margin ${nakiLow[0]} points at ${nakiLow[1]}), ${kiruProblems} mahjong what-to-discard problems (smallest margin ${kiruGap} tiles, ${kiruRoles} comments on discards checked), ${problems} shogi tactics (smallest margin ${low[0].toFixed(1)} at ${low[1]}), ${guards} shogi king-safety problems, ${tsume} shogi mate-in-one problems (${shownReplies} replies shown after wrong checks), ${aigoma} shogi three-move mates with interpositions (${aigomaReplies} defences read), ${sanProblems} shogi mate-in-three problems (${sanReplies} defences read, ${sanShown} replies shown after wrong checks), ${kumiProblems} shogi castle-and-attack problems (${kumiReplies} replies and ${kumiNotes} comments on wrong moves checked), ${mamoriProblems} mahjong riichi-defence problems, ${ykProblems} mahjong yaku problems (${Object.entries(ykAsks).map(([k, n]) => `${k} ${n}`).join(', ')}), ${lifeProblems} go life-and-death problems (${lifeRead} readings), ${raceProblems} go capture-race problems (${raceMovesRead} readings, ${raceNotes} numbers and comments checked), ${goProblems} go middle-game problems (${goRead} read by the engine), ${owProblems} go finishing and counting problems (${owRead} endgames read two ways), ${fuProblems} go full-board opening problems (${fuWrong} comments on wrong moves and ${fuMoves} opening moves of the computer checked), ${kouProblems} go ko-fight problems (${kouTurns} turns read by a second reader, ${kouWrong} comments on wrong moves checked), ${mayoiProblems} problems on hard decisions near and after tenpai (${mayoiTexts} statements in the texts checked, ${mayoiEngine} answers also asked to the game engine or the coach), ${fuuroProblems} problems on reading players who have called (${fuuroTexts} statements in the texts, ${fuuroShapes} waits shown for wrong tiles, ${P4.OPEN_SCENES.length} practice deals, ${fuuroTurns} coach comments checked)`);
