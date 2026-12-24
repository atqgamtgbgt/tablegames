// 対局エンジンとコーチの回帰テスト（画面なし・Nodeだけで動く。20秒ほど）
//   node tests/engine.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../assets/core.js', import.meta.url), 'utf8');
const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any()), apply: () => any(), set: () => true });
const box = { console, setTimeout, clearTimeout, structuredClone, TextEncoder, TextDecoder, performance, Date, Math,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false }),
  navigator: { userAgent: 'node' }, location: { search: '', hash: '', protocol: 'https:' },
  document: { documentElement: { style: {}, dataset: {} }, createElement: any, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], body: any() } };
box.window = box.self = box.globalThis = box;
vm.createContext(box);
vm.runInContext(`${src}\n;globalThis.__t = { C: NS_CHESS, S: NS_SHOGI, G: NS_GO, M: NS_MAHJONG, Game: NS_MJ4.Game, AI: NS_MJAI, K: NS_COACH, GOALS: NS_GOALS.GOALS, T: THINK_TASKS_FACTORY() };`, box);
const { C, S, G, M, Game, AI, K, GOALS, T } = box.__t;
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = (a) => a[(rnd() * a.length) | 0];
const same = (a, b) => (a.from || null) === (b.from || null) && a.to === b.to && (a.drop || null) === (b.drop || null) && !!a.promote === !!b.promote;

// ── チェス・将棋：強い読みは、いつも指せる手を返す ──
{
  let p = { ...C.START_POSITION }, turn = 'w', o = { w: 8, h: 8, castle: { w: { k: true, q: true }, b: { k: true, q: true } }, ep: null };
  for (let k = 0; k < 120; k++) {
    const ms = C.allLegalMoves(p, turn, o);
    if (!ms.length) break;
    const r = C.deep.think(p, turn, o, { depth: 2, timeMs: 500 });
    assert.ok(ms.some((m) => m.from === r.move.from && m.to === r.move.to), 'チェス：指せない手');
    const m = rnd() < 0.5 ? r.move : pick(ms), n = C.nextRights(o, p, m.from, m.to);
    p = C.applyMove(p, m.from, m.to, o); o = n; turn = turn === 'w' ? 'b' : 'w';
  }
  for (const [start, shape] of [[S.startBig, S.BIG], [S.startGogo, S.GOGO], [S.startMini, S.MINI]]) {
    let st = start();
    for (let k = 0; k < 90; k++) {
      const ms = S.allLegalMoves(st, shape);
      if (!ms.length) break;
      const r = S.deep.think(st, shape, { depth: 2, timeMs: 500 });
      assert.ok(ms.some((m) => same(m, r.move)), '将棋：指せない手');
      st = S.applyMove(st, rnd() < 0.5 ? r.move : pick(ms), shape);
    }
  }
}

// ── 詰みの読み ──
{
  // バックランクの1手メイト・2手メイト
  const o = { w: 8, h: 8, castle: null, ep: null };
  assert.equal(C.deep.think({ g1: 'K', a1: 'R', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }, 'w', o, { timeMs: 300 }).score, 30000 - 1);
  assert.equal(C.deep.think({ g1: 'K', a1: 'R', b2: 'R', g8: 'k', f7: 'p', g7: 'p', h7: 'p', d8: 'r' }, 'w', o, { timeMs: 500 }).score > 0, true);
  // 頭金
  const head = { board: { '51': 'k', '53': 'P', '59': 'K' }, hands: { b: { G: 1 }, w: {} }, turn: 'b' };
  const r = S.deep.think(head, S.BIG, { timeMs: 300 });
  assert.equal(r.score, 30000 - 1); assert.equal(r.move.drop, 'G'); assert.equal(r.move.to, '52');
  // 受けがある局面で「もう詰む」と言い切らない（先頭の手だけを読んで時間切れになったとき、以前はそう言うことがあった）
  const live = { board: { 12: 'l', 13: 'p', 16: 'P', 17: 'N', 18: 'L', 24: '+B', 26: 'P', 32: '+R', 41: 'n', 42: 's', 43: 'p', 47: 'P', 48: 'S', 51: 'k', 52: 'g', 54: 'p', 57: 'P', 58: 'G', 61: 's', 63: 'p', 67: 'P', 68: 'S', 69: 'K',
    73: 'G', 74: 'p', 76: 'P', 77: 'N', 79: 'G', 84: 'p', 87: 'P', 88: 'B', 91: 'r', 95: 'l', 99: 'L' }, hands: { b: { P: 3, N: 1 }, w: { P: 2 } }, turn: 'w' };
  for (const ms of [100, 300, 500, 800, 1000]) assert.ok(S.deep.think(live, S.BIG, { timeMs: ms }).score > -29000, `将棋：受けがあるのに詰みと言った（${ms}ms）`);
}

