// 教材の検算（画面なし・Nodeだけで動く）
//   node tests/lessons.mjs
//   ・章の番号が順番どおりで、レッスンのIDが重なっていないか。コーチがすすめるレッスンがあるか
//   ・将棋「駒得の手筋」の答えが、エンジンの読みでもいちばん得か。続きのある問題は、相手の応手と次の答えが指せるか
//   ・麻雀「鳴く？鳴かない？」の選択肢が、対局エンジンでできる鳴きと同じか。答えが、アプリの「つよい」CPU の判断・役の有無・点数の計算と合っているか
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
vm.runInContext(`${get('core.js')}\n${get('curriculum.js')}\n;globalThis.__t = { S: NS_SHOGI, GO: NS_GO, M: NS_MAHJONG, AI: NS_MJAI, MJ4: NS_MJ4, setups: NS_PLAY.GO_SETUPS, K: NS_COACH, games: [NS_DCHESS.chess, NS_DSHOGI.shogi, NS_DGO.go, NS_DMAHJONG.mahjong], koma: NS_DSHOGI_KOMA.lessons };`, box);
const { S, GO, M, AI, MJ4, setups, K, games, koma } = box.__t;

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

console.log(`PASS: chapter order, lesson ids, ${nakiProblems} mahjong calling problems (smallest margin ${nakiLow[0]} points at ${nakiLow[1]}), ${problems} shogi tactics (smallest margin ${low[0].toFixed(1)} at ${low[1]}), ${goProblems} go middle-game problems (${goRead} read by the engine)`);
