// 教材の検算（画面なし・Nodeだけで動く）
//   node tests/lessons.mjs
//   ・章の番号が順番どおりで、レッスンのIDが重なっていないか。コーチがすすめるレッスンがあるか
//   ・将棋「駒得の手筋」の答えが、エンジンの読みでもいちばん得か。続きのある問題は、相手の応手と次の答えが指せるか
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
vm.runInContext(`${get('core.js')}\n${get('curriculum.js')}\n;globalThis.__t = { S: NS_SHOGI, K: NS_COACH, games: [NS_DCHESS.chess, NS_DSHOGI.shogi, NS_DGO.go, NS_DMAHJONG.mahjong], koma: NS_DSHOGI_KOMA.lessons };`, box);
const { S, K, games, koma } = box.__t;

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
console.log(`PASS: chapter order, lesson ids, ${problems} shogi tactics (smallest margin ${low[0].toFixed(1)} at ${low[1]})`);