// ── コーチ：タダで取られる手は指摘し、「こうすれば」をつける ──
{
  const before = { e1: 'K', d1: 'Q', a2: 'P', b2: 'P', e8: 'k', d8: 'r', c7: 'p', g7: 'p' }, bo = { w: 8, h: 8, castle: null, ep: null };
  const after = C.applyMove(before, 'd1', 'd5', bo);
  const r = T.chessReview({ beforeMove: before, beforeOpts: bo, position: after, opts: bo, me: 'w', foe: 'b', mfrom: 'd1', sq: 'd5', special: false });
  assert.equal(r.rv.level, 'blunder'); assert.ok(r.rv.lines[0].better?.label && r.rv.lines[0].better.reason);
}

// ── コーチ：駒を取った手を、「ただの得・差し引きの得・交換・差し引きの損」に言い分ける ──
{
  const bo = { w: 8, h: 8 }, kings = { g1: 'K', g8: 'k' };
  const say = (b, from, to) => K.explainMove('chess', { ...kings, ...b }, C.applyMove({ ...kings, ...b }, from, to, bo), { from, to }, 'w', bo, {}).lines[0];
  const free = say({ d1: 'R', d5: 'n' }, 'd1', 'd5'), win = say({ e4: 'P', d5: 'n', c6: 'p' }, 'e4', 'd5');
  const even = say({ c4: 'B', e6: 'b', f7: 'p' }, 'c4', 'e6'), loss = say({ f3: 'N', e5: 'p', d6: 'p' }, 'f3', 'e5');
  assert.ok(free.kind === 'good' && free.d.took === 'ナイト' && !free.d.trade, 'コーチ：ただで取った手');
  assert.ok(win.kind === 'good' && win.d.trade === 'ナイト' && win.d.net === 2, 'コーチ：取り返されても得な手');
  assert.ok(even.kind === 'good' && even.d.trade === 'ビショップ' && even.d.net === 0, 'コーチ：同じ点数の交換を、損と言っている');
  assert.ok(loss.kind === 'hang' && loss.d.loss === 2 && /差し引き2点の損/.test(loss.why), 'コーチ：取り返されて損な手');
  // 2対1の取り合い：取り返されても、もう1枚で取り返せる
  const two = say({ c3: 'N', b3: 'B', d5: 'n', f6: 'n', g8: 'k' }, 'c3', 'd5'); assert.equal(two.d.net, 3);
  // 取りながら昇格した手：取り返されても、渡したのはポーン1枚（ルークとの交換で4点の得）
  assert.equal(say({ b7: 'P', a8: 'r', d5: 'b' }, 'b7', 'a8').d.net, 4);
  // めあて「タダで取られる駒を0枚に」：ねらわれた駒の助け方を言い当てる
  const goal = (b, from, to) => GOALS['chess.safe'].check({ before: { ...kings, ...b }, after: C.applyMove({ ...kings, ...b }, from, to, bo), move: { from, to }, color: 'w', ctx: bo })?.what || '';
  const risk = { d4: 'N', d8: 'r', a2: 'P', c2: 'P' };   // d4 のナイトを、d8 のルークがねらっている
  assert.match(goal(risk, 'd4', 'f3'), /d4のナイトを助けました（助け方：安全なマスへ逃げる）/); assert.match(goal(risk, 'c2', 'c3'), /守りを足す/);
  assert.match(goal({ ...risk, h4: 'B' }, 'h4', 'd8'), /ねらってきた駒を取る/); assert.match(goal({ ...risk, f3: 'B', c4: 'P' }, 'f3', 'd5'), /間に駒を入れる/);
  assert.equal(goal(risk, 'a2', 'a3'), '');              // 危ないまま：コーチの指摘に任せる
}

