// 教材の検算（画面なし・Nodeだけで動く）
//   node tests/lessons.mjs
//   ・章の番号が順番どおりで、レッスンのIDが重なっていないか。コーチがすすめるレッスンがあるか
//   ・チェス「タダで取られない・タダで取る」の答えが、エンジンの読みでもはっきり得か。タップする駒が、取り合いを最後まで数えた結果と同じか。選択問題の説明が、盤の上でも本当か
//   ・将棋「駒得の手筋」の答えが、エンジンの読みでもいちばん得か。続きのある問題は、相手の応手と次の答えが指せるか
//   ・将棋「玉の守り方」の答えなら、5手先まで詰まされないか。ほかの手は全部、相手に詰まされるところまで見せられるか
//   ・麻雀「鳴く？鳴かない？」の選択肢が、対局エンジンでできる鳴きと同じか。答えが、アプリの「つよい」CPU の判断・役の有無・点数の計算と合っているか
//   ・麻雀「リーチされたときの守り方」の答えが、捨て牌の順番から数え直した安全な牌・スジ・壁と合っているか。リーチから始まる練習の場面が、書いたとおりに進むか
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
vm.runInContext(`${get('core.js')}\n${get('curriculum.js')}\n;globalThis.__t = { S: NS_SHOGI, C: NS_CHESS, GO: NS_GO, M: NS_MAHJONG, AI: NS_MJAI, MJ4: NS_MJ4, setups: NS_PLAY.GO_SETUPS, K: NS_COACH, checkGoals: NS_GOALS.checkGoals, games: [NS_DCHESS.chess, NS_DSHOGI.shogi, NS_DGO.go, NS_DMAHJONG.mahjong], koma: NS_DSHOGI_KOMA.lessons, tada: NS_DCHESS_TADA.lessons, riichiMamori: NS_DMAHJONG_MAMORI.lessons, reachScene: NS_LESSON.reachScene, P4: NS_PLAY4 };`, box);
const { S, C, GO, M, AI, MJ4, setups, K, checkGoals, games, koma, tada, riichiMamori, reachScene, P4 } = box.__t;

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

// ── チェス「タダで取られない・タダで取る」 ──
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
  const mv = (a) => ({ from: a.slice(0, 2), to: a.slice(2) }), got = ans.map((a) => read(b, 'w', [mv(a)]));
  const gap = Math.min(...got) - read(b, 'w', all.filter((a) => !ans.includes(a) && !miss.includes(a)).map(mv));
  assert.ok(gap >= need, `${id}：ほかの手との差が ${gap.toFixed(1)}点しかない`);
  for (const a of miss) assert.ok(Math.max(...got) - read(b, 'w', [mv(a)]) >= 0.5, `${id}：間違いとした ${a} が、答えとほとんど同じ`);
  return gap;
}
let chessProblems = 0, chessLow = [Infinity, ''];
for (const l of tada) l.steps.forEach((s, i) => {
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
  if (s.type !== 'bestmove') return;
  chessProblems++;
  assert.ok(!C.inCheck(b, 'b', OPT), `${id}：黒に王手がかかっている`);
  const gap = chessBest(id, b, s, 1); if (gap < chessLow[0]) chessLow = [gap, id];
  const f = s.follow; if (!f) return;
  for (const a of s.answers) {
    // 続きのある問題：相手の応手が、相手のいちばん良い手か、それに近いか。次の答えも、はっきり得か
    const mid = go2(b, name(a)); assert.ok(can(mid, name(f.reply)), `${id}：相手の応手が指せない`);
    const loss = read(mid, 'b') - read(mid, 'b', [f.reply]); assert.ok(loss <= 1, `${id}：相手の応手が、いちばん良い手より ${loss.toFixed(1)}点悪い`);
    const next = go2(mid, name(f.reply)), ok = f.answers.filter((q) => next[q.from] && C.colorOf(next[q.from]) === 'w' && can(next, name(q))); assert.ok(ok.length, `${id}：続きの答えが指せない`);
    chessBest(`${id}の続き`, next, { ...f, answers: ok }, 0.6);
  }
});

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

console.log(`PASS: chapter order, lesson ids, ${chessProblems} chess piece-safety problems (smallest margin ${chessLow[0].toFixed(1)} at ${chessLow[1]}), ${nakiProblems} mahjong calling problems (smallest margin ${nakiLow[0]} points at ${nakiLow[1]}), ${problems} shogi tactics (smallest margin ${low[0].toFixed(1)} at ${low[1]}), ${guards} shogi king-safety problems, ${mamoriProblems} mahjong riichi-defence problems, ${goProblems} go middle-game problems (${goRead} read by the engine)`);