// ── 囲碁 ──
{
  let st = { n: 9, s: '.'.repeat(81), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 };
  for (let k = 0; k < 50 && st.passes < 2; k++) {
    const r = G.pick({ st, level: 'easy' });
    if (r.move >= 0) assert.ok(G.whyGood(st, r.move), '囲碁：おすすめの理由が空');
    st = G.apply(st, r.move);
    assert.ok(st, '囲碁：打てない手');
  }
  // 講評に読みを重ねる：損がなければ形の指摘を取り下げ、小さな損は候補だけ、大きな損は代わりの手つきで指摘する
  const bs = { n: 9, s: '.'.repeat(81), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 };
  const edge = G.review(bs, 0), read = (loss, pts) => G.weigh(edge, bs, 0, { loss, pts, from: 0.5, to: 0.5 - loss, best: 40, top: [{ move: 40, visits: 900, rate: 0.5 }] });
  assert.equal(edge.level, 'miss');                                       // 1手目に隅の角：形だけなら指摘する
  assert.equal(read(0, 0).level, 'ok');
  assert.equal(read(0.1, 9).level, 'miss'); assert.equal(read(0.1, 9).lines[0].better.to, 40);
  const plain = { level: 'ok', lines: [] }, w = (loss, pts) => G.weigh(plain, bs, 30, { loss, pts, from: 0.5, to: 0.5 - loss, best: 40, top: [] });
  assert.equal(w(0.05, 5).soft, true); assert.equal(w(0.05, 5).level, 'ok'); assert.equal(w(0.05, 5).lines[0].kind, 'tip');
  assert.equal(w(0.1, 9).lines[0].kind, 'gloss'); assert.equal(w(0.3, 20).level, 'blunder'); assert.equal(G.weigh(plain, bs, 30, null), plain);
  // 5子がアタリのとき、逃げずに隅へ打つのは大きな損
  const rows = ['.........', '..OOOO...', '.OXXXXX..', '..OOOOO..', '.........', '.........', '..X...X..', '.........', '.........'];
  const at = { ...bs, s: rows.join(''), moves: 20 }, out = 2 * 9 + 7;     // ここに伸びれば助かる
  const q = G.lossOf(at, G.apply(at, 80), 80, 6.5, 8000);
  assert.ok(q.pts >= 5 || q.loss >= 0.07, `囲碁：5子を捨てた損が小さすぎる ${JSON.stringify({ loss: q.loss, pts: q.pts })}`);
  assert.ok(G.lossOf(at, G.apply(at, out), out, 6.5, 8000).loss < 0.07, '囲碁：5子を助ける手を悪手と言った');
}

// ── 麻雀 ──
{
  // 速いシャンテン計算が、もとの計算と同じ
  for (let k = 0; k < 3000; k++) {
    const w = M.makeWall(M.ALL_TILES), sets = 1 + ((rnd() * 4) | 0), h = w.slice(0, sets * 3 + 1 + ((rnd() * 2) | 0));
    assert.equal(M.shantenC(M.toCounts(h), sets), Math.min(M.shanten(h, sets), M.shantenAll(h, sets)), h.join());
  }
  const table = () => { const g = new Game({ naki: true, kan: true }); g.deal(); g.doraInds = ['z7']; g.dora = 'z7'; g.discards = [[], [], [], []]; g.melds = [[], [], [], []]; g.riichi = [false, false, false, false]; g.log = []; return g; };
  // 鳴かれた牌を二重に数えない（捨て牌と鳴いた組の両方に出てくる）
  let g = table();
  g.discards[2] = [{ tile: 'm4', called: true }]; g.melds[3] = [{ type: 'pon', tiles: ['m4', 'm4', 'm4'], from: 2 }];
  assert.ok(AI.seenCounts(g)[M.toIndex('m4')] === 3);
  // 役のない当たり牌を見送ったあとも、同じ巡はフリテン
  g = table(); g.oya = 3; g.turn = 1; g.phase = 'discard';
  g.hands[0] = ['m7', 'm8', 'p3', 'p4', 'p5', 's5', 's5', 's6', 's7', 's8']; g.melds[0] = [{ type: 'pon', tiles: ['p2', 'p2', 'p2'], from: 2 }];
  g.hands[1] = ['m9', ...g.hands[1].slice(1)]; g.drawn = 'z4'; g.discard('m9');
  assert.equal(g.pending.filter((c) => c.p === 0 && c.type === 'ron').length, 0); g.passCalls(); assert.equal(g.isFuriten(0), true);
  // 一発の巡目の加槓を槍槓：一発もつく
  g = table(); g.oya = 1; g.turn = 1; g.phase = 'discard'; g.discards[1] = [{ tile: 'z1' }]; g.discards[0] = [{ tile: 'z2', riichi: true }]; g.log = [{ kind: 'riichi', p: 0 }];
  g.hands[0] = ['m4', 'm5', 'p1', 'p2', 'p3', 's1', 's2', 's3', 's7', 's8', 's9', 'z7', 'z7']; g.riichi[0] = true; g.ippatsu[0] = true;
  g.hands[1] = ['m1', 'm1', 'm2', 'p7', 'p8', 'p9', 's4', 's4', 's5', 'z3']; g.melds[1] = [{ type: 'pon', tiles: ['m6', 'm6', 'm6'], from: 2 }]; g.drawn = 'm6';
  g.selfKan(1, 'kakan', 'm6');
  assert.ok(g.ron(0, 'm6').extras.includes('一発'), '槍槓で一発が消えた');
  // つよいCPUどうしで半荘を打っても、点数の合計が変わらない
  g = new Game({ naki: true, kan: true, aka: true }); g.deal();
  for (let c = 0; !g.over && c < 40; c++) {
    for (let n = 0; g.phase !== 'end' && n < 400; n++) {
      if (g.phase === 'draw') { g.draw(); continue; }
      if (g.phase === 'discard') {
        const p = g.turn, a = AI.strongTurn(g, p);
        if (a.action === 'tsumo') { g.tsumo(); break; }
        if (a.action === 'kan') { g.selfKan(p, a.type, a.tile); continue; }
        assert.ok(g.canDiscard(p, a.tile), '切れない牌を切ろうとした'); g.discard(a.tile, { riichi: a.riichi }); continue;
      }
      const ron = g.pending.find((x) => x.type === 'ron');
      if (ron) { g.ron(ron.p, ron.tile); break; }
      const call = g.pending.find((x) => x.type === 'pon' && AI.strongCall(g, x)) || g.pending.find((x) => x.type === 'chi' && AI.strongCall(g, x));
      if (call) g.call(call.p, call.type, call.tile, call.pat); else g.passCalls();
    }
    assert.ok(g.result, '局が終わらない');
    assert.equal(g.scores.reduce((a, b) => a + b, 0) + g.riichiSticks * 1000, 100000, '点数の合計が合わない');
    g.nextKyoku();
  }
}
// 麻雀のコーチの危険度：自分の手の牌も「見えている牌」に数えるか。安全な順番が、公開されている実戦の集計と同じか
{
  const g = new Game({ naki: false }); g.deal();
  const put = (hand, seen3 = 'z2') => {
    g.oya = 0; g.turn = 0; g.phase = 'discard'; g.drawn = null; g.riichi = [false, false, true, false]; g.doraInds = ['p9'];
    g.hands[0] = M.sortTiles(hand);
    // 対面が4萬でリーチ → 上家が9索を切って通った → 自分の番
    g.discards = [['z5', 'z3', 'z4'], ['z1', seen3, 'm9'], ['z1', 's5', 'p2', 'p8', 'm4'], ['z1', 'z3', 'z4', 's9']].map((r) => r.map((tile) => ({ tile })));
    g.log = [{ kind: 'riichi', p: 2 }, { kind: 'discard', p: 2, tile: 'm4' }, { kind: 'discard', p: 3, tile: 's9' }];
  };
  put(['z7', 'z7', 'z7', 'z5', 'z6', 'm1', 'm7', 's2', 'p5', 's1', 's4', 'm2', 'm3', 'm5']);
  const d = (t) => AI.danger(g, t, 2, 0);
  assert.ok(d('m4') === 0 && d('s9') === 0, '現物と、リーチのあとに通った牌は0');
  // 3枚見えた字牌（自分で3枚）＜ スジの1・2枚見えた字牌 ＜ 両側がスジの5・スジの2・1枚だけの字牌 ＜ スジの7 ＜ スジでない1 ＜ 2 ＜ 3 ＜ 5
  const steps = [['z7'], ['m1', 'z5'], ['p5', 's2', 'z6'], ['m7'], ['s1'], ['m2'], ['m3'], ['m5']];
  steps.forEach((ts, i) => ts.forEach((t) => { assert.equal(d(t), d(ts[0]), `${t}と${ts[0]}`); if (i) assert.ok(d(t) > d(steps[i - 1][0]), `${t}は${steps[i - 1][0]}より危ない`); }));
  // 自分で3枚持っている3索が、もう1枚見えれば壁になる：1索は、スジと同じ安全さ
  put(['s3', 's3', 's3', 's1', 'm2', 'm3', 'm5', 'm6', 'p3', 'p4', 'p6', 'p7', 'z6', 'z6'], 's3');
  assert.equal(AI.sujiOf('s1', AI.genbutsu(g, 2), M.toCounts(['s3', 's3', 's3', 's3'])), 'full');
  assert.equal(d('s1'), 3, '自分の手の牌で壁ができているのに、数えていない');
  // 100％安全な牌を切ったときの説明：現物と、リーチのあとに通った牌を言い分ける
  const say = (tile) => { put(['m4', 's9', 'm2', 'm3', 'm5', 'm6', 'p3', 'p4', 'p6', 'p7', 's1', 's6', 'z6', 'z7'].filter((t) => t !== tile)); g.discards[0].push({ tile }); g.log.push({ kind: 'discard', p: 0, tile }); return AI.reviewDiscard4(g, 0, tile).lines[0].what; };
  assert.match(say('m4'), /4萬は現物です/); assert.match(say('s9'), /9索は、リーチのあとに通った牌です/);
}
console.log('PASS: engines, forced mates, coaching, mahjong rules');
