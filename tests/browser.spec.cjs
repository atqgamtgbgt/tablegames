const { test, expect } = require('@playwright/test');

test.setTimeout(120000);

const GAMES = ['chess', 'shogi', 'go', 'mahjong'];
/** 最初の n レッスンを「終わった」ことにして、全レッスンの題名を返す */
const finish = (page, id, n) => page.evaluate(([id, n]) => {
  const game = { chess: () => NS_DCHESS.chess, shogi: () => NS_DSHOGI.shogi, go: () => NS_DGO.go, mahjong: () => NS_DMAHJONG.mahjong }[id]();
  const lessons = game.chapters.flatMap((c) => c.lessons);
  NS_STORE.store.update((s) => { for (const l of lessons.slice(0, n)) s.lessons[l.id] = { done: true, correct: 1, total: 1, at: Date.now() }; });
  return lessons.map((l) => l.title);
}, [id, n]);
/** 同じ画面を描き直すために、いちどホームへ戻ってから開く */
const open = async (page, hash) => {
  await page.goto('http://127.0.0.1:8765/#/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.game')).toHaveCount(4, { timeout: 90000 });
  await page.goto('http://127.0.0.1:8765/#/' + hash, { waitUntil: 'domcontentloaded' });
};

test('The homepage and all four games load, with actionable coaching', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.game')).toHaveCount(4, { timeout: 90000 });
  await expect(page.locator('[role="progressbar"]')).toHaveCount(4);
  for (const id of GAMES) {
    await page.goto('http://127.0.0.1:8765/#/' + id, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.training__title')).toHaveText('今日の15分・上達メニュー', { timeout: 90000 });
    await expect(page.locator('.training__step')).toHaveCount(3);
    await expect(page.locator('.training__step').first()).toHaveAttribute('href', /#\//);
    await page.locator('.training__more summary').click();
    await expect(page.locator('.training__links a')).toHaveCount(2);
    await expect(page.locator('.lrow').first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Opening a suggested practice action changes to a lesson', async ({ page }) => {
  await page.goto('http://127.0.0.1:8765/#/chess', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.training__step')).toHaveCount(3, { timeout: 90000 });
  await page.locator('.training__step').first().click();
  await expect(page).toHaveURL(/#\/chess\/.+/);
  await expect(page.locator('#main .shell')).toBeVisible();
});


test('Training duration selection is remembered across game pages', async ({ page }) => {
  await page.goto('http://127.0.0.1:8765/#/chess', { waitUntil: 'domcontentloaded' });
  const heading = page.locator('.training__title');
  await expect(heading).toHaveText('今日の15分・上達メニュー', { timeout: 90000 });
  await page.locator('.training__select').selectOption('5');
  await expect(heading).toHaveText('今日の5分・上達メニュー');
  await expect(page.locator('.training__minutes').first()).toHaveText('1分・レッスンを進める');
  await page.goto('http://127.0.0.1:8765/#/shogi', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.training__select')).toHaveValue('5', { timeout: 90000 });
  await page.locator('.training__select').selectOption('30');
  await expect(page.locator('.training__minutes').last()).toHaveText('15分〜・レッスンを進める');
});

test('The menu starts from the first lessons and moves on one lesson at a time', async ({ page }) => {
  for (const id of GAMES) {
    await open(page, id);
    const names = page.locator('.training__name');
    const titles = await finish(page, id, 0);
    await expect(names).toHaveText([1, 2, 3].map((n) => `${n}. ${titles[n - 1]}`), { timeout: 90000 });
    await finish(page, id, 3);
    await open(page, id);
    await expect(names).toHaveText(['今日の1問', `4. ${titles[3]}`, `5. ${titles[4]}`]);
  }
});

test('The daily problem comes from finished lessons, and a miss goes to the review list', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
  for (const id of GAMES) {
    await open(page, id);
    const titles = await finish(page, id, 3);
    let from = '';
    for (const day of ['24', '25', '26', '27']) {
      await page.clock.setFixedTime(new Date(`2026-12-${day}T12:00:00`));
      await open(page, `${id}/_daily`);
      await page.getByRole('button', { name: 'わからないので次へ' }).click();
      from = (await page.locator('.feedback .note').textContent()).replace('出題元：', '');
      expect(titles.slice(0, 3)).toContain(from);
    }
    await page.getByRole('button', { name: 'レッスンを終える' }).click();
    await expect(page.locator('.stage')).toContainText('の一覧の「復習」から解き直せます');
    await open(page, id);
    await expect(page.locator('.lrow', { hasText: '↺' }).filter({ hasText: from })).toHaveCount(1);
    await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
  }
});

test('A wrong king-safety move is punished on the board, and the position comes back', async ({ page }) => {
  const tap = (q) => page.locator(`.stage [data-sq="${q}"]`).last().dispatchEvent('click');
  const said = page.locator('.stage .feedback');
  await open(page, 'shogi/shogi.mamori-toru');
  await page.getByRole('button', { name: 'わかった' }).click();
  await tap('28'); await tap('18');   // 桂の王手から、逃げてしまう
  await expect(said).toContainText('詰まされました', { timeout: 15000 });
  await expect(said).toContainText('3六の桂がひもを付けている');
  await page.getByRole('button', { name: 'もう一度' }).click();
  await tap('37'); await tap('36');   // もとの局面に戻っているので、桂を取れる
  await expect(said).toContainText('その手です');

  await open(page, 'shogi/shogi.mamori-kizuku');
  await page.getByRole('button', { name: 'わかった' }).click();
  await tap('38');
  await expect(said).toContainText('まだ詰みません');
  await page.waitForTimeout(2500);    // 相手の駒を見せたあと、もとの局面に戻る
  await tap('27');
  await expect(said).toContainText('△2七金打で詰みです');
});

test('A risky tile against riichi is explained, and folding works in the drill and in a game', async ({ page }) => {
  const tile = (t) => page.locator(`.mr__hand .tile[data-t="${t}"]`).first();
  const said = page.locator('.stage .feedback');
  await open(page, 'mahjong/mahjong.mamori-genbutsu');
  await page.getByRole('button', { name: 'わかった' }).click();
  await page.getByRole('button', { name: 'わかった' }).click();
  await tile('m9').click();           // 下家が、リーチの前に切っていた牌
  await expect(said).toContainText('対面のリーチの前です');
  await expect(said).toContainText('9萬で当たります（両面待ち）');
  await tile('m4').click();           // 対面の現物
  await expect(said).toContainText('その通り');
  await expect(page.locator('.mr .is-proof')).toHaveCount(1);
  await expect(page.locator('.mr__hand .mr__p')).toHaveCount(14);

  await open(page, 'mahjong/mahjong.mamori-orikiru');
  await page.getByRole('button', { name: 'わかった' }).click();
  await page.locator('.stage .choice', { hasText: '4枚' }).click();
  await page.getByRole('button', { name: '次へ' }).click();
  await tile('p3').click();
  await expect(said).toContainText('3筒は、100％安全ではありません');
  for (const t of ['m9', 's2', 'p3']) {   // 3筒は、上家が切ったので3巡目には安全
    await tile(t).click();
    await page.waitForTimeout(450);       // 切った直後の2度押しは、受け付けない
  }
  await expect(said).toContainText('3巡、降りきりました');

  await open(page, 'mahjong/mahjong.mamori-game');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage')).toContainText('リーチ中。切る牌を選んでください。');
  await page.getByRole('button', { name: 'ヒント' }).click();
  await expect(page.locator('.stage .coach')).toContainText('100%当たりません');
  await page.locator('.stage .mjhand .tile[data-s="ok"]').last().click();
  await expect(page.locator('.stage .coach')).toContainText(/現物です|リーチのあとに通った牌です/);
});

test('Hard decisions in mahjong: riichi or silent, furiten, kan and staying tenpai to the end are judged from the position, and the coach gives the same advice in play', async ({ page }) => {
  const tile = (t) => page.locator(`.mr__hand .tile[data-t="${t}"]`).first(), said = page.locator('.stage .feedback'), choice = (t) => page.locator('.stage .choice', { hasText: t }), ok = page.getByRole('button', { name: 'わかった' }), next = page.getByRole('button', { name: '次へ', exact: true }), coach = page.locator('.stage .coach');
  // リーチするか：まちがえると理由だけ。解くと、打ってみた結果の表が出る
  await open(page, 'mahjong/mahjong.mayoi-riichi');
  await ok.click();
  await ok.click();
  await expect(page.locator('.stage .my__wait')).toContainText('残り7枚');
  await choice('だまって待つ').click();
  await expect(said).toContainText('この手には、役がありません');
  await expect(page.locator('.stage .my__sim')).toHaveCount(0);
  await choice('リーチする').click();
  await expect(said).toContainText('その通り');
  await expect(page.locator('.stage .my__sim .on')).toContainText('リーチする');
  await next.click();
  // いま切られた牌で、ロンできるか
  await expect(page.locator('.stage .my__ev [data-now]')).toContainText('上家');
  await choice('ロンできる').click();
  await expect(said).toContainText('役がありません');
  await choice('ロンできない').click();
  await expect(said).toContainText('その通り');

  // フリテン：ロンできる牌を、ぜんぶ選ぶ。解くと、捨て牌に印がつく
  await open(page, 'mahjong/mahjong.mayoi-furiten');
  await ok.click();
  await ok.click();
  await page.locator('.stage .choice').first().click();
  await expect(page.locator('.mr .is-proof')).toHaveCount(1);
  await next.click();
  await choice('フリテンではない').click();
  await next.click();
  await choice('5萬').click();
  await expect(said).toContainText('5萬では、ロンできません');
  await choice('どれも、ロンできない').click();
  await expect(said).toContainText('その通り');

  // 流局したときの点と、テンパイのままになる切り方
  await open(page, 'mahjong/mahjong.mayoi-ryukyoku');
  await ok.click();
  await expect(page.locator('.stage .my__seat[data-t]')).toHaveCount(2);
  await choice('+1,500点').click();
  await expect(said).toContainText('その通り');
  await open(page, 'mahjong/mahjong.mayoi-keiten');
  await ok.click();
  await ok.click();
  await tile('m9').click();
  await expect(said).toContainText('9萬を切ると、テンパイではなくなります');
  await tile('s5').click();
  await expect(said).toContainText('その通り');

  // テンパイする場面から打つ：ヒントと、リーチしたあとの講評
  await open(page, 'mahjong/mahjong.mayoi-game');
  await ok.click();
  await page.getByRole('button', { name: 'ヒント' }).click();
  await expect(coach).toContainText('おすすめです');
  await page.getByRole('button', { name: 'リーチ', exact: true }).click();
  await page.locator('.stage .mjhand .tile[data-s="on"]').first().click();
  await expect(coach).toContainText('リーチ');

  // もうすぐ流局する場面から、ヒントのとおりに打つと、最後まで進んで、点の動きが出る
  await page.evaluate(() => { const l = NS_DMAHJONG_MAYOI.lessons.at(-1), main = document.querySelector('#main'); main.innerHTML = '<div class="shell"><div id="h"></div></div>'; const r = new NS_LESSON.LessonRunner(l, document.querySelector('#h'), {}); r.pos = 2; r.render(); });
  await expect(page.locator('.stage .prompt')).toContainText('もうすぐ流局');
  const over = page.getByRole('button', { name: '別の場面', exact: true });
  await expect(async () => {
    if (await over.count()) return;
    const press = async (re) => { const b = page.locator('.stage .actions button', { hasText: re }).first(); if (!(await b.count())) return false; await b.click({ timeout: 1000 }); return true; };
    if (await press(/^(ロン！|ツモ！)$/)) throw new Error('つづく');
    if (await page.locator('.stage .actions button', { hasText: /^パス$/ }).count()) { await press(/^(ポン|チー)/); throw new Error('つづく'); }
    if (await press(/^ヒント$/)) await page.locator('.stage .mjhand .tile[data-s="ok"]').last().click({ timeout: 1000 });
    throw new Error('つづく');
  }).toPass({ timeout: 60000, intervals: [150] });
  await expect(said).toContainText(/流局しました|あがりました|振り込みました|ほかの人のあがり/);

  // ふつうの対局でも、4枚そろったときはカンの助言、流局が近いときはテンパイを守る助言が出る（配られる手を、決めておく）
  await open(page, 'mahjong');
  const start = (hand, few) => page.evaluate(([hand, few]) => {
    const G = NS_MJ4.Game.prototype, deal = (window.__deal ||= G.deal);
    G.deal = function () {   // 山の、はじめの13枚が自分の手になる
      const rest = NS_MAHJONG.makeWall(); for (const t of hand) rest.splice(rest.indexOf(t), 1);
      deal.call(this, [...hand, ...rest]); if (few) this.wall = this.wall.slice(0, 4 + ((4 - this.oya) % 4)); return this;
    };
    const lesson = NS_DMAHJONG.mahjong.chapters.flatMap((c) => c.lessons).find((l) => l.id === 'mahjong.rules4'), main = document.querySelector('#main');
    main.innerHTML = '<div class="shell"><div id="h"></div></div>';
    const r = new NS_LESSON.LessonRunner(lesson, document.querySelector('#h'), {}); r.pos = lesson.steps.length - 1; r.render();
  }, [hand, few]);
  await start('z5 z5 z5 z5 m2 m3 m4 p2 p3 p4 s6 s7 s9'.split(' '), false);
  await expect(coach).toContainText('白のカンが、おすすめです', { timeout: 30000 });
  await page.getByRole('button', { name: '暗槓（白）' }).click();
  await expect(page.locator('.stage .mjhand .tile').first()).toBeVisible();
  await start('m1 m2 m3 m5 m6 m7 p3 p4 p5 s7 s8 z5 z5'.split(' '), true);
  await expect(coach).toContainText('テンパイを守れます', { timeout: 30000 });
});

test('Players who have called: the yaku is read, safe tiles are tapped, the real hand is shown, and every discard is reviewed in the practice game', async ({ page }) => {
  const tile = (t) => page.locator(`.mr__hand .tile[data-t="${t}"]`).first(), said = page.locator('.stage .feedback'), choice = (t) => page.locator('.stage .choice', { hasText: t }), ok = page.getByRole('button', { name: 'わかった' }), truth = page.locator('.stage .fr__truth');
  // 鳴いた組と捨て牌から、役を読む。解くと、その人の本当の手が出る
  await open(page, 'mahjong/mahjong.fuuro-yaku');
  await ok.click();
  await expect(page.locator('.stage .fr__li')).toHaveCount(4);
  await ok.click(); await ok.click();
  await expect(page.locator('.stage .mr__row[data-r]')).toHaveCount(1);
  await expect(truth).toHaveCount(0);
  await choice('タンヤオ').click();
  await expect(said).toContainText('發が入っています');
  await choice('役牌').click();
  await expect(said).toContainText('その通り');
  await expect(truth).toContainText('3筒・6筒待ちのテンパイでした');
  await expect(truth.locator('.tile')).toHaveCount(4);

  // 現物と、いま通った牌：ちがう牌には、当たる形を見せる。解くと、当たりやすさの数字が出る
  await open(page, 'mahjong/mahjong.fuuro-genbutsu');
  await ok.click();
  await tile('p8').click();
  await expect(said).toContainText('8筒は、100％安全ではありません');
  await expect(said).toContainText('下家の捨て牌に、8筒はありません');
  await tile('m5').click();
  await expect(said).toContainText('その通り');
  await expect(page.locator('.mr .is-proof')).toHaveCount(1);
  await expect(page.locator('.mr__hand .mr__p')).toHaveCount(14);

  // ホンイツ：危ない牌を、ぜんぶ選ぶ
  await open(page, 'mahjong/mahjong.fuuro-iro');
  await ok.click();
  await tile('m5').click();
  await expect(said).toContainText('5萬は、当たりにくい牌です');
  await expect(said).toContainText('索子と字牌を集めているので');
  await tile('s4').click();
  await expect(said).toContainText('あと1種類');
  await tile('s6').click();
  await expect(said).toContainText('その通り');

  // 押すか、降りるか：打ってみた結果の表が出る
  await open(page, 'mahjong/mahjong.fuuro-kimeru');
  await ok.click();
  await choice('降りる').click();
  await expect(said).toContainText('相手は安い手です');
  await choice('押す').click();
  await expect(page.locator('.stage .feedback .nk__sim')).toContainText('1局の');

  // 鳴いた人がいるところから打つ：ヒントは安全な牌をすすめて、切るたびに講評が出る
  await open(page, 'mahjong/mahjong.fuuro-game');
  await ok.click();
  await expect(page.locator('.stage')).toContainText('切る牌を選んでください。');
  await expect(page.locator('.stage .mjhand .tile[data-s="safe"]').first()).toBeVisible();
  await page.getByRole('button', { name: 'ヒント' }).click();
  await expect(page.locator('.stage .coach')).toContainText('100%当たりません');
  await page.locator('.stage .mjhand .tile[data-s="ok"]').last().click();
  await expect(page.locator('.stage .coach')).toContainText(/100%当たりません/);
});

test('Yaku problems show the hand in groups with its han, and the yaku guide follows the hand in a game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const said = page.locator('.stage .feedback'), next = () => page.getByRole('button', { name: '次へ' }).click();
  const tile = (t) => page.locator(`.mr__hand .tile[data-t="${t}"]`).first(), choice = (t) => page.locator('.stage .choice', { hasText: t }).first();
  await open(page, 'mahjong/mahjong.yk-tanyao');
  await expect(page.locator('.yk__big .yk__g')).toHaveCount(5);
  await page.getByRole('button', { name: 'わかった' }).click();
  await tile('m5').click();            // まちがい：あと何枚になるかと、いちばん近い形が出る。答えは言わない
  await expect(said).toContainText('5萬を切ると、タンヤオから遠くなります');
  await expect(said).toContainText('あと2枚');
  await expect(said).not.toContainText('9筒');
  await expect(said.locator('.tile--need')).toHaveCount(2);
  await tile('p9').click();
  await expect(said).toContainText('その通り');
  await expect(said.locator('.tile--need')).toHaveCount(1);
  await next();
  await choice('1萬').click();         // 同じ待ちでも、1萬ではタンヤオがつかない
  await expect(said).toContainText('1萬が入っています');
  await expect(said).toContainText('あがれません');
  await choice('4萬').click();
  await expect(said.locator('.yk__t .on')).toContainText('1翻');

  await open(page, 'mahjong/mahjong.yk-yakuhai');
  await page.getByRole('button', { name: 'わかった' }).click();
  await tile('z3').click();
  await expect(said).toContainText('西は、いまのあなたの役牌ではありません');
  for (const t of ['z1', 'z2', 'z5', 'z7']) await tile(t).click();
  await expect(said).toContainText('そろいました');

  await open(page, 'mahjong/mahjong.yk-han');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'わかった' }).click();
  await choice('3翻').click();
  await expect(said).toContainText('3翻では、ありません');
  await choice('2翻').click();
  await expect(said.locator('.yk__t')).toContainText('リーチ');
  await expect(said.locator('.yk__t .on')).toContainText('2翻');

  // 4人打ちの「役ナビ」：近い役と、あと何枚か。押すと、めざす形と使わない牌が出る
  await open(page, 'mahjong/mahjong.yk-game');
  await page.getByRole('button', { name: 'わかった' }).click();
  const navi = page.locator('.yknavi__b');
  await expect(navi).toHaveCount(4, { timeout: 15000 });
  await expect(navi.first()).toContainText('リーチ');
  await expect(page.locator('.yknavi__d')).toHaveCount(0);
  await navi.nth(1).click();
  await expect(navi.and(page.locator('[aria-pressed="true"]'))).toHaveCount(1);
  await expect(page.locator('.yknavi__d .yk__g')).not.toHaveCount(0);
  // 引いた牌まで数えているか：めざす形に使う牌と、使わない牌を合わせると、手の14枚になる
  await expect(page.locator('.stage .mjhand .tile')).toHaveCount(14);
  const counted = page.locator('.yknavi__d .yk__shape .tile:not(.tile--need), .yknavi__x .tile');
  await expect(counted).toHaveCount(14);
  // 左右の人が鳴いても、捨て牌が卓の外にはみ出さない
  const out = await page.evaluate(() => {
    for (const side of ['left', 'right']) document.querySelector(`.mjseat--${side} .mjmelds`).innerHTML = '<span class="mjmeld"><span class="tile tile--mini"></span><span class="tile tile--mini"></span><span class="tile tile--mini"></span></span>'.repeat(3);
    const box = (x) => x.getBoundingClientRect(), t = box(document.querySelector('.mjtable'));
    return [...document.querySelectorAll('.mjrwrap, .mjbacks, .mjmeld')].filter((x) => box(x).width && (box(x).left < t.left - 1 || box(x).right > t.right + 1)).length + Math.max(0, document.documentElement.scrollWidth - innerWidth);
  });
  expect(out).toBe(0);
  await page.locator('.stage .mjhand .tile:not([disabled])').last().click();
  await expect(counted).toHaveCount(13);
  await expect(page.locator('.stage .coach')).not.toBeEmpty();
  await expect(page.locator('.stage .mjhand .tile:not([disabled])')).toHaveCount(14, { timeout: 15000 });   // 次の自分の番
  await expect(counted).toHaveCount(14);
});

test('What to discard: lone tiles are tapped, a wrong discard says what is lost, seen tiles are subtracted, and the block guide follows the hand in a game', async ({ page }) => {
  const said = page.locator('.stage .feedback'), tile = (t) => page.locator(`.stage .tile[data-t="${t}"]:not([disabled])`).first(), button = (name) => page.locator('.stage').getByRole('button', { name, exact: true }), choice = (text) => page.locator('.stage .choice', { hasText: text });
  const names = page.locator('.stage .feedback .kr__g small');

  // ひとりの牌を、全部タップする → かたまりに分けた形が出る
  await open(page, 'mahjong/mahjong.kiru-wakeru/4');
  await tile('m6').click();
  await expect(said).toContainText('6萬は、つながっています');
  await expect(said).toContainText('456萬の組の1枚です。');
  await tile('m9').click();
  await expect(said).toContainText('ほかにもあります');
  await tile('z2').click();
  await expect(said).toContainText('そろいました');
  await expect(names).toHaveText(['組', 'ひとり', '組', '頭', 'タネ', 'タネ', 'ひとり']);

  // 1枚切る：1回目のまちがいでは、答えの牌を言わない。2回まちがえると「答えを見る」が出る
  await open(page, 'mahjong/mahjong.kiru-muttsu/2');
  await tile('m6').click();
  await expect(said).toContainText('6萬を切ると、手が進む牌は12枚です');
  await expect(said).toContainText('67萬は、5萬か8萬が来れば組になる、両面のタネです。');
  await expect(said).not.toContainText(/[89]索/);
  await expect(button('答えを見る')).toHaveCount(0);
  await tile('p3').click();
  await expect(said).toContainText('テンパイが1歩遠くなります');
  await expect(said).toContainText('3筒は、もうできている組（345筒）の1枚です。');
  await button('答えを見る').click();
  await expect(said).toContainText('答えは「8索・9索」です');
  await tile('s9').click();
  await expect(said).toContainText('その通り');
  await expect(said).toContainText('手が進む牌は、残り16枚');
  await expect(page.locator('.kr__a i')).toHaveText(['×4', '×4', '×4', '×4']);
  await expect(page.locator('.kr__t tbody tr.on')).toContainText('8索・9索');
  await expect(page.locator('.kr__t tbody tr', { hasText: '3筒' })).toContainText('1歩遠い');
  await expect(page.locator('.mjhand .tile')).toHaveCount(13);

  // 場に見えている牌は、引いて数える → かたまりの数 → 枚数が同じなら、高くなるほう
  await open(page, 'mahjong/mahjong.kiru-nokori/2');
  await choice('8枚').click();
  await expect(said).toContainText('8枚では、ありません');
  await choice('5枚').click();
  await expect(said).toContainText('その通り');
  await expect(page.locator('.kr__a i')).toHaveText(['×2', '×3']);
  await open(page, 'mahjong/mahjong.kiru-itsutsu/3');
  await choice('5つ').click();
  await expect(said).toContainText('もう一度、数えてみましょう');
  await choice('6つ').click();
  await expect(said).toContainText('組が2つ、タネが3つ、頭が1つで、6つ。');
  await open(page, 'mahjong/mahjong.kiru-takai/2');
  await tile('m3').click();
  await expect(said).toContainText('枚数は同じですが、もっと高くなる切り方があります');
  await tile('p1').click();
  await expect(said).toContainText('その通り');
  await expect(page.locator('.kr__t tbody tr.on')).toContainText('2.3翻');

  // 対局：かたまりナビは、手の牌を全部、かたまりに分けて出す。1枚切るたびに数え直す。まちがえると、コーチが理由と、レッスンへのリンクを出す
  const stage = page.locator('.stage'), hand = page.locator('.mjhand .tile[data-i]:not([disabled])'), navi = page.locator('.yknavi');
  await open(page, 'mahjong/mahjong.kiru-game/2');
  await expect(hand).toHaveCount(14, { timeout: 20000 });
  const check = async () => {
    const [shown, tiles, n] = await page.evaluate(() => [document.querySelectorAll('.yknavi .tile').length, [...document.querySelectorAll('.mjhand .tile[data-i]')].map((x) => x.dataset.t), Number(document.querySelector('.krnavi__n').textContent.replace('つ', ''))]);
    const want = await page.evaluate((t) => NS_COACH.kiruSplit(t).filter((b) => b.kind !== 'one').length, tiles);
    expect([shown, n]).toEqual([tiles.length, want]);
  };
  await check();
  await expect(navi).toContainText('かたまりナビ');
  // いちばん悪い切り方をすると、コーチが、この章のレッスンをすすめる
  const worst = await page.evaluate(() => { const t = [...document.querySelectorAll('.mjhand .tile[data-i]')].map((x) => x.dataset.t), rows = NS_COACH.ukeire(t, 4); return rows[rows.length - 1].tile; });
  await tile(worst).click();
  await expect(stage.locator('a[href*="mahjong.kiru-"]').first()).toBeVisible({ timeout: 20000 });
  await expect(hand).toHaveCount(14, { timeout: 30000 });
  await check();
  await open(page, 'mahjong/mahjong.kiru-game/3');
  await expect(hand).toHaveCount(14, { timeout: 20000 });
  await expect(navi).toHaveCount(0);
});

test('A wrong move in a Go life-and-death problem is played out on the board, then the position comes back', async ({ page }) => {
  const said = page.locator('.stage .feedback'), info = page.locator('.gl__info'), eyes = page.locator('.goban text', { hasText: '眼' }), stones = page.locator('.goban circle[r="46.5"]');
  // 'ca' は、左から3・上から1の点（9路盤）
  const at = (m) => page.locator(`.goban .gp[data-sq="${(m.charCodeAt(1) - 97) * 9 + m.charCodeAt(0) - 97}"]`);

  await open(page, 'go/go.iki-san');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(stones).toHaveCount(16);
  await at('af').click();
  await expect(said).toContainText('黒は、取られてしまいました', { timeout: 15000 });
  await expect(info).toHaveText('黒は、ぜんぶ取られました。');
  await at('ad').click();                 // 盤のタップで、もとの形に戻る
  await expect(stones).toHaveCount(16);
  await at('ae').click();
  await expect(said).toContainText('その通り');
  await expect(eyes).toHaveCount(2);

  await open(page, 'go/go.iki-mittsu');
  await page.getByRole('button', { name: 'わかった' }).click();
  await page.locator('.stage .choice', { hasText: 'もう助からない' }).click();
  await expect(said).toContainText('白が先に打っても、黒は生きました');
  await page.locator('.stage .choice', { hasText: 'もう生きている' }).click();
  await expect(said).toContainText('その通り');

  await open(page, 'go/go.iki-saigo');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('eb').click();
  await expect(info).toHaveText('黒の番です。');   // 白が応えたあと、黒の番に戻る
  await expect(page.locator('.goban text', { hasText: '2' })).toHaveCount(1);
  await at('ga').click();
  await expect(said).toContainText('黒が生きました');
  await expect(eyes).toHaveCount(2);
});

test('Go capture races: liberties are marked, wrong moves play out on the board, several races share a board, and the coach reads the race in a game', async ({ page }) => {
  const said = page.locator('.stage .feedback'), info = page.locator('.gl__info'), stones = page.locator('.goban circle[r="46.5"]'), button = (name) => page.locator('.stage').getByRole('button', { name, exact: true }), choice = (text) => page.locator('.stage .choice', { hasText: text });
  const at = (m) => page.locator(`.goban .gp[data-sq="${(m.charCodeAt(1) - 97) * 9 + m.charCodeAt(0) - 97}"]`), dots = (fill) => page.locator(`.goban g > circle[r="19"][fill="${fill}"]`), rings = page.locator('.goban g > circle[r="38"]');

  // 自分の呼吸点に打つと、先に取られるところまで盤で見せる → ヒントで、呼吸点に丸 → 白の呼吸点をつめて正解
  await open(page, 'go/go.seme-soto');
  await expect(dots('#15181b')).toHaveCount(3);
  await expect(dots('#ffffff')).toHaveCount(3);
  await button('わかった').click();
  const before = await stones.count();
  await at('be').click();
  await expect(said).toContainText('黒が、先に取られました', { timeout: 15000 });
  await expect(said).toContainText('そこは、黒の呼吸点です。自分で、1つへらしてしまいました。');
  await expect(info).toHaveText('黒は、ぜんぶ取られました。');
  await button('もう一度').click();
  await expect(stones).toHaveCount(before);
  await button('ヒント').click();
  await expect(dots('#ffffff')).toHaveCount(2);
  await expect(info).toHaveText('呼吸点：黒 2・白 2');
  await expect(page.locator('.goban path[stroke-width="7"]')).toHaveCount(2);   // ヒントのあとも、△の印は残る
  await at('da').click();
  await expect(said).toContainText('その通り');
  await expect(info).toHaveText('呼吸点：黒 2・白 1');

  // 数をくらべる → 結果を選ぶ。まちがえると、実際に打って見せる。セキは「白の勝ち」でもない
  await open(page, 'go/go.seme-kazoe/4');
  await choice('同じ').click();
  await expect(said).toContainText('おしい');
  await choice('黒が多い').click();
  await expect(said).toContainText('黒の呼吸点は4つ、白は3つです。');
  await expect(dots('#15181b')).toHaveCount(4);
  await open(page, 'go/go.seme-seki/2');
  await choice('白の勝ち').click();
  await expect(said).toContainText('白が先に打っても、黒が先に取りました', { timeout: 15000 });
  await button('もとの形に戻す').click();
  await choice('どちらも取れない').click();
  await expect(said).toContainText('その通り');
  await expect(info).toHaveText('呼吸点：黒 2・白 2');
  await expect(page.locator('.goban g > circle[r="19"] + path[fill="#15181b"]')).toHaveCount(2);   // 共通の呼吸点は、半分ずつの丸

  // 攻め合いが2つある盤：印の点だけに打てる。決まっているほうに打つと、もう片方の黒が取られる
  const tap = async (m) => { await at(m).click(); if (await page.evaluate(() => NS_GOBOARD.confirmOn())) await at(m).click(); };
  await open(page, 'go/go.seme-dore/2');
  await tap('fg');
  await expect(said).toContainText('印のついた点から選んでください');
  await button('ヒント').click();
  await expect(rings).toHaveCount(3);              // A・B・C の点は、文字のまわりの輪
  await tap('ea');
  await expect(said).toContainText('△の黒が、先に取られました', { timeout: 15000 });
  await expect(said).toContainText('□の攻め合いは、黒3つ・白2つで、もう黒の勝ちでした。');
  await button('もう一度').click();
  await tap('fi');
  await expect(said).toContainText('その通り');

  // 白を取るまで、自分で打つ。1手ごとに、呼吸点の数が出る
  await open(page, 'go/go.seme-saigo/3');
  await expect(info).toHaveText('黒の番です。呼吸点：黒 1・白 2');
  await button('ヒント').click();
  await expect(said).toContainText('まず、のびて、黒の数をふやします。');
  for (let k = 0; k < 6 && !(await said.filter({ hasText: '白を、ぜんぶ取りました' }).count()); k++) {
    await expect(info).toContainText('黒の番です。', { timeout: 10000 });
    if (k === 1) { await button('ヒント').click(); await expect(said).toContainText('白の呼吸点をつめます。'); }
    const m = await page.evaluate(() => { const s = NS_DGO_SEME.lessons.find((l) => l.id === 'go.seme-saigo').steps[2]; let q = s.tree; const has = (m) => !document.querySelector(`.goban .gp[data-sq="${(m.charCodeAt(1) - 97) * 9 + m.charCodeAt(0) - 97}"] .gp__ghost`); for (;;) { const hit = Object.entries(q.good).find(([m, v]) => has(m) && v); if (!hit) return Object.keys(q.good)[0]; q = hit[1][1]; } });
    await at(m).click();
    await page.waitForTimeout(900);
  }
  await expect(said).toContainText('白を、ぜんぶ取りました');

  // 攻め合いから始まる碁：コーチが、攻め合いを読んで教える
  const stage = page.locator('.stage'), mine = () => expect(stage).toContainText(/あなたの番です。|注意：/, { timeout: 40000 });
  await open(page, 'go/go.seme-jissen/2');
  await expect(stage).toContainText('△の攻め合い　呼吸点：黒 3・白 3');
  await expect(page.locator('.goban path[stroke-width="7"]')).toHaveCount(2);   // △の印
  await tap('ef');
  await expect(stage).toContainText('その前に、急ぐ攻め合いがありました。', { timeout: 40000 });
  await mine();
  await expect(stage).toContainText('△の攻め合い　呼吸点：黒 2・白 3');           // 相手は、先につめてくる
  await button('1手もどす').click();
  await expect(stage).toContainText('△の攻め合い　呼吸点：黒 3・白 3');
  await tap('fa');
  await expect(stage).toContainText('攻め合いに勝つ手です。', { timeout: 40000 });
  await expect(stage).toContainText('△の攻め合い　呼吸点：黒 3・白 2');
  await mine();
  await tap('fb');
  await expect(stage).toContainText('もう勝っている攻め合いに、手を入れました。', { timeout: 40000 });
  await mine();
  await tap('fc');
  await expect(stage).toContainText('攻め合いは、黒の勝ちです。', { timeout: 40000 });
  await expect(stage).toContainText('アゲハマ：黒 6個');
  await expect(page.locator('.goban path[stroke-width="7"]')).toHaveCount(0);
});

test('Go endgame problems count the loss on the board, captured stones are filled in, and a nearly finished game can be played out', async ({ page }) => {
  const said = page.locator('.stage .feedback'), info = page.locator('.gl__info'), stones = page.locator('.goban circle[r="46.5"]'), lands = page.locator('.goban rect[width="34"]');
  const button = (name) => page.locator('.stage').getByRole('button', { name, exact: true }), choice = (text) => page.locator('.stage .choice', { hasText: text });
  const at = (m, n = 7) => page.locator(`.goban .gp[data-sq="${(m.charCodeAt(1) - 97) * n + m.charCodeAt(0) - 97}"]`);

  // 地を、かたまりごとに選ぶ
  await open(page, 'go/go.owari-ji');
  await button('わかった').click();
  await at('dd').click();
  await expect(said).toContainText('白の地です');
  await at('gc').click();
  await expect(said).toContainText('ほかにもあります');
  await at('ae').click();
  await expect(said).toContainText('全部見つかりました');
  await expect(lands).toHaveCount(11);

  // すき間をあけたままにすると、白が入ってくる手順と、何目の損かが出る。もとの盤に戻って、やり直せる
  await open(page, 'go/go.owari-kyoukai');
  await button('わかった').click();
  await expect(stones).toHaveCount(31);
  await at('aa').click();
  await expect(said).toContainText('9目の損です', { timeout: 20000 });
  await expect(info).toContainText('取った石 2個');
  await button('もう一度').click();
  await expect(stones).toHaveCount(31);
  await at('cf').click();
  await expect(said).toContainText('その通り');
  await expect(info).toHaveText('黒：地 10目 ／ 白：地 7目');

  // もう終わり？：終わっている盤と、まだ打つ所のある盤
  await open(page, 'go/go.owari-mada');
  await button('わかった').click();
  await choice('まだ打つ所がある').click();
  await expect(said).toContainText('もう、打つ所はありません');
  await choice('もう終わり').click();
  await expect(said).toContainText('その通り');
  await button('次へ').click();
  await choice('もう終わり').click();
  await button('早送り').click();
  await expect(said).toContainText('8目の損です');
  await button('もう一度').click();
  await choice('まだ打つ所がある').click();
  await expect(page.locator('.stage')).toContainText('では、黒は、どこに打ちますか');
  await at('bc').click();
  await expect(said).toContainText('その通り');

  // 取った石を、相手の地にうめる
  await open(page, 'go/go.owari-agehama');
  await button('わかった').click();
  const before = await stones.count();
  await choice(/^9目$/).click();
  await expect(said).toContainText('12−3＝9目');
  await expect(stones).toHaveCount(before + 3, { timeout: 10000 });

  // もうすぐ終わりの碁：「もう終わり？」で残りを聞き、大きい所から打って、数えるところまで
  await open(page, 'go/go.owari-shiage');
  await button('わかった').click();
  await button('もう終わり？').click();
  await expect(said).toContainText('まだ、打つ所があります', { timeout: 30000 });
  await expect(said).toContainText('3か所');
  const put = async (i) => { const g = page.locator(`.goban .gp[data-sq="${i}"]`); await g.click(); if (await page.evaluate(() => NS_GOBOARD.confirmOn())) await g.click(); };
  await put(53);
  await expect(page.locator('.stage')).toContainText('いちばん大きい所です', { timeout: 30000 });   // コーチが、目数で見てほめる
  /** 保存された手順から、いまの局面と、いちばん良い手を求める */
  const next = () => page.evaluate(() => {
    const G = NS_GO, cfg = NS_PLAY.GO_SETUPS.owari9, sv = JSON.parse(localStorage.getItem('bangi.go.save.owari9') || 'null');
    let st = { n: 9, s: G.parse(cfg.setup.split('/')).s, turn: 'X', ko: -1, caps: { ...cfg.caps }, passes: 0, moves: 0, last: -1 };
    for (const m of sv?.moves || []) st = G.apply(st, m.i);
    return { turn: st.turn, moves: st.moves, move: st.turn === 'X' ? G.endgameMove(st, G.endgame(st, G.ownership({ n: 9, s: st.s, turn: 'X', playouts: 300, timeMs: 2000 }))) : null };
  });
  const over = page.locator('.stage .feedback', { hasText: 'どちらの勝ちでしょう' });
  for (let k = 0, seen = 0; k < 30 && !(await over.count()); k++) {
    await expect.poll(async () => (await over.count()) > 0 || (await next()).turn === 'X' && (await next()).moves > seen, { timeout: 30000 }).toBe(true);
    if (await over.count()) break;
    const { move, moves } = await next();
    seen = moves;
    if (move < 0) await button('パス').click(); else await put(move);
    await page.waitForTimeout(400);
  }
  await expect(over).toHaveCount(1, { timeout: 30000 });
  await expect(lands).toHaveCount(0);              // 予想の前は、地の印を出さない
  await button('黒の勝ち').click();
  await expect(said).toContainText('予想どおりです');
  await expect(said).toContainText('黒の2目半勝ち');
  await button('この結果で終える').click();
  await expect(said).toContainText('勝ちました');
});

test('Go full-board openings: the first mistake gives only a reason, the second shows where White goes, and the first twenty moves are checked', async ({ page }) => {
  const said = page.locator('.stage .feedback'), button = (name) => page.locator('.stage').getByRole('button', { name, exact: true }), stones = page.locator('.goban circle[r="46.5"]'), slow = { timeout: 15000 };
  const at = (x, y) => page.locator(`.goban .gp[data-sq="${(y - 1) * 19 + x - 1}"]`), confirm = (v) => page.evaluate((v) => NS_SETTINGS.settings.set('goConfirm', v), v), triangles = page.locator('.goban path[stroke-width="7"]');

  // 1回目のまちがいは、理由だけ（白がどこに打つかは見せない）。2回目は、白の手を盤で見せて、「答えを見る」も出る
  await open(page, 'go/go.fu-shimari');
  await confirm(false);
  await button('わかった').click();
  await expect(stones).toHaveCount(1);
  await at(3, 14).click();
  await expect(said).toContainText('そちらは、△の石が3線で、もう低くまもっています');
  await expect(said).toContainText('このままだと、白に先に近づかれて、固められなくなります。');
  await page.waitForTimeout(1300);
  await expect(stones).toHaveCount(2);
  await expect(button('答えを見る')).toHaveCount(0);
  await button('もう一度').click();
  await expect(stones).toHaveCount(1);
  await at(8, 11).click();
  await expect(said).toContainText('白に、先に近づかれました（カカリ）', slow);
  await expect(stones).toHaveCount(3);
  await button('もう一度').click();
  await button('答えを見る').click();
  await expect(page.locator('.goban circle[r="24"]')).toHaveCount(4);   // 条件に合う点は、全部正解
  await at(6, 17).click();
  await expect(said).toContainText('その通り');
  await expect(button('次へ')).toBeVisible();

  // 答えの形に近い手は、まちがいに数えない。仮置き（2回タップ）でも打てる
  await open(page, 'go/go.fu-hiraki/2');
  await confirm(true);
  await at(9, 16).click();
  await expect(stones).toHaveCount(4);
  await at(9, 16).click();
  await expect(said).toContainText('おしい手です');
  await button('もう一度').click();
  await confirm(false);
  await at(13, 17).click();
  await expect(said).toContainText('白が、あいだに入ってきました（打ち込み・うちこみ）', slow);   // 答えの点ではないので、1回目から見せる
  await button('もう一度').click();
  await at(9, 17).click();
  await expect(said).toContainText('2間ビラキです');

  // 盤の全体で考える問題：はじめは印がなく、正しい場所の近くに打つと、その石に△がつく。とばしたあとに白の手が出ない
  await open(page, 'go/go.fu-kyuba/4');
  await expect(triangles).toHaveCount(0);
  await at(12, 10).click();
  await expect(said).toContainText('すわる場所のない石が、そのままです。打った所は中央です。');
  await button('もう一度').click();
  await at(4, 6).click();
  await expect(said).toContainText('せますぎます。もう少し、広くひらけます。');
  await button('もう一度').click();
  await at(17, 9).click();
  await expect(said).toContainText('△の石は、すわる場所がありません', slow);
  await expect(triangles).toHaveCount(1);
  await button('もう一度').click();
  await at(3, 8).click();
  await expect(said).toContainText('その通り');
  // 文字の印は、広い盤では大きく出る
  await open(page, 'go/go.fu-nani/4');
  await expect(page.locator('.goban text[font-size="88"]')).toHaveCount(3);

  // はじめの20手：相手は空いている隅から打つ。コーチは、布石のきまりで見る。20手たつと、5つの仕事を点検して、続きも打てる
  await open(page, 'go/go.fu-play');
  await button('わかった').click();
  const stage = page.locator('.stage'), save = () => page.evaluate(() => JSON.parse(localStorage.getItem('bangi.go.save.fuseki19') || '{"moves":[]}').moves.map((m) => m.i));
  await expect(stage).toContainText('まず、空いている隅の3線・4線に打ちましょう');
  await expect(stage.locator('select[data-hc]')).toHaveCount(0);
  await at(16, 4).click();
  await expect(stage).toContainText('空いている隅に打ちました', slow);
  await expect.poll(async () => (await save()).length, slow).toBe(2);
  expect(await page.evaluate((i) => { const c = NS_GO.cornerOf(19, i); return c.q !== 1 && Math.min(c.u, c.v) >= 3 && Math.max(c.u, c.v) <= 5; }, (await save())[1])).toBe(true);
  await at(10, 10).click();
  await expect(stage).toContainText('まだ、空いている隅があります', slow);
  await expect(stage.locator('a[href="#/go/go.fu-nani"]').first()).toBeAttached();
  await expect.poll(async () => (await save()).length, slow).toBe(4);
  await button('1手もどす').click();
  await expect.poll(async () => (await save()).length, slow).toBe(2);
  const good = async () => {   // いまの局面で、いちばん大きい手（なければ、空いている4線の点）
    const i = await page.evaluate((list) => { const G = NS_GO; let st = { n: 19, s: '.'.repeat(361), turn: 'X', ko: -1, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 }; for (const m of list) st = G.apply(st, m); return G.fuseki(st)[0]?.i ?? [...st.s].findIndex((c, q) => c === '.' && Math.min(G.cornerOf(19, q).u, G.cornerOf(19, q).v) === 4 && !G.play(st.s, 19, q, 'X', st.ko).illegal); }, await save());
    await at((i % 19) + 1, ((i / 19) | 0) + 1).click();
  };
  for (let k = 2; k < 20; k += 2) {
    await good();
    if (k < 18) await expect.poll(async () => (await save()).length, { timeout: 40000 }).toBe(k + 2);
  }
  await expect(page.locator('.tenlist li')).toHaveCount(5, { timeout: 40000 });
  await expect(page.locator('.tenlist li').first()).toHaveText('空いている隅に、2回 打った');
  await button('このまま続きを打つ').click();
  await expect(stage).toContainText('あなたの番です');
  await expect.poll(async () => (await save()).length, slow).toBe(20);
  await open(page, 'go/go.fu-play');
  await button('わかった').click();
  await button('続きから打つ').click();
  await expect(stage).toContainText('前回の続きです。あなたの番です。');
  await good();
  await expect.poll(async () => (await save()).length, { timeout: 40000 }).toBe(22);
  await expect(page.locator('.tenlist')).toHaveCount(0);   // 点検は、もう出ない
});

test('Go ko fights: the ko cannot be retaken at once, a small threat is ignored on the board, and the last game is won by winning the ko', async ({ page }) => {
  const stage = page.locator('.stage'), said = stage.locator('.feedback'), button = (name) => stage.getByRole('button', { name, exact: true }), slow = { timeout: 20000 };
  const at = (x, y) => page.locator(`.goban .gp[data-sq="${(y - 1) * 9 + x - 1}"]`), confirm = (v) => page.evaluate((v) => NS_SETTINGS.settings.set('goConfirm', v), v);
  const stones = page.locator('.goban circle[r="46.5"]'), triangles = page.locator('.goban path[stroke-width="7"]');

  // 取られたばかりのコウには、すぐに打てない。まちがいには数えず、理由だけを言う
  await open(page, 'go/go.kou-zai/2');
  await confirm(false);
  await expect(stage).toContainText('白がコウを取ったばかりです。黒は、すぐには取り返せません。');
  const first = await stones.count();
  await at(7, 2).click();
  await expect(said).toContainText('先に、ほかの所に1手打ちます');
  await expect(stones).toHaveCount(first);
  await at(5, 5).click();
  await expect(said).toContainText('色のうすい所は、この問題では使いません');

  // 1回目のまちがいは、理由と、白の1手だけ。2回目は、どうなるかを最後まで見せて、「答えを見る」も出る
  await at(2, 1).click();
  await expect(said).toContainText('つぎに取れるのは、白石1個だけです。白は受けずに、コウを終わらせます。');
  await expect(said).toContainText('白が、コウを終わらせました。', slow);
  await expect(stones).toHaveCount(first - 1);   // 黒の1手と白の1手で、黒石3個が取られた
  await button('もう一度').click();
  await expect(stones).toHaveCount(first);
  await expect(button('答えを見る')).toHaveCount(0);
  await at(1, 2).click();
  await expect(said).toContainText(/黒石3個を取られました。|白石1個を取りました。/, slow);
  await button('もう一度').click();
  await button('答えを見る').click();
  await expect(said).toContainText('答えは、緑の点です');

  // コウ材を打つ → 白が受ける → コウを取る → 白はコウ材がない → コウを終わらせる
  await at(9, 7).click();
  await expect(said).toContainText('白が、受けました。', slow);
  await at(7, 2).click();
  await expect(said).toContainText('白は、もうコウ材がありません。', slow);
  await at(7, 1).click();
  await expect(said).toContainText('コウに勝ちました', slow);
  await expect(button('終える')).toBeVisible();

  // 勝てるけれど、分かりにくい手は、まちがいに数えない。仮置き（2回タップ）でも打てる
  await open(page, 'go/go.kou-ukeru/3');
  await confirm(true);
  const two = await stones.count();
  await at(7, 3).click();
  await expect(stones).toHaveCount(two);
  await at(7, 3).click();
  await expect(said).toContainText('それでも、コウには勝てます');
  await button('もう一度').click();
  await confirm(false);
  await at(9, 1).click();
  await expect(said).toContainText('その通り', slow);

  // コウのある9路盤：盤の下に、コウの大きさとコウ材の数。相手もコーチも、最後まで読んで打つ
  await open(page, 'go/go.kou-play');
  await button('わかった').click();
  await expect(stage).toContainText('大きいコウ材：黒 1つ・白 1つ');
  await expect(triangles).toHaveCount(3);
  await expect(stage.locator('select[data-hc]')).toHaveCount(0);
  /** いまの局面で、正しい手（good）・まちがいの手（bad）・コウ争いの途中か（live） */
  const now = () => page.evaluate(() => {
    const G = NS_GO, C = NS_PLAY.GO_SETUPS.kou9, sv = JSON.parse(localStorage.getItem('bangi.go.save.kou9') || 'null'), B = C.boards[sv ? sv.no : NS_SETTINGS.settings.get('go.kou9.next') || 0], s = B.setup.split('/').join(''), ko0 = B.ko ? (B.ko[1] - 1) * 9 + B.ko[0] - 1 : -1;
    let st = { n: 9, s, turn: 'X', ko: ko0, caps: { X: 0, O: 0 }, passes: 0, moves: 0, last: -1 };
    for (const m of sv ? sv.moves : []) st = G.apply(st, m.i);
    const R = NS_KOU.whole(9, s, C.kou), x = { s: st.s, ko: st.ko, turn: st.turn }, k = R.koIsle({ s, ko: ko0, turn: 'X' }), live = !R.settled(x, k), r = live && st.turn === 'X' ? R.right(x, k) : null;
    return { moves: st.moves, turn: st.turn, live, why: r?.why, good: r?.right[0], bad: r?.list.filter((v) => v.i >= 0 && !r.right.includes(v.i) && !r.near.includes(v.i)).at(-1)?.i };
  });
  const mine = async (moves) => { await expect.poll(async () => { const p = await now(); return p.turn === 'X' ? p.moves : -1; }, slow).toBe(moves); await expect(stage).not.toContainText('相手が考えています'); return now(); }, tap = (i) => page.locator(`.goban .gp[data-sq="${i}"]`).click();
  let p = await now();
  expect(p.why).toBe('take');
  await tap(p.bad);
  await expect(stage).toContainText('先に、コウを取るところでした。', slow);
  await expect(stage.locator('a[href="#/go/go.kou-saki"]').first()).toBeAttached();
  await mine(2);
  await button('1手もどす').click();
  await expect.poll(async () => (await now()).moves).toBe(0);
  await tap((await now()).good);
  p = await mine(2);
  expect(p.why).toBe('guard');
  // パスは、一度たしかめる。ヒントは、1回目は言葉だけ、もう一度押すと場所が出る
  await button('パス').click();
  await expect(said).toContainText('まだ、コウ争いが続いています');
  await button('打ち続ける').click();
  await button('もう終わり？').click();
  await expect(said).toContainText('コウ争いが、続いています');
  await button('ヒント').click();
  await expect(said).toContainText('いま、白が打った所を見ましょう。ほうっておくと、黒石');
  await button('ヒント').click();
  await expect(stage).toContainText('私なら', slow);
  // 途中でやめて、つづきから（つぎの局面の番号が変わっていても、とちゅうの局面にもどる）
  await page.evaluate(() => NS_SETTINGS.settings.set('go.kou9.next', 2));
  await open(page, 'go/go.kou-play');
  await button('わかった').click();
  await button('続きから打つ').click();
  for (let q = 0; q < 12 && p.live; q++) {
    await tap(p.good);
    await expect.poll(async () => { const z = await now(); return z.turn === 'X' && z.moves > p.moves; }, slow).toBe(true);
    await expect(stage).not.toContainText('相手が考えています', slow);
    p = await now();
  }
  await expect(stage).toContainText('コウ争いは、黒の勝ちです。');
  await expect(triangles).toHaveCount(0);
  for (let q = 0; q < 6 && !(await button('黒の勝ち').count()); q++) { await button('パス').click(); await expect(stage).not.toContainText('相手が考えています', slow); await page.waitForTimeout(400); }
  await button('黒の勝ち').click();
  await expect(said).toContainText('予想どおりです', slow);
  await button('この結果で終える').click();
  await expect(said).toContainText('勝ちました');
  await expect(said).toContainText('ちがう局面が出ます');
  expect(await page.evaluate(() => NS_SETTINGS.settings.get('go.kou9.next'))).toBe(1);
  // つぎの局面は、白がコウを取ったところから。すぐには取り返せない
  await button('もう一局').click();
  await expect(stage).toContainText('白が、コウを取ったところです（○）。');
  await expect(stage).toContainText('コウに勝つと：△の黒石3個が助かります');
  await expect(stage).toContainText('大きいコウ材：黒 1つ・白 0つ');
  p = await now();
  expect([p.moves, p.why]).toEqual([0, 'zai']);
  await at(2, 3).click();
  await expect(said).toContainText('取られた直後は、すぐには取り返せません');
  await tap(p.good);
  await expect(stage).toContainText('良いコウ材です', slow);
  expect((await mine(2)).why).toBe('take');
  // 3つ目の局面：白には、小さいコウ材もある。数えるのは、コウより大きいものだけ
  await page.evaluate(() => { localStorage.removeItem('bangi.go.save.kou9'); NS_SETTINGS.settings.set('go.kou9.next', 2); });
  await open(page, 'go/go.kou-play');
  await button('わかった').click();
  await expect(stage).toContainText('大きいコウ材：黒 1つ・白 1つ');
  expect(await page.evaluate(() => { const C = NS_PLAY.GO_SETUPS.kou9, s = C.boards[2].setup.split('/').join(''), R = NS_KOU.whole(9, s, C.kou), x = { s, ko: -1, turn: 'X' }; return new Set(R.threats(x, 'O', R.koIsle(x)).map((t) => t.isle)).size; })).toBe(2);
});

test('Chess forks: the knight is tried square by square, and a wrong move is answered on the board', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度' });
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click();
  const move = async (m) => { await at(m.slice(0, 2)); await at(m.slice(2)); };

  // 行けるマスを1つずつ押して調べる：取られるマス・届かないマス・答えのマス
  await open(page, 'chess/chess.waza-knight');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('g6');
  await expect(said).toContainText('2枚に届く');
  await expect(said).toContainText('f7 のポーンに取られてしまいます');
  await expect(piece('g6')).toHaveCount(1);       // ナイトが、そのマスへ動いて見える
  await at('f3');
  await expect(said).toContainText('届く駒はありません');
  await expect(page.locator('.stage .board text', { hasText: /^2$/ })).toHaveCount(2);   // 調べた g6 に「2」（もう1つは、盤の横の段の番号）
  await at('f7');
  await expect(said).toContainText('d8 のルークと h8 のルークに、同時に届きます');
  await page.getByRole('button', { name: '次へ' }).click();

  // まちがえると、黒に取られるところが見える。「もう一度」で戻って、正解 → 黒が逃げる → 残った駒を取る
  await move('f3d4');
  await expect(said).toContainText('その手のあと、黒の番です');
  await expect(said).toContainText('黒に取られました', { timeout: 15000 });
  await expect(piece('f3')).toHaveCount(0);
  await again.click();
  await expect(piece('f3')).toHaveCount(1);
  await expect(said).toBeHidden();
  await move('f3e5');
  await expect(said).toContainText('黒は、クイーンを逃がしました', { timeout: 15000 });
  await move('e5d3');
  await expect(said).toContainText('ビショップを、ただで取れました');

  // 条件に合う駒を全部タップする
  await open(page, 'chess/chess.waza-pin');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('d8');
  await expect(said).toContainText('そのクイーンは、ピンされていません');
  await at('c6');
  await expect(said).toContainText('あと 1 枚');
  await at('e7');
  await expect(said).toContainText('全部見つかりました');

  // 相手のねらいを見のがすと、両取りをかけられる
  await open(page, 'chess/chess.waza-fusegu');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('c3');
  await expect(said).toContainText('3枚に届く');
  await at('g3');
  await expect(page.locator('.stage .board text', { hasText: /^3$/ })).toHaveCount(2);   // 調べた c3 に「3」（もう1つは、段の番号）
  await at('f2');
  await page.getByRole('button', { name: '次へ' }).click();
  await move('e2h5');
  await expect(said).toContainText('両取りをかけられました', { timeout: 15000 });
  await expect(said).toContainText('d1 のキングと h1 のルーク');
  await at('a5');                                 // 盤のタップでも戻る
  await move('h1f1');
  await expect(said).toContainText('その手です');

  // 今日の1問：応手を見たあとに「わからないので次へ」でとばして、盤をさわっても、終わりのボタンが残る
  await page.evaluate(() => {
    const l = NS_DCHESS_WAZA.lessons.find((x) => x.id === 'chess.waza-fusegu'), d = new Date(), two = (n) => String(n).padStart(2, '0');
    NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
    NS_SETTINGS.settings.set('daily.chess', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[2]}`] });
  });
  await open(page, 'chess/_daily');
  await move('e2h5');
  await expect(again).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'わからないので次へ' }).click();
  await at('a5');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();
  await expect(said).toContainText('とばしました');
});

test('Chess endgames: the king\'s space is shown, a draw or a lost piece is seen on the board, and the last king can be mated', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度' }), notes = page.locator('.stage .note');
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), move = async (m) => { await at(m.slice(0, 2)); await at(m.slice(2)); }, press = (t) => page.getByRole('button', { name: t, exact: true }).click();
  /** レッスン id の n 番目の問題だけを、「今日の1問」として開く */
  const only = async (id, n) => {
    await page.evaluate(([id, n]) => {
      const l = NS_DCHESS_KACHI.lessons.find((x) => x.id === id), d = new Date(), two = (x) => String(x).padStart(2, '0');
      NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
      NS_SETTINGS.settings.set('daily.chess', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[n - 1]}`] });
    }, [id, n]);
    await open(page, 'chess/_daily');
  };

  // 引き分けになるのは、A・B・C のどれか：ちがうマスを選ぶと、黒のキングが動けるマスが出る。正解だと、動けないマスに×がつく
  await open(page, 'chess/chess.kachi-stale');
  await press('わかった');
  await expect(page.locator('.stage .board text', { hasText: /^[ABC]$/ })).toHaveText(['A', 'B', 'C']);   // 選ぶマスの名前
  await at('a1');
  await expect(said).toContainText('A・B・C のどれか');
  await at('g4');
  await expect(said).toContainText('ステイルメイトではありません');
  await expect(said).toContainText('黒のキングは、h7 に動けます');
  await again.click();
  await expect(piece('g3')).toHaveCount(1);       // もとの局面に戻る
  await at('g6');
  await expect(said).toContainText('その通り');
  await press('次へ');
  // 詰ませる問題で、チェックを忘れると引き分け。そのあと、盤のタップでも戻る
  await move('c7h7');
  await expect(said).toContainText('引き分けになってしまいました');
  await expect(said).toContainText('ヒント：黒のキングが動けるのは、b1 だけです');
  await page.waitForTimeout(450);
  await at('e4');
  await expect(piece('c7')).toHaveCount(1);
  await move('c7c1');
  await expect(said).toContainText('チェックメイト！');

  // 囲いをせばめる問題：マスの数が出る。広がる手・取られる手は、盤の上で見せる。2回まちがえると、答えも見られる
  await only('chess.kachi-qbox', 2);
  await expect(notes.filter({ hasText: '囲い（黒のキングが歩ける所）：30マス' })).toHaveCount(1);
  await expect(page.locator('.stage .board rect[fill="#2f64b0"]')).toHaveCount(30);   // 青いマスの数も同じ
  await expect(page.getByRole('button', { name: '答えを見る' })).toHaveCount(0);
  await move('b2h8');
  await expect(said).toContainText('30マスから、36マスになりました');
  await expect(notes.filter({ hasText: '囲い（黒のキングが歩ける所）：36マス' })).toHaveCount(1);   // 盤の下の数も、いまの盤に合わせる
  await expect(page.locator('.stage .board rect[fill="#2f64b0"]')).toHaveCount(36);
  await again.click();
  await expect(notes.filter({ hasText: '囲い（黒のキングが歩ける所）：30マス' })).toHaveCount(1);
  await move('b2f6');
  await expect(said).toContainText('クイーンを、取られてしまいました', { timeout: 10000 });
  await expect(piece('g6')).toHaveCount(0);       // 黒のキングが、f6 のクイーンを取った
  await again.click();
  await press('答えを見る');
  await expect(said).toContainText('緑の矢印が、答えです');
  await move('b2e5');
  await expect(said).toContainText('30マスから6マスになりました');
  // とばしたあとに盤をさわっても、終わりのボタンが残る
  await only('chess.kachi-qbox', 2);
  await move('b2h8');
  await expect(again).toBeVisible();
  await press('わからないので次へ');
  await at('a1');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();

  // 続きのある問題：黒が動いてから、次の1手。正解がいくつかあるときは、指した手のまま進む
  await only('chess.kachi-rface', 5);
  await move('a2a6');
  await expect(said).toContainText('黒は、c8 へ動きました', { timeout: 10000 });
  await expect(piece('a6')).toHaveCount(1);
  await move('a6b6');
  await expect(said).toContainText('まだ、詰んでいません');
  await again.click();
  await move('a6a8');
  await expect(said).toContainText('チェックメイト！');
  // ポーンの問題：黒のキングが追いつくところを見せる
  await only('chess.kachi-pawn', 5);
  await move('c5b5');
  await expect(said).toContainText('ポーンをねらいに来ました', { timeout: 10000 });
  await expect(piece('b7')).toHaveCount(1);
  await again.click();
  await move('c7c8');
  await expect(said).toContainText('ステイルメイト');

  // 通しの練習：取られたら引き分け → 1手もどす。ヒントのとおりに指すと、いちばん早い手順で詰む
  await open(page, 'chess/chess.kachi-qplay');
  await press('わかった');
  await move('d4g7');
  await expect(said).toContainText('引き分けになってしまいました', { timeout: 15000 });
  await expect(said).toContainText('クイーンを取られました');
  await press('1手もどす');
  await expect(notes.first()).toHaveText(/囲い：21マス　／　0手/);
  for (let k = 0; k < 8; k++) {
    await press('ヒント');
    await expect(notes.last()).toHaveText(/^ヒント：[a-h][1-8] の.+を [a-h][1-8] へ/, { timeout: 30000 });
    const [, a, b] = /：([a-h][1-8]) の.+?を ([a-h][1-8]) へ/.exec(await notes.last().textContent());
    await move(a + b);
    await expect(async () => { expect((await notes.last().textContent()).includes('白の番です') || await said.filter({ hasText: 'チェックメイト！' }).count() > 0).toBeTruthy(); }).toPass({ timeout: 15000 });
    if (await said.filter({ hasText: 'チェックメイト！' }).count()) break;
  }
  await expect(said).toContainText('4手で詰ませました。いちばん早い手順です');
  await expect(page.getByRole('button', { name: '次へ', exact: true })).toBeVisible();
});

test('Attacking the king in chess: every reply is played out, a plan comes first, and practice games start from attacks and defences', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), strip = page.locator('.stage .sm3 li b'), now = page.locator('.stage .sm3 [aria-current="step"]'), coach = page.locator('.stage .cbub__text');
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), move = async (m) => { await at(m.slice(0, 2)); await at(m.slice(2)); }, button = (t) => page.getByRole('button', { name: t, exact: true }), press = (t) => button(t).click(), slow = { timeout: 20000 };
  /** レッスン id の n 番目の画面だけを、「今日の1問」として開く */
  const only = async (id, n) => {
    await page.evaluate(([id, n]) => {
      const l = NS_DCHESS_SEME.lessons.find((x) => x.id === id), d = new Date(), two = (x) => String(x).padStart(2, '0');
      NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
      NS_SETTINGS.settings.set('daily.chess', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[n - 1]}`] });
    }, [id, n]);
    await open(page, 'chess/_daily');
  };
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 穴をさがす：ポーンが守っているマス・関係ないマスには、理由が出る
  await open(page, 'chess/chess.seme-kabe');
  await press('わかった');
  await at('e4');
  await expect(said).toContainText('見るのは、キングの前の f6・g6・h6 です');
  await at('g6');
  await expect(said).toContainText('いまポーンがいます');
  await at('f6'); await at('h6');
  await expect(said).toContainText('全部見つかりました');

  // 1手ずつ進める：まちがいには黒の手を盤で見せて、もとの形へ戻る。正しい手のあとは、黒が受ける
  await only('chess.seme-kabe', 7);
  await expect(strip).toHaveText(['？', '・']);
  await move('h6h7');
  await expect(said).toContainText('黒の番です');
  await expect(said).toContainText('キングに取られました', slow);
  await expect(piece('h7')).toHaveText(/♚/);
  await press('もう一度');
  await expect(piece('h6')).toHaveText(/♕|♛/);
  await move('e3g3');
  await at('g3'); await at('g1');   // 黒の番のあいだに押しても、何も起きない
  expect(await piece('g3').count()).toBe(1);   // 動かしたルークは、そのまま（前の形に戻らない）
  await expect(said).toContainText('つぎの1手は？', slow);
  await expect(strip.first()).toContainText('g3');
  await expect(now).toContainText('2手目');
  await move('h6g6');
  await expect(said).toContainText('チェックになっていません');
  await press('もう一度');
  await move('h6h7');
  await expect(said).toContainText('まだチェックメイトではありません');
  await expect(said.locator('.cond4 > [data-s="ng"]')).toHaveText([/取れない/], slow);
  await press('もう一度');
  await expect(button('答えを見る')).toBeVisible();   // 2回まちがえたら、答えも見られる
  await move('h6g7');
  await expect(said).toContainText('チェックメイトです');
  await press('手順をもう一度見る');
  await expect(strip).toHaveText(['？', '・'].map(() => /./), slow);
  await expect(strip.nth(1)).toContainText('g7', slow);
  await expect(button('レッスンを終える')).toBeVisible();

  // 黒のほかの受け方も、続けて詰ませる
  await only('chess.seme-oku', 5);
  await move('e5e8');
  await expect(said).toContainText('つぎの1手は？', slow);
  await move('e2e8');
  await expect(said).toContainText('ほかの受け方');
  await expect(button('レッスンを終える')).toHaveCount(0);
  await press('ほかの受け方も、たしかめる');
  await expect(said).toContainText('前へ逃げました', slow);
  await move('e2e6');
  await expect(said).toContainText('チェックメイトです');
  await expect(button('レッスンを終える')).toBeVisible();

  // 取り返す前の1手：はじめに、黒が取るところを見せる。すぐ取り返すと、ルークを取られる
  await only('chess.seme-mae', 4);
  await expect(piece('e6')).toHaveCount(0, slow);
  await move('d1d4');
  await expect(said).toContainText('e1 のルークを守る駒が、いなくなりました', slow);
  await expect(piece('e1')).toHaveText(/♜/);
  await press('もう一度');
  await move('e1e8');
  await expect(said).toContainText('つぎの1手は？', slow);
  await move('d1d4');
  await expect(said).toContainText('先に交換しておけば');

  // 方針を選ぶまで、盤は動かせない
  await only('chess.seme-keikaku', 3);
  await move('f3e4');
  await expect(said).toContainText('先に、盤の下から、方針を選んでください');
  await press('攻めの駒を、もう1枚呼ぶ');
  await expect(said).toContainText('自分のキングが先です');
  await press('先に、自分のキングを守る');
  await expect(said).toContainText('では、どの手でしょう');
  await move('f3e4');
  await expect(said).toContainText('チェックメイトされました', slow);
  await press('もう一度');
  await move('f3h3');
  await expect(said).toContainText('その手です');

  // 選ぶ問題の矢印は、答えたあとに出る
  await only('chess.seme-h7', 5);
  await expect(page.locator('.stage .board .arw')).toHaveCount(0);
  await page.locator('.stage .choice', { hasText: 'うまくいかない' }).click();
  await expect(page.locator('.stage .board .arw')).toHaveCount(2);

  // 黒の番を待っているあいだに、とばす：終わりのボタンは消えない
  await only('chess.seme-hagasu', 2);
  await move('h4g6');
  await press('わからないので次へ');
  await page.waitForTimeout(1800);
  await at('d3'); await at('h3');
  await expect(said).toContainText('とばしました');
  await expect(button('レッスンを終える')).toBeVisible();

  // 攻めの局面からの対局：ひとことが出て、1手で詰むときは「狙われている駒」の質問で止めない。勝つと、つぎは別の局面
  await page.evaluate(() => { NS_SETTINGS.settings.set('predict', false); });
  await open(page, 'chess/chess.seme-play');
  await press('わかった');
  await expect(coach).toContainText('黒のキングの前の、同じマスを見ています');
  await move('d3h7');
  await expect(coach).toContainText('1手でチェックメイトにできます', { timeout: 30000 });
  await expect(page.getByRole('button', { name: /わからない（答えを見る）/ })).toHaveCount(0);
  await move('h7h8');
  await expect(said).toContainText('勝ちました', slow);
  await press('べつの局面で、もう一局');
  await expect(coach).toContainText('穴があいています');
  await expect(piece('h6')).toHaveText(/♗|♝/);
  // 守りの局面：はじめに、どこで詰まされるかを聞く。防ぐと、守り方を添えてほめる
  await open(page, 'chess/chess.seme-play/3');
  await expect(coach).toContainText('白がナイト1枚、得をしています', slow);
  await expect(coach).toContainText('次に詰ませる狙いがあります');
  await at('h2');
  await expect(page.locator('.stage .note').filter({ hasText: '正解です' })).toHaveCount(1);
  await move('g2g3');
  await expect(page.locator('.stage .coach')).toContainText('守り方：ポーンで道をふさぐ・逃げ道を作る', { timeout: 30000 });

  // ふつうの対局でも：いま詰ませられるなら、狙われている駒の話をしない。取り返す前に、もっと大きい駒が取れれば知らせる
  const moves = () => page.evaluate(() => JSON.parse(localStorage.getItem('bangi.save.chess.waza-play.full') || '{"moves":[]}').moves.length);
  const run = async (line) => {
    const m = line.split(' ');
    await page.evaluate((black) => { NS_THINK.pickMove = async () => { const x = black.shift(); return { from: x.slice(0, 2), to: x.slice(2) }; }; }, m.filter((_, i) => i % 2));
    for (let i = 0; i < m.length; i += 2) { const n = await moves(); await move(m[i]); await expect(async () => { expect(await moves()).toBe(n + 2); }).toPass(slow); }
  };
  await open(page, 'chess/chess.waza-play');
  await press('わかった');
  await run('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6');
  await expect(page.locator('.stage .note').filter({ hasText: 'あなたの番です' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: /わからない（答えを見る）/ })).toHaveCount(0);
  await press('最初から');
  await run('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 d7d6 c1g5 g8f6 e1g1 f6e4');
  await expect(coach).toContainText('取り返せますが、その前に、もっと大きい駒を取れないか');
  expect(errors).toEqual([]);
});

test('Chess first ten moves: squares are tapped, castling follows Black\'s reply, mate is stopped as Black, and ten moves are checked', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度', exact: true });
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), move = async (m) => { await at(m.slice(0, 2)); await at(m.slice(2)); }, press = (t) => page.getByRole('button', { name: t, exact: true }).click();
  /** レッスン id の n 番目の問題だけを、「今日の1問」として開く */
  const only = async (id, n) => {
    await page.evaluate(([id, n]) => {
      const l = NS_DCHESS_HAJIME.lessons.find((x) => x.id === id), d = new Date(), two = (x) => String(x).padStart(2, '0');
      NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
      NS_SETTINGS.settings.set('daily.chess', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[n - 1]}`] });
    }, [id, n]);
    await open(page, 'chess/_daily');
  };

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 駒をさがす問題：ちがう駒には理由が出る。空いたマスを押しても、まちがいにはならない
  await open(page, 'chess/chess.hajime-nani');
  await press('わかった');
  await at('a4');
  await expect(said).toHaveCount(0);
  await at('f3');
  await expect(said).toContainText('そのナイトは、もう出ています');
  await at('b1');
  await expect(said).toContainText('あと 1 枚あります');
  await at('c1');
  await expect(said).toContainText('b1 のナイトと c1 のビショップです');
  await expect(page.getByRole('button', { name: '次へ', exact: true })).toBeVisible();
  // マスをさがす問題：答えを見ると、残りのマスも出る
  await only('chess.hajime-mannaka', 2);
  await at('c4');
  await expect(said).toContainText('そこではありません');
  await at('d4');
  await expect(said).toContainText('あと 3 か所');
  await press('答えを見る');
  await expect(said).toContainText('d4・e4・d5・e5');

  // 損はしないけれど答えではない手：理由だけを出して、盤はそのまま。取られる手は、盤で見せる
  await only('chess.hajime-knight', 4);
  await move('b1c3');
  await expect(said).toContainText('c3 からは、e5 に届きません');
  await expect(piece('b1')).toHaveCount(1);
  await only('chess.hajime-castle', 4);
  await move('c4f7');
  await expect(said).toContainText('黒に取られました', { timeout: 15000 });
  await expect(said).toContainText('差し引き2点の損です');
  await again.click();
  // 続きのある問題：黒が指してから、キャスリング
  await move('g1f3');
  await expect(said).toContainText('黒も、ナイトを出しました', { timeout: 15000 });
  await move('e1g1');
  await expect(said).toContainText('キングは g1、ルークは f1 へ');
  await expect(piece('f1')).toHaveCount(1);
  await expect(piece('h1')).toHaveCount(0);

  // 黒の番の問題：黒が手前。防がないと、4手詰め
  await only('chess.hajime-4te', 3);
  const y = async (q) => (await piece(q).boundingBox()).y;
  expect(await y('e8')).toBeGreaterThan(await y('e1'));
  await move('g8f6');
  await expect(said).toContainText('チェックメイトされました', { timeout: 15000 });
  await again.click();
  await move('g7g6');
  await expect(said).toContainText('これで詰みはありません');

  // 10手の練習：10手たつと、5つの点検。4つできれば合格。やり直すと、もう一度点検する。続きを指して、あとで開いても、点検はくり返さない
  await page.evaluate(() => { NS_SETTINGS.settings.set('predict', false); NS_SETTINGS.settings.set('askThreat', false); });
  await open(page, 'chess/chess.hajime-play');
  await press('わかった');
  const note = page.locator('.stage .note'), ten = page.locator('.tenlist li'), moves = () => page.evaluate(() => JSON.parse(localStorage.getItem('bangi.save.chess.hajime-play.open10') || '{"moves":[]}').moves.length);
  const run = async (line) => {
    const m = line.split(' ');
    await page.evaluate((black) => { NS_THINK.pickMove = async () => { const x = black.shift(); return { from: x.slice(0, 2), to: x.slice(2) }; }; }, m.filter((_, i) => i % 2));
    for (let i = 0; i < m.length; i += 2) {
      const n = await moves();
      await move(m[i]);
      await expect(async () => { expect(await ten.count() > 0 || await moves() === n + 2).toBeTruthy(); }).toPass({ timeout: 20000 });
    }
  };
  await run('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6 b1c3 d7d6 h2h3 h7h6 c1e3 c5e3 f2e3 a7a6 a2a3 c8e6 b2b3 a6a5');
  await expect(said).toContainText('はじめの10手の点検：5つのうち4つ');
  await expect(ten).toHaveText(['真ん中へ、ポーンを進めた', 'ナイトとビショップを、4枚出した', 'まだ、キャスリングしていません', 'クイーンは、あとまわしにした', '駒を損していない']);
  await expect(page.locator('.tenlist')).toBeInViewport({ ratio: 0.9 });
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();   // 4つできれば合格
  await press('このまま続きを指す');
  await expect(note.filter({ hasText: 'あなたの番です' })).toHaveCount(1);
  expect(await moves()).toBe(20);                 // ここでやめても、続きから指せる
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();
  await press('1手もどす');
  await run('e1g1 a6a5');
  await expect(said).toContainText('5つのうち5つ');
  await expect(ten.nth(2)).toHaveText('キャスリングした（10手目）');
  await press('このまま続きを指す');
  await run('g1h1 a5a4');
  await expect(ten).toHaveCount(0);
  await open(page, 'chess/chess.hajime-play');
  await press('わかった');
  await expect(said).toContainText('22手目まで指してあります');
  await press('続きから指す');
  await run('h1g1 a4a3');
  await expect(ten).toHaveCount(0);
  await press('最初から');
  await run('a2a3 e7e5 h2h3 d7d5 d2d3 g8f6 d1d2 b8c6 d2d1 f8c5 a3a4 e8g8 h3h4 c8e6 a1a2 d8e7 a2a1 a8d8 h1h2 h7h6');
  await expect(said).toContainText('5つのうち1つ');
  await expect(ten.filter({ hasText: 'まだ' })).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toHaveCount(0);
  await press('次へ進む');
  await expect(page.locator('.stage')).toContainText('修了');
  expect(errors).toEqual([]);
});

test('Shogi castles and attacks: pieces are tapped, a careless move is captured on the board, the castle is built, and fifteen moves are checked', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度', exact: true }), note = page.locator('.stage .note');
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), move = async (m) => { await at(m.slice(0, 2)); await at(m.slice(2)); }, press = (t) => page.getByRole('button', { name: t, exact: true }).click();
  const only = (id, n) => open(page, `shogi/shogi.kumi-${id}/${n}`);   // その1問だけを開くリンク
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 駒をさがす問題：ちがう駒には理由が出る。空いたマスを押しても、まちがいにはならない
  await open(page, 'shogi/shogi.kumi-nani');
  await press('わかった');
  await at('55');
  await expect(said).toHaveCount(0);
  await at('28');
  await expect(said).toContainText('さがすのは、金と銀です');
  await at('58');
  await expect(said).toContainText('その金は、玉から3マスはなれています');
  await at('38');
  await expect(said).toContainText('あと 1 枚あります');
  await at('49');
  await expect(said).toContainText('3八の銀と4九の金です');
  await expect(page.getByRole('button', { name: '次へ', exact: true })).toBeVisible();
  // 相手の攻めを数える問題：歩のうしろの飛車も数える
  await only('kado', 2);
  await at('81');
  await expect(said).toContainText('その桂は、8六に届いていません');
  await at('82'); await at('85');
  await expect(said).toContainText('全部見つかりました');
  // 銀が行けるマス：取られるマスには、だれに取られるかが出る
  await only('gin', 4);
  await at('35');
  await expect(said).toContainText('3四の歩に取られてしまいます');
  await at('24');
  await expect(said).toContainText('そこへは動けません');
  await at('15');
  await expect(said).toContainText('見つかりました');

  // 損はしないけれど答えではない手：理由だけを出して、盤はそのまま
  await only('hisha', 2);
  await move('3736');
  await expect(said).toContainText('いまは、玉を動かしましょう');
  await expect(piece('37')).toHaveCount(1);
  const pause = () => page.waitForTimeout(1400);   // まちがいの手は1.2秒だけ見せてから、もとの盤に戻る
  await pause();
  await move('5958');
  await expect(said).toContainText('まだ真ん中です');
  await pause();
  await move('5948');
  await expect(said).toContainText('囲いに入ります');

  // 損をする手：相手に取られるところを、盤の上で見せて、もとの局面に戻す。続きの問題では、相手の応手と持ち駒も出る
  await only('kado', 3);
  await move('8786');
  await expect(said).toContainText('相手に取られました', { timeout: 15000 });
  await expect(said).toContainText('8六の歩を、8五の歩に取られました');
  await expect(piece('85')).toHaveCount(0);
  await again.click();
  await expect(piece('85')).toHaveCount(1);
  await expect(piece('87')).toHaveCount(1);
  await move('6978');
  await expect(said).toContainText('相手は、歩をぶつけてきました', { timeout: 15000 });
  await move('1716');
  await expect(said).toContainText('しかも、歩が成って、とになりました', { timeout: 15000 });
  await again.click();
  await move('8786');
  await expect(said).toContainText('相手は、飛車で取り返しました', { timeout: 15000 });
  await expect(page.locator('.stage .hand').first()).toContainText('相手の持ち駒歩');
  await page.locator('.stage .hand__p[data-k="P"]').last().click();
  await at('84');
  await expect(said).toContainText('そこに打っても、飛車は追い返せません');
  await expect(piece('84')).toHaveCount(0);
  await pause();
  await page.locator('.stage .hand__p[data-k="P"]').last().click();
  await at('87');
  await expect(said).toContainText('角の頭は安全です');
  // 書いてある手を見せる問題：取られないけれど、銀がねらわれる
  await only('bogin', 2);
  await move('2524');
  await expect(said).toContainText('相手は、歩で取りました', { timeout: 15000 });
  await move('2824');
  await expect(said).toContainText('相手は、こう応じます', { timeout: 15000 });
  await expect(said).toContainText('1五の銀がねらわれました');
  await expect(piece('14')).toHaveCount(1);
  await again.click();
  await move('1524');
  await expect(said).toContainText('2三に歩を打って守りました', { timeout: 15000 });

  // 囲いを組む問題：相手は静かな手だけを指すので、組んでいる駒は取られない。できた項目だけに、色がつく
  await only('mino', 6);
  const check = page.locator('.stage .checks li'), color = (n) => check.nth(n).evaluate((x) => getComputedStyle(x).color);
  const plain = await color(0);
  const layout = () => page.locator('.stage .board [data-p]').evaluateAll((xs) => xs.map((x) => x.dataset.p).sort().join());
  for (const [i, m] of ['5948', '4838', '3828', '3938', '6958'].entries()) {
    const before = await layout(), mine = before.split(',').map((q) => (q === m.slice(0, 2) ? m.slice(2) : q)).sort().join();
    await move(m);
    await expect(note.filter({ hasText: `（${i + 1}/8手）` })).toHaveCount(1);
    if (i < 4) await expect(async () => { expect([before, mine]).not.toContain(await layout()); }).toPass({ timeout: 10000 });   // 相手が指すのを待つ
    if (i === 2) { expect(await color(0)).not.toBe(plain); expect(await color(1)).toBe(plain); }
  }
  await expect(said).toContainText('5手で形になりました');

  // 15手の練習：15手たつと、5つの点検。4つできれば合格。やり直すと、もう一度点検する。続きを指して、あとで開いても、点検はくり返さない
  await page.evaluate(() => { NS_SETTINGS.settings.set('predict', false); NS_SETTINGS.settings.set('askThreat', false); });
  const KEY = 'bangi.save.shogi.kumi-play.kumi', ten = page.locator('.tenlist li'), moves = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{"moves":[]}').moves.length, KEY);
  /** 途中まで指した対局として保存して、つづきから開く */
  const resume = async (line) => {
    if (line) await page.evaluate(([k, m]) => { const { board, hands } = NS_SHOGI.startBig(); localStorage.setItem(k, JSON.stringify({ v: 1, start: { board, hands, turn: 'b' }, moves: m.map((x) => ({ from: x.slice(0, 2), to: x.slice(2), drop: null, promote: false })) })); }, [KEY, line.split(' ')]);
    const n = await moves();
    await open(page, 'shogi/shogi.kumi-play');
    await press('わかった');
    await expect(said).toContainText(`${n}手目まで指してあります`);
    await press('続きから指す');
  };
  /** 1手指して、相手が foe と指すのを待つ */
  const turn = async (mine, foe) => {
    await page.evaluate((x) => { NS_THINK.pickMove = async () => ({ from: x.slice(0, 2), to: x.slice(2) }); }, foe);
    const n = await moves();
    await move(mine);
    await expect(async () => { expect(await ten.count() > 0 || await moves() === n + 2).toBeTruthy(); }).toPass({ timeout: 20000 });
  };
  await resume('7776 8384 6766 8485 8877 3334 2868 7162 5948 5142 4838 4232 3828 6152 3938 5354 6958 1314 1716 7374 7978 6253 7867 3142 9796 9394 3736 6364');
  await turn('4746', '8173');
  await expect(said).toContainText('はじめの15手の点検：5つのうち4つ');
  await expect(ten).toHaveText(['玉を、2八へ動かした', '玉のそばに、金と銀が2枚いる', '玉と飛車を、4筋はなした', '攻めの銀や桂が、まだ前へ出ていません', '駒を損していない']);
  await expect(page.locator('.tenlist')).toBeInViewport({ ratio: 0.9 });
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();   // 4つできれば合格
  await press('このまま続きを指す');
  await expect(note.filter({ hasText: 'あなたの番です' })).toHaveCount(1);
  expect(await moves()).toBe(30);                 // ここでやめても、続きから指せる
  await press('1手もどす');
  await turn('6756', '8173');
  await expect(said).toContainText('5つのうち5つ');
  await expect(ten.nth(3)).toHaveText('攻めの銀が、5六へ出た');
  await press('このまま続きを指す');
  await turn('4746', '4344');
  await expect(ten).toHaveCount(0);
  await resume();
  await turn('2726', '5243');
  await expect(ten).toHaveCount(0);
  // 玉を動かさず、駒も損した形：合格にはならないけれど、つぎへは進める
  await resume('1716 3334 9796 8384 1615 8485 9695 7162 1514 1314 9594 9394 5756 5354 5655 5455 4746 5142 4645 4232 4544 4344 1918 6152 1817 5243 1716 3142');
  await turn('1615', '1415');
  await expect(said).toContainText('5つのうち1つ');
  await expect(ten.first()).toHaveText('玉が、まだ真ん中（5筋）にいます');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toHaveCount(0);
  await press('次へ進む');
  await expect(page.locator('.stage')).toContainText('修了');
  expect(errors).toEqual([]);
});

test('Shogi mate in one: a check that is not mate is answered on the board, and the last game starts near the end', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度' });
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), hand = (k) => page.locator(`.stage .hand__p[data-k="${k}"]`).last().click();
  const pick = (t) => page.locator('.stage .choice', { hasText: t }).click(), next = () => page.getByRole('button', { name: '次へ', exact: true }).click();
  /** レッスン id の n 番目の問題だけを、「今日の1問」として開く */
  const only = async (id, n) => {
    await page.evaluate(([id, n]) => {
      const l = NS_DSHOGI_TSUMI.lessons.find((x) => x.id === id), d = new Date(), two = (x) => String(x).padStart(2, '0');
      NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
      NS_SETTINGS.settings.set('daily.shogi', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[n]}`] });
    }, [id, n]);
    await open(page, 'shogi/_daily');
  };

  // 「詰んでいますか？」：まちがえると理由が出て、正解すると、防ぎ方と4つの条件が出る
  await open(page, 'shogi/shogi.tsumi-jouken');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage .prompt .nb')).toHaveText('2二');   // マスの名前は、行の終わりで分かれない
  await pick('玉が逃げられる');
  await expect(said).toContainText('玉が動けるマスは、ありません');
  await pick('詰んでいる');
  await expect(said).toContainText('その通り');
  await next();
  await pick('詰んでいる');
  await expect(said).toContainText('のどれかで防げます');
  await pick('玉が逃げられる');
  await expect(said.locator('.cond4 [data-s="ng"]')).toHaveText('× 逃げられない');
  await next();
  await pick('王手の駒を取れる'); await next();
  await pick('間に駒を入れられる'); await next();

  // 詰まない王手：玉がどこへ逃げるかを盤で見せて、「もう一度」か盤のタップで戻る
  await hand('G'); await at('62');
  await expect(said).toContainText('まだ詰みではありません');
  await expect(said).toContainText('玉に逃げられました', { timeout: 15000 });
  await expect(piece('51')).toHaveCount(0);
  await expect(piece('42')).toHaveCount(1);
  await page.waitForTimeout(600);
  await at('42');
  await expect(piece('51')).toHaveCount(1);
  await expect(said).toBeHidden();
  await hand('G'); await at('42');
  await expect(said).toContainText('支えている駒がない', { timeout: 15000 });
  await again.click();
  await page.getByRole('button', { name: 'ヒント' }).click();
  await expect(said).toContainText('青い点線は、いま玉が逃げられるマスです');
  await expect(page.locator('.stage .board rect[stroke-dasharray]')).toHaveCount(3);   // 4一・4二・6一。5二と6二は、6三の銀がふさいでいる
  await page.getByRole('button', { name: '答えを見る' }).click();   // 2回まちがえると、答えも見られる
  await expect(said).toContainText('5二に金を打つ');
  await hand('G'); await at('52');
  await expect(said).toContainText('詰みです');

  // 相手の玉が動けるマスを、全部タップする
  await open(page, 'shogi/shogi.tsumi-nigemichi');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('32');
  await expect(said).toContainText('4三の竜の利きがあります');
  for (const q of ['11', '12', '22', '31']) await at(q);
  await expect(said).toContainText('全部見つかりました');

  // 成ると王手が消える問題：成るか成らないかを自分で選ぶ
  await only('shogi.tsumi-naru', 2);
  await at('22'); await at('21');
  await page.getByRole('button', { name: '成る', exact: true }).click();
  await expect(said).toContainText('王手になっていません');
  await again.click();
  await at('22'); await at('21');
  await page.getByRole('button', { name: '成らない', exact: true }).click();
  await expect(said).toContainText('詰みです');

  // 打ち歩詰めは反則：指せない理由が出て、ミスにはならない。とばしたあとに盤をさわっても、終わりのボタンが残る
  await only('shogi.tsumi-kyofu', 5);
  await hand('P'); await at('93');
  await expect(said).toContainText('打ち歩詰め');
  await expect(again).toHaveCount(0);
  await at('94'); await at('83');   // 歩を選んだままでも、盤の「と」を押せば、選び直せる
  await expect(said).toContainText('まだ詰みではありません');
  await page.getByRole('button', { name: 'わからないので次へ' }).click();   // 相手の手を待っている間に、とばす
  await page.waitForTimeout(1500);
  await at('92');
  await expect(said).toContainText('とばしました');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();

  // 終盤から始まる対局：逃げ道が減ると、コーチが数を伝える。途中でやめても、続きから指せる
  await open(page, 'shogi/shogi.tsumi-play');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage')).toContainText('美濃囲い（みのがこい）がくずれた形');
  await expect(page.locator('.ailevel')).toContainText('いまは「やさしい」');
  await hand('R'); await at('31'); await at('61');   // 飛車を打つのをやめて、盤の竜を動かす
  await expect(page.locator('.stage')).toContainText('逃げ道が、3つから1つに減りました', { timeout: 30000 });
  await open(page, 'shogi/shogi.tsumi-play');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(said).toContainText('前回の続きから指せます');
  await page.getByRole('button', { name: '新しく始める' }).click();
  await expect(piece('31')).toHaveCount(1);
});

test('Shogi mate in three: the reply to each check is played out, every defence is mated, and the last game holds one three-move mate', async ({ page }) => {
  const said = page.locator('.stage .feedback'), piece = (q) => page.locator(`.stage .board [data-p="${q}"]`), again = page.getByRole('button', { name: 'もう一度' }), strip = page.locator('.stage .te3 li b'), now = page.locator('.stage .te3 [aria-current="step"]');
  const at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), hand = (k) => page.locator(`.stage .hand__p[data-k="${k}"]`).last().click(), next = () => page.getByRole('button', { name: '次へ', exact: true }).click();
  const slow = { timeout: 15000 };
  /** レッスン id の n 番目の問題だけを、「今日の1問」として開く */
  const only = async (id, n) => {
    await page.evaluate(([id, n]) => {
      const l = NS_DSHOGI_SAN.lessons.find((x) => x.id === id), d = new Date(), two = (x) => String(x).padStart(2, '0');
      NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 });
      NS_SETTINGS.settings.set('daily.shogi', { day: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, ids: [`${l.id}#${NS_LESSON.stepKeys(l)[n]}`] });
    }, [id, n]);
    await open(page, 'shogi/_daily');
  };

  // はじめの2問：1手目と相手の受けは、盤が見せてくれる。待っているあいだに押しても、何も起きない
  await open(page, 'shogi/shogi.san-shikumi');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(now).toHaveCount(0);
  await at('34');
  await expect(strip).toHaveText(['▲3一竜', '△1二玉', '？'], slow);
  await expect(said).toContainText('玉が、1二へ逃げました');
  await hand('G'); await at('21');
  await expect(said).toContainText('王手になっていません');
  await again.click();
  await hand('G'); await at('23');
  await expect(said).toContainText('まだ詰みではありません');
  await expect(said).toContainText('支えている駒がない', slow);
  await expect(said.locator('.cond4 [data-s="ng"]').first()).toBeVisible();
  await again.click();
  await expect(piece('12')).toHaveCount(1);   // とどめをまちがえても、1手目からではなく、とどめの前に戻る
  await hand('G'); await at('22');
  await expect(said).toContainText('詰みです');
  await expect(strip).toHaveText(['▲3一竜', '△1二玉', '▲2二金打']);

  // まちがいの1手目：相手がどう受けるかを盤で見せて、もとの形へ戻る。正しい1手目のあとは、相手が受けて、とどめを待つ
  await only('shogi.san-ukekata', 2);
  await hand('G'); await at('51');
  await expect(said).toContainText('相手の番になりました');
  await expect(said).toContainText('玉に逃げられました', slow);
  await expect(said).toContainText('ここからは、次の1手で詰みません');
  await expect(piece('52')).toHaveCount(0);
  await again.click();
  await expect(piece('52')).toHaveCount(1);
  // 取られた駒は、相手の持ち駒に入って見える。もとに戻すと、なくなる
  await at('62'); await at('53');
  await page.getByRole('button', { name: '成る', exact: true }).click();
  await expect(said).toContainText('5三の馬を支えている駒がない', slow);
  await expect(page.locator('.stage .hand').first()).toContainText('角');
  await again.click();
  await expect(page.locator('.stage .hand').first()).toContainText('なし');
  await page.getByRole('button', { name: 'ヒント' }).click();
  await expect(said).toContainText('6二の角は、玉の頭');
  await hand('G'); await at('53');
  await expect(said).toContainText('その手です');
  await expect(strip).toHaveText(['▲5三金打', '△6一玉', '？'], slow);
  await hand('G'); await at('71');
  // 1つ詰ませたら、ほかの受け方も詰ます。全部詰ませて、はじめて正解になる
  await expect(said).toContainText('ほかの受け方');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toHaveCount(0);
  await at('71');
  await page.getByRole('button', { name: 'ほかの受け方も、詰ます' }).click();
  await expect(strip).toHaveText(['▲5三金打', '△4一玉', '？'], slow);
  await hand('G'); await at('42');
  await expect(said).toContainText('逃げた場所で、とどめの場所も変わります');
  // 解いたあと、はじめの形から、3手を続けて見せる
  await page.getByRole('button', { name: '手順をもう一度見る' }).click();
  await expect(piece('52')).toHaveCount(1);
  await expect(strip).toHaveText(['▲5三金打', '△6一玉', '▲7一金打'], slow);
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();

  // 取り返す手は「同」と書く。取った駒は、おたがいの持ち駒に入る。成るか成らないかは、自分で選ぶ
  await only('shogi.san-sorasu', 4);
  await hand('R'); await at('12');
  await expect(strip).toHaveText(['▲1二飛打', '△同金', '？'], slow);
  await expect(page.locator('.stage .hand').first()).toContainText('飛');
  await at('23'); await at('12');
  await page.getByRole('button', { name: '成らない', exact: true }).click();
  await expect(said).toContainText('横の2二に利きません', slow);
  await again.click();
  await at('23'); await at('12');
  await page.getByRole('button', { name: '成る', exact: true }).click();
  await expect(strip.nth(2)).toHaveText('▲同銀成');
  await expect(said).toContainText('詰みです');

  // 2回まちがえると、答えも見られる。王手でない手は、すぐに理由が出る。とばしたあとに盤をさわっても、終わりのボタンが残る
  await only('shogi.san-kin', 1);
  await hand('S'); await at('55');
  await expect(said).toContainText('3手詰めでは、1手目も王手です');
  await again.click();
  await hand('G'); await at('32');
  await expect(said).toContainText('とどめに使う駒が、銀だけになります', slow);
  await again.click();
  await page.getByRole('button', { name: '答えを見る' }).click();
  await expect(said).toContainText('3二に銀を打つ');
  await hand('S'); await at('32');
  await page.getByRole('button', { name: 'わからないので次へ' }).click();   // 相手の受けを待っている間に、とばす
  await page.waitForTimeout(1600);
  await at('12');
  await expect(said).toContainText('とばしました');
  await expect(page.getByRole('button', { name: 'レッスンを終える' })).toBeVisible();

  // 王手になるマスを、全部さがす
  await open(page, 'shogi/shogi.san-sagasu');
  await page.getByRole('button', { name: 'わかった' }).click();
  await at('33');
  await expect(said).toContainText('玉に利きが届きません');
  for (const q of ['12', '32', '14', '34']) await at(q);
  await expect(said).toContainText('全部見つかりました');
  await next();
  await expect(strip).toHaveText(['？', '・', '・']);

  // 3手詰めのある終盤から始まる対局：見のがすと、コーチが伝えて、レッスンをすすめる。「1手もどす」で指し直して、詰ませられる
  await open(page, 'shogi/shogi.san-play');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage')).toContainText('舟囲い（ふながこい）がくずれた形です。この局面には、3手詰めがあります');
  await at('17'); await at('16');
  await expect(page.locator('.stage')).toContainText('3手詰めがありました', { timeout: 30000 });
  await expect(page.locator('.stage a[href="#/shogi/shogi.san-sagasu"]').first()).toBeAttached();
  await page.getByRole('button', { name: '1手もどす' }).first().click();
  await expect(piece('17')).toHaveCount(1);
  await hand('B'); await at('41');
  await expect(piece('22')).toHaveCount(1, { timeout: 30000 });
  await expect(page.locator('.stage')).toContainText(/あなたの番です。|注意：/, { timeout: 30000 });
  await at('41'); await at('23');
  await page.getByRole('button', { name: '成る', exact: true }).click();
  await expect(said).toContainText('詰みました', { timeout: 30000 });
  await page.getByRole('button', { name: 'もう一局' }).click();
  await expect(page.locator('.stage')).toContainText('美濃囲い（みのがこい）がくずれた形');
});

test('Before playing against people: a touched piece has to move, a lost game is traced back to its cause, the clock runs only on your turn, and resigning asks twice', async ({ page }) => {
  const said = page.locator('.stage .feedback'), prompt = page.locator('.stage .prompt'), at = (q) => page.locator(`.stage .board rect[data-sq="${q}"]`).last().click(), button = (t) => page.getByRole('button', { name: t, exact: true }), press = (t) => button(t).click(), slow = { timeout: 15000 };
  const chip = (n) => page.locator('.stage .mina__n').nth(n - 1).click(), cap = page.locator('.stage .mina__cap'), face = page.locator('.stage .tclock__face'), note = page.locator('.stage .tclock__note'), status = page.locator('.stage .status, .stage .note'), pick = (t) => page.locator('.stage .choice', { hasText: t }).first().click();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // さわった駒：ほかの駒は動かせない。まちがいのあとは、相手の手を見せて、もとの形に戻る
  await open(page, 'chess/chess.hito-sawaru');
  await press('わかった');
  await at('d1');
  await expect(said).toContainText('f5 のナイトに、さわっています');
  await at('g1'); await at('d4');   // 何もいないマスも、ナイトの行き先でなければ、何も起きない
  await expect(said).toContainText('黒に取られました', slow);
  await press('もう一度');
  await at('h4');
  await expect(said).toContainText('チェックメイトされました', slow);
  await press('もう一度');
  await expect(button('答えを見る')).toBeVisible();
  await at('e3');
  await expect(said).toContainText('その手です');
  await press('次へ');
  // 相手の駒にさわった：取れない駒・取らない手は、選べない
  await at('f1');
  await expect(said).toContainText('その駒では、取れません');
  await at('c4'); await at('c5');
  await expect(said).toContainText('印の付いた駒を、取ってください');
  await at('d5');
  await expect(said).toContainText('その手です');

  // 1局の見直し：終わりの局面から始まる。前すぎる手・おそすぎる手で、ひとことがちがう
  await open(page, 'shogi/shogi.hito-minaoshi');
  await press('わかった');
  await expect(cap).toContainText('10手目 相手：8七飛成');
  await expect(button('この手が原因')).toBeDisabled();   // 相手の手は、選べない
  await chip(3); await press('この手が原因');
  await expect(said).toContainText('まだ大丈夫です');
  await expect(said).not.toContainText('ヒント');
  await chip(9); await press('この手が原因');
  await expect(said).toContainText('もう手おくれです');
  await expect(said).toContainText('ヒント');
  await press('はじめへ');
  await expect(cap).toContainText('はじめの局面');
  await expect(button('1手もどる')).toBeDisabled();
  await press('1手すすむ');
  await expect(cap).toContainText('1手目 あなた：2六歩');
  await press('答えを見る');
  await expect(said).toContainText('答えは、7手目です');
  await press('この手が原因');
  await expect(said).toContainText('その通り。7手目です');
  await expect(page.locator('.stage .mina__graph circle')).toHaveCount(1);
  await expect(button('次へ')).toBeVisible();
  // 麻雀：いちばん損をした切り方。ほかの巡には、手が進む牌の枚数が出る
  await open(page, 'mahjong/mahjong.hito-minaoshi');
  await press('わかった');
  await expect(page.locator('.stage .mina__hand .tile')).toHaveCount(14);
  await chip(1); await press('この切り方が原因');
  await expect(said).toContainText('手が進む牌は');
  await chip(3); await press('この切り方が原因');
  await expect(said).toContainText('その通り。3巡目です');
  await expect(page.locator('.stage .mina__hand .is-good')).toHaveAttribute('aria-label', '北');

  // 図：振り駒の5枚・サイコロ2つ・時計
  await open(page, 'shogi/shogi.hito-hajime');
  await press('わかった');
  await expect(page.locator('.stage .hfig__koma[data-k="歩"]')).toHaveCount(3);
  await expect(page.locator('.stage .hfig__koma[data-k="と"]')).toHaveCount(2);
  await pick('あなた');
  await expect(said).toContainText('振った人が先手');
  await open(page, 'go/go.hito-tokei');
  await press('わかった');
  await expect(page.locator('.stage .hfig')).toContainText('秒読み・あと3回');
  await pick('3回');
  await expect(said).toContainText('1回もへりません');

  // 時計つきの対局：自分の番だけ進む。時間が切れても、負けにはせずに伝える
  await open(page, 'chess/chess.hito-play');
  await page.evaluate(() => Object.assign(NS_PLAY.CLOCKS.chess.f10, { main: 2, inc: 0 }));
  await press('わかった');
  await expect(prompt).toContainText('よろしくお願いします');
  await expect(face).toContainText('0:02');
  await expect(note).toContainText('時間切れです', slow);
  await expect(note).toContainText('このまま続けられます');
  // 投了は、2回押す。1回目のあとに手を指すと、取り消しになる
  await press('投了');
  await expect(button('投了する')).toBeVisible();
  await expect(page.locator('.stage')).toContainText('負けをみとめて、終わりにしますか？');
  await at('e2'); await at('e4');
  await expect(button('投了')).toBeVisible(slow);
  await expect(button('投了する')).toHaveCount(0);
  await expect(button('ヒント')).toBeEnabled(slow);
  await press('投了'); await press('投了する');
  await expect(said).toContainText('投了しました', slow);
  await expect(said).toContainText('流れが変わった手を1つ');
  await expect(note).toContainText('時計の記録：1手');
  await press('レッスンを終える');   // 勝てなくても、このレッスンは終わり
  await expect.poll(() => page.evaluate(() => NS_STORE.store.isDone('chess.hito-play'))).toBe(true);

  // 囲碁の投了も、2回目で決まる。麻雀の時計は、1手ごとの時間と、ためてある時間
  await open(page, 'go/go.hito-play');
  await press('わかった');
  await expect(face).toContainText('3:00');
  await press('投了');
  await expect(page.locator('.stage')).not.toContainText('投了しました');
  await press('投了する');
  await expect(said).toContainText('投了しました', slow);
  await open(page, 'mahjong/mahjong.hito-play');
  await page.evaluate(() => Object.assign(NS_PLAY.CLOCKS.mahjong.f5, { main: 1, free: 1 }));
  await press('わかった');
  await expect(face).toContainText('1＋1');
  await expect(note).toContainText('引いた牌が、そのまま切られます', slow);

  // ふつうの対局：はじめは時計なし。えらんだ時計を、次も使う。続きを聞いているあいだは、時計が進まない
  await open(page, 'shogi/shogi.big');
  while (await button('わかった').count()) await press('わかった');
  await expect(face).toBeHidden();
  await page.locator('.stage .tclock select').selectOption('b30');
  await expect(face).toContainText('秒読み');
  await at('77'); await at('76');
  await expect(button('1手もどす')).toBeEnabled(slow);
  await page.waitForFunction(() => /^2\d/.test(document.querySelector('.stage .tclock__face').textContent), null, slow);
  await open(page, 'shogi/shogi.big');
  while (await button('わかった').count()) await press('わかった');
  await expect(button('続きから指す')).toBeVisible();
  await expect(page.locator('.stage .tclock select')).toHaveValue('b30');
  await page.waitForTimeout(1600);
  await expect(face).toContainText('30');
  await press('続きから指す');
  await page.waitForFunction(() => /^2\d/.test(document.querySelector('.stage .tclock__face').textContent), null, slow);
  await press('投了'); await press('投了する');
  await expect(said).toContainText('投了しました', slow);
  await press('棋譜を書き出す（KIF）');
  await expect(page.locator('.stage .kifu__text')).toHaveValue(/\n +3 投了$/);   // 2手指したあとの、3手目の番で投了
  expect(errors).toEqual([]);
});

test('Dotted words open a short meaning, the back button only closes it, and the glossary finds words in hiragana', async ({ page }) => {
  const card = page.locator('.wordcard'), word = (t) => page.locator('.stage .word', { hasText: t }).first(), shut = () => card.getByRole('button', { name: '閉じる', exact: true }).click(), head = card.locator('h2');
  // レッスンの中：押すと意味と図が出る。端末の「戻る」では、レッスンから出ずに、説明だけが閉じる
  await open(page, 'chess/chess.waza-pin2');
  await word('ピン').click();
  await expect(head).toHaveText('ピン');
  await expect(card).toContainText('動けなくなった形');
  await expect(card).toContainText('レッスン「ピン：動けない駒を作る」で習います');
  await expect(card.locator('svg.board')).toBeVisible();
  await expect(card.getByRole('button')).toHaveCount(1);   // レッスンの途中では、ほかのレッスンへ飛ばない
  await page.goBack();
  await expect(card).toHaveCount(0);
  await expect(page).toHaveURL(/#\/chess\/chess\.waza-pin2$/);
  // キーボードでも開けて、Escで閉じると、もとの言葉に戻る
  await word('ピン').focus();
  await page.keyboard.press('Enter');
  await expect(card).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(word('ピン')).toBeFocused();
  // まわりの暗い所を押しても閉じる。レッスンは、そのまま続けられる
  await page.waitForTimeout(450);
  await word('ピン').dblclick();   // 2回つづけて押しても、すぐに閉じたりしない
  await page.waitForTimeout(400);
  await page.mouse.click(10, 10);
  await expect(card).toHaveCount(0);
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage .prompt')).toBeVisible();
  // 問題文と、答えたあとの文でも押せる。ボタンやリンクの中には、つけない
  await open(page, 'chess/chess.kachi-stale');
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage .prompt .word')).toHaveText('ステイルメイト');
  await page.locator('.stage .board rect[data-sq="g4"]').last().click();
  await expect(page.locator('.stage .feedback .word')).toHaveText('ステイルメイト');
  expect(await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<button>ピン</button><a href="#">ピン</a><p>ピンと<b>ピン</b></p>'; NS_WORDS.dress(d, 'chess'); return [...d.querySelectorAll('.word')].map((x) => x.parentElement.tagName).join(); })).toBe('P');

  // 説明の中の言葉も押せて、「もどる」で前の言葉へ
  await open(page, 'mahjong/mahjong.mamori-kimeru');
  await word('リーチ').click();
  await card.locator('.word', { hasText: 'テンパイ' }).click();
  await expect(head).toHaveText('テンパイ');
  await expect(card.locator('.tile')).toHaveCount(13);
  await card.getByRole('button', { name: '← もどる' }).click();
  await expect(head).toHaveText('リーチ');
  await shut();
  await expect(card).toHaveCount(0);

  // 対局のコーチのひとことでも押せる
  await open(page, 'go/go.nine');
  while (await page.getByRole('button', { name: 'わかった' }).count()) await page.getByRole('button', { name: 'わかった' }).click();
  await page.locator('.cbub__text .word', { hasText: '呼吸点' }).click();
  await expect(head).toHaveText('呼吸点こきゅうてん');
  await shut();
  // コーチのくわしい講評でも、言葉は文の途中に、まわりと同じ大きさで出る（1つの言葉だけが、別の行に分かれない）
  expect(await page.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = '<div class="coach__line"><b>これはアタリです。</b><span>コウになります。</span><span class="coach__better">こうすれば：シチョウ</span><span class="coach__lesson">ダメを数えます。</span></div>';
    document.querySelector('.stage .coach').append(d);
    NS_WORDS.dress(d, 'go');
    const css = (x) => getComputedStyle(x), out = [...d.querySelectorAll('.word')].map((w) => `${w.textContent} ${css(w).display} ${css(w).fontSize === css(w.parentElement).fontSize && css(w).color === css(w.parentElement).color}`);
    d.remove();
    return out;
  })).toEqual(['アタリ inline true', 'コウ inline true', 'シチョウ inline true', 'ダメ inline true']);

  // 設定でオフにすると、点線が消えて、押せなくなる
  await page.locator('#settingsBtn').click();
  await page.locator('.sheet label', { hasText: '言葉に点線をつける' }).locator('input').uncheck();
  await page.locator('.sheet').getByRole('button', { name: '閉じる', exact: true }).click();
  await expect(page.locator('.stage .word').first()).toHaveCSS('pointer-events', 'none');
  await open(page, 'chess/chess.waza-pin2');
  await expect(page.locator('.stage .word')).toHaveCount(0);
  await page.evaluate(() => NS_SETTINGS.settings.set('words', true));

  // 用語集：ひらがなで引いて、習うレッスンへ進み、「戻る」で用語集に帰る
  await open(page, 'chess');
  await page.locator('.wordslink').click();
  await expect(page.locator('h1')).toHaveText('チェスの用語集');
  await expect(page.locator('.wrow:visible')).toHaveCount(await page.evaluate(() => NS_WORDS.LIST.chess[0].words.length));   // はじめは、1つ目のまとまりだけ開いている
  await page.getByLabel('言葉をさがす').fill('ぴん');
  await expect(page.locator('.wrow:visible')).toHaveCount(1);
  await page.locator('.wrow:visible').click();
  await expect(head).toHaveText('ピン');
  await card.getByRole('button', { name: /習うレッスン/ }).click();
  await expect(page).toHaveURL(/#\/chess\/chess\.waza-pin$/);
  await expect(page.locator('.stage')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/chess\/_words$/);
  await page.getByLabel('言葉をさがす').fill('ぬるぽ');
  await expect(page.locator('.wnote')).toContainText('見つかりませんでした');
  // ほかの3つのゲームも、全部の言葉がならび、図が画面からはみ出さない
  for (const [id, name] of [['shogi', '将棋'], ['go', '囲碁'], ['mahjong', '麻雀']]) {
    await page.locator('.wothers a', { hasText: name }).click();
    await expect(page.locator('h1')).toHaveText(`${name}の用語集`);
    await expect(page.locator('.wrow')).toHaveCount(await page.evaluate((g) => NS_WORDS.all(g).length, id));
    await page.locator('.wrow').first().click();
    await expect(card).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await shut();
    await expect(card).toHaveCount(0);
  }
});

test('The lesson list opens only the current chapter, keeps what the reader opened, and shows how far the first full game is', async ({ page }) => {
  const box = (t) => page.locator('.chap', { hasText: t }), sum = (t) => box(t).locator('summary'), openOnes = page.locator('.chap[open]');
  /** はじめの n レッスンを終えた人として、チェスのページを開く */
  const at = async (n, from = 0) => {
    await page.evaluate(([n, from]) => { NS_STORE.store.update((s) => { s.lessons = {}; }); for (const l of NS_DCHESS.chess.chapters.flatMap((c) => c.lessons).slice(from, from + n)) NS_STORE.store.recordLesson(l.id, { correct: 1, total: 1 }); }, [n, from]);
    await open(page, 'chess');
  };
  const before = (title) => page.evaluate((t) => { const c = NS_DCHESS.chess.chapters, k = c.findIndex((x) => x.title.includes(t)); return c.slice(0, k + 1).reduce((a, x) => a + x.lessons.length, 0); }, title);
  await open(page, 'chess');
  const all = await page.evaluate(() => NS_DCHESS.chess.chapters.length), first = await before('指してみる');
  // はじめての人：1つ目の章だけが開いている。1局指せるまで、あといくつか
  await expect(page.locator('.chap')).toHaveCount(all);
  await expect(openOnes).toHaveCount(1);
  await expect(openOnes).toContainText('まず盤を見る');
  await expect(page.locator('.nextgoal')).toHaveText(`あと${first}レッスンで、最後まで1局指せます`);
  await expect(page.locator('.chapgoal').first()).toContainText('ここまでで、最後まで1局指せます');
  expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(9);   // 前は、スマホで約21画面あった
  // 自分で開いた章は、レッスンから戻っても開いている。指でもキーボードでも、開いたり、たたんだりできる
  await sum('四　どう指すか').click();
  await box('四　どう指すか').locator('.lrow').first().click();
  await expect(page.locator('.stage')).toBeVisible();
  await page.goBack();
  await expect(box('四　どう指すか')).toHaveAttribute('open', '');
  await sum('四　どう指すか').focus();
  await page.keyboard.press('Enter');
  await expect(box('四　どう指すか')).not.toHaveAttribute('open', '');
  await expect(openOnes).toHaveCount(1);
  // 章を終えると、つぎの章だけが開く。終わった章には ✓ がつく
  await at(first);
  await expect(openOnes).toHaveCount(1);
  await expect(openOnes.locator('h2')).toHaveText('四　どう指すか');
  await expect(sum('三　指してみる')).toContainText('✓');
  await expect(page.locator('.chapgoal').first()).toContainText('指せるようになりました');
  await expect(page.locator('.nextgoal')).toContainText('初心者コースが終わります');
  // しぼりこむと、当てはまる章が全部開く。「すべて」で、もとに戻る
  await page.locator('.lfilter__b', { hasText: '対局' }).click();
  const plays = await page.locator('.chap:visible').count();
  await expect(page.locator('.chap[open]:visible')).toHaveCount(plays);
  expect(plays).toBeGreaterThan(2);
  expect(plays).toBeLessThan(all);
  await expect(page.locator('.chapgoal:visible')).toHaveCount(0);
  await page.locator('.lfilter__b', { hasText: 'すべて' }).click();
  await expect(page.locator('.chap:visible')).toHaveCount(all);
  await expect(page.locator('.chap[open]:visible')).toHaveCount(1);
  // 全部ひらく・たたむ
  await page.getByRole('button', { name: '章を全部ひらく' }).click();
  await expect(openOnes).toHaveCount(all);
  await page.getByRole('button', { name: '章を全部たたむ' }).click();
  await expect(openOnes).toHaveCount(0);
  // 途中の章から始めた人には、その章を開く。「あと何レッスン」は、数が合わないので出さない
  await page.reload();
  const five = await before('タダで取られない'), six = await before('はじめの10手');
  await at(5, five);
  await expect(openOnes).toHaveCount(1);
  await expect(openOnes.locator('h2')).toContainText('はじめの10手');
  await expect(page.locator('.nextgoal')).toHaveCount(0);
  await at(six - five, five);
  await expect(openOnes.locator('h2')).toContainText('両取り・ピン・串刺し');
});

test('Similar lessons point to each other: a short entry says where the topic is taught in full, and a later one says which chapter it reviews', async ({ page }) => {
  const note = page.locator('.stage .simi'), link = note.locator('a'), row = (title) => page.locator('.chap .lrow').filter({ has: page.locator('.lrow__t', { hasText: new RegExp(`^${title}$`) }) });
  // 一覧：入口には「くわしくは◯章」、あとのレッスンには「◯章の復習」。ほかのレッスンには、何もつかない
  await open(page, 'chess');
  await page.getByRole('button', { name: '章を全部ひらく' }).click();
  await expect(row('フォーク').locator('.lrow__r')).toHaveText('くわしくは七章');
  await expect(row('両取り（フォーク）').locator('.lrow__r')).toHaveText('七章の復習');
  await expect(row('ナイトの両取り').locator('.lrow__r')).toHaveCount(0);
  await expect(page.locator('.lrow__r')).toHaveCount(await page.evaluate(() => [...Object.keys(NS_SIMILAR.MORE), ...Object.keys(NS_SIMILAR.BACK)].filter((id) => id.startsWith('chess.')).length));

  // 復習のレッスン：はじめに、もどるリンクが出る。2枚目からは出ない
  await open(page, 'chess/chess.tac-fork');
  await expect(note).toHaveText(/七章「両取り・ピン・串刺し」で習う、両取りの復習です。/);
  await expect(link).toHaveText(/見直す『1手で、2つねらう』/);
  await page.getByRole('button', { name: 'わかった' }).click();
  await expect(page.locator('.stage .board, .stage svg').first()).toBeVisible();
  await expect(note).toHaveCount(0);
  await open(page, 'chess/chess.tac-fork');
  await link.click();
  await expect(page).toHaveURL(/#\/chess\/chess\.waza-nani$/);
  await expect(page.locator('.crumb')).toContainText('1手で、2つねらう');
  // 1枚目の説明に、もう案内が書いてあるレッスンと、1つの画面だけを開くリンクでは、出さない
  await open(page, 'chess/chess.fork');
  await expect(page.locator('.stage')).toContainText('あとの章「両取り・ピン・串刺し」で');
  await expect(note).toHaveCount(0);
  await open(page, 'chess/chess.tac-fork/1');
  await expect(page.locator('.stage .look')).toBeVisible();
  await expect(note).toHaveCount(0);

  // 入口のレッスン：はじめは文だけ。終わると、くわしいレッスンへ進むリンクが出る。「つぎへ」は、いつもの次のレッスン
  await open(page, 'go/go.seki');
  await expect(note).toHaveText('セキは、八章「攻め合い」で、くわしく習います。');
  await expect(link).toHaveCount(0);
  await page.getByRole('button', { name: 'わかった' }).click();
  for (const i of [1, 2]) {
    const right = await page.evaluate((i) => { const s = NS_DGO.go.chapters.flatMap((c) => c.lessons).find((l) => l.id === 'go.seki').steps[i], c = s.choices[s.answer]; return typeof c === 'string' ? c : c.t; }, i);
    await page.locator('.stage .choice', { hasText: right }).click();
    await page.getByRole('button', { name: /次へ|レッスンを終える/ }).click();
  }
  await expect(page.locator('.stage h2')).toHaveText('セキ 修了');
  await expect(page.getByRole('button', { name: 'つぎへ：攻め合い' })).toBeVisible();
  await expect(link).toHaveText(/見てみる『セキ：どちらも、取れない』/);
  await link.click();
  await expect(page).toHaveURL(/#\/go\/go\.seme-seki$/);
});

test('A shogi mate that survives interpositions: a far lance is blocked, the right one mates, and only your own pieces stay in hand', async ({ page }) => {
  const sq = (q) => page.locator(`.stage [data-sq="${q}"]`).last(), hand = page.locator('.stage .hand__p'), said = page.locator('.stage .feedback'), info = page.locator('.stage p.note').filter({ hasText: /手/ });
  /** マス q にある駒の字 */
  const on = (q) => page.evaluate((q) => { const r = [...document.querySelectorAll(`.stage [data-sq="${q}"]`)].pop().getBoundingClientRect(); return [...document.querySelectorAll('.stage svg text')].filter((t) => { const b = t.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return x > r.left && x < r.right && y > r.top && y < r.bottom; }).map((t) => t.textContent).join(''); }, q);
  await open(page, 'shogi/shogi.dojo-aigoma/9');
  await expect(hand).toHaveText(['金', '香']);
  // はなれた所から打つと、1三に合駒をされる。次の手で詰まないので、はじめからになる
  await hand.filter({ hasText: '香' }).click();
  await sq('15').click();
  await expect.poll(() => on('13'), { timeout: 15000 }).toMatch(/[歩香桂銀金角飛]/);
  await expect(hand).toHaveText(['金']);
  await hand.filter({ hasText: '金' }).click();
  await sq('21').click();
  await expect(said).toContainText('3手では詰みませんでした');
  await expect(hand).toHaveText(['金', '香'], { timeout: 5000 });
  // 1三香打：玉が逃げても、合駒をされても詰む。詰ませたあとに、相手の持ち駒は出ない
  await hand.filter({ hasText: '香' }).click();
  await sq('13').click();
  await expect(info.filter({ hasText: 'あと1手で詰ませます。' })).toBeVisible({ timeout: 15000 });
  const ran = /[玉王]/.test(await on('22'));
  await hand.filter({ hasText: '金' }).click();
  await sq(ran ? '23' : '21').click();
  await expect(said).toContainText('詰みました');
  await expect(said).toContainText('その駒は動けないので');
  await expect(hand).toHaveCount(0);
  await expect(page.locator('.stage')).not.toContainText('あと1手で詰ませます。');
  // 入れかえる前の問題を、まちがえた記録（もうない問題）は、復習の数に入れない
  await page.evaluate(() => {
    const l = NS_DSHOGI.shogi.chapters.flatMap((c) => c.lessons).find((x) => x.id === 'shogi.dojo-aigoma'), due = { box: 0, miss: 1, due: 1, at: 1 };
    NS_STORE.store.update((st) => { st.reviews = { 'shogi.dojo-aigoma#semoj28': { ...due }, [`shogi.dojo-aigoma#${NS_LESSON.stepKeys(l)[2]}`]: { ...due } }; });
  });
  await open(page, 'shogi');
  const review = page.locator('.lrow', { hasText: '合駒のある3手詰め' }).filter({ hasText: '今日の分' });
  await expect(review).toContainText('今日の分 1問');
  await expect(review.locator('.lrow__s')).toHaveText('1問');
});

test('“This looks wrong” copies which problem it is, and its link opens only that problem without any record', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:8765' });
  const flag = page.locator('.report'), sheet = page.locator('.reportcard'), sq = (s) => page.locator(`.stage .board [data-sq="${s}"]`).last(), text = () => sheet.locator('.report__text').inputValue();
  const state = () => page.evaluate(() => JSON.stringify(NS_STORE.store.state));
  // 番号のついたリンクは、その1問だけを開く
  await open(page, 'chess/chess.waza-knight/3');
  const before = await state();
  await expect(page.locator('.stage .look')).toContainText('この1問だけを開いています');
  await expect(page.locator('.steps i')).toHaveCount(1);
  await expect(page.locator('.stage .prompt')).toContainText('黒のポーンが e5 へ来ました');
  // まちがえたあとに押すと、レッスンの番号・アプリのことば・押した順・いまの盤が入った文になる
  await sq('f3').click();
  await sq('d4').click();
  await expect(page.locator('.stage .feedback')).toContainText('取られました');
  await expect(flag).toHaveText('この問題、おかしいかも');
  await flag.dblclick();
  await expect(sheet).toHaveCount(1);
  await expect(sheet).toContainText('自動では、どこにも送られません');
  await sheet.getByRole('button', { name: '答えがちがう' }).click();
  await sheet.getByLabel('くわしく書く').fill('ルークでも\n取れそう');
  await sheet.getByRole('button', { name: 'コピー', exact: true }).click();
  await expect(sheet.getByRole('button', { name: 'コピーしました ✓' })).toBeVisible();
  const lines = (await page.evaluate(() => navigator.clipboard.readText())).split('\n'), at = (k) => lines.find((x) => x.startsWith(`・${k}：`))?.slice(k.length + 2);
  expect(lines[0]).toBe('【盤戯】この問題、おかしいかも');
  expect(at('気になること')).toBe('答えがちがう');
  expect(at('ひとこと')).toBe('ルークでも 取れそう');
  expect(at('場所')).toBe('チェス「ナイトの両取り」の3番目（全6画面）');
  expect(at('番号')).toBe(`chess.waza-knight の 3（bestmove・${await page.evaluate(() => NS_LESSON.stepKeys(NS_DCHESS.chess.chapters.flatMap((c) => c.lessons).find((l) => l.id === 'chess.waza-knight'))[2])}）`);
  expect(at('アプリのことば')).toContain('ポーンに取られました');
  expect(at('押した順')).toBe('f3 → d4');
  expect(at('盤')).toBe('5rk1/3q1pp1/1p2p3/p2p3P/PP1p4/3bP1P1/2r2P2/RR2Q1K1');   // もとの盤ではなく、取られたあとの盤
  expect(at('アプリ')).toMatch(/^版\d+・画面\d+×\d+/);
  expect(lines).toContain('開く：http://127.0.0.1:8765/#/chess/chess.waza-knight/3');
  // もう一度押すと、えらんだものが消える。端末の「戻る」では、紙だけが閉じて、問題はそのまま
  await sheet.getByRole('button', { name: '答えがちがう' }).click();
  expect(await text()).not.toContain('気になること');
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/chess\.waza-knight\/3$/);
  await expect(page.locator('.stage .feedback')).toContainText('取られました');
  // 最後まで解いても、レッスンの記録はつかない
  for (const again of ['まちがえたあと', '一度で解いたとき']) {
    await page.locator('.stage').getByRole('button', { name: 'もう一度' }).click();
    await sq('f3').click();
    await sq('e5').click();
    await expect(page.locator('.stage .prompt')).toContainText('残った駒', { timeout: 15000 });
    await sq('e5').click();
    await sq('d3').click();
    await page.getByRole('button', { name: '終える', exact: true }).click();
    await expect(page.locator('.stage')).toContainText('6画面のうち、3番目だけを開いていました');
    expect(await state(), again).toBe(before);
  }
  await page.getByRole('button', { name: 'レッスンをはじめから' }).click();
  await expect(page.locator('.steps i')).toHaveCount(6);
  // 説明カードでも、ない番号のリンクでも、こわれない
  await expect(flag).toHaveText('この説明、おかしいかも');
  await flag.click();
  expect(await text()).toContain('「ナイトの両取り」の1番目（全6画面）');
  await sheet.getByRole('button', { name: '閉じる', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await open(page, 'chess/chess.waza-knight/99');
  await expect(page.locator('.steps i')).toHaveCount(6);
  await expect(page.locator('.stage .look')).toHaveCount(0);

  // 今日の1問では、もとのレッスンの番号とリンクになる
  await finish(page, 'shogi', 30);
  await open(page, 'shogi/_daily');
  const prompt = await page.locator('.stage .prompt').innerText();
  await flag.click();
  expect(await text()).toContain('・「今日の1問（');
  const link = /開く：\S+#\/(\S+)/.exec(await text())[1];
  expect(link).toMatch(/^shogi\/shogi\.[a-z0-9-]+\/\d+$/);
  await open(page, link);
  await expect(page.locator('.stage .look')).toBeVisible();
  const same = (t) => t.replace(/（\d+\/\d+）|\s/g, '');
  expect(same(prompt)).toContain(same(await page.locator('.stage .prompt').innerText()).slice(-12));

  // 対局：ここまでの手順が入る
  await open(page, 'go/go.nine/2');
  await expect(page.locator('.stage .look')).toContainText('この1局だけ');
  await page.locator('.stage .board [data-sq="40"]').click();
  await expect(page.locator('.kifu, .stage .cbub__text').first()).toBeVisible();
  await expect(page.locator('.stage .gocaps')).toContainText('2手目', { timeout: 30000 });   // 白が打つまで待つ
  await flag.click();
  await sheet.getByRole('button', { name: 'コーチがおかしい' }).click();
  expect(await text()).toMatch(/^【盤戯】この対局、おかしいかも\n・気になること：コーチがおかしい\n[\s\S]*・盤：[\s\S]*・相手など：相手の強さ じどう[\s\S]*・手順：黒5の五 白\dの./);
  await sheet.getByRole('button', { name: '閉じる', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await page.waitForTimeout(450);

  // コピーできない画面では、文を出して選んでおく。ほかのアプリへ送るボタンは、使える端末だけに出る
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); navigator.share = async (d) => { window.shared = d.text; }; });
  await page.setViewportSize({ width: 320, height: 640 });
  await flag.click();
  await sheet.getByRole('button', { name: 'コピー', exact: true }).click();
  await expect(sheet.locator('.report__note')).toContainText('長押しして');
  expect(await sheet.locator('.report__text').evaluate((t) => t.selectionEnd - t.selectionStart === t.value.length && t.value.length > 100)).toBeTruthy();
  await sheet.getByRole('button', { name: '共有（ほかのアプリへ送る）' }).click();
  expect(await page.evaluate(() => window.shared)).toBe(await text());
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.reportcard').scrollWidth <= document.querySelector('.reportcard').clientWidth)).toBeTruthy();
});

test('A skipped problem keeps its finish button, and a board piece can replace the one picked in hand', async ({ page }) => {
  // チェス「キングとポーンで勝ちきる」が「今日の1問」に出たとき：とばしたあとに駒を動かしても、終わりのボタンが残る
  await open(page, 'chess');
  await page.evaluate(() => NS_STORE.store.update((s) => { s.lessons = { 'chess.kpk-play': { done: true, correct: 1, total: 1, at: Date.now() } }; }));
  await open(page, 'chess/_daily');
  const end = page.getByRole('button', { name: 'レッスンを終える' }), said = page.locator('.stage .feedback');
  const at = (q) => page.locator(`.stage [data-sq="${q}"]`).last().click(), hand = page.locator('.stage .hand__p');
  await page.getByRole('button', { name: 'わからないので次へ' }).click();
  await expect(said).toContainText('とばしました');
  const [king, to] = await page.evaluate(() => {
    const text = document.querySelector('.stage .prompt').textContent;
    const { board } = NS_DCHESS.chess.chapters.flatMap((c) => c.lessons).find((l) => l.id === 'chess.kpk-play').steps.find((s) => s.type === 'kpkplay' && text.endsWith(s.prompt.slice(-12)));
    const k = Object.keys(board).find((q) => board[q] === 'K');
    return [k, NS_CHESS.legalMoves(board, k, { w: 8, h: 8 })[0]];
  });
  await at(king); await at(to);
  await expect(page.getByRole('button', { name: '1手もどす' })).toBeEnabled();
  await expect(end).toBeVisible();
  await end.click();
  await expect(page.locator('.stage')).toContainText('「復習」から解き直せます');

  // 将棋：持ち駒を選んだあとに盤の自分の駒を押すと、その駒に選び直せる（駒を動かす問題と、何手かかけて詰ます問題）
  for (const [id, moves, want] of [['shogi.mamori-dochira', ['38', '29'], 'その手です'], ['shogi.pat-3te', ['45', '34'], '王手が続いていません']]) {
    await open(page, `shogi/${id}`);
    await page.getByRole('button', { name: 'わかった' }).click();
    await hand.last().click();
    for (const q of moves) await at(q);
    await expect(said).toContainText(want);
  }
});

test('Cached app loads without a network connection after first visit', async ({ page, context }) => {
  await page.goto('http://127.0.0.1:8765/#/chess', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.training__title')).toBeVisible({ timeout: 90000 });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once:true }));
    }
  });
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.training__title')).toBeVisible({ timeout: 90000 });
  await expect(page.locator('.training__step')).toHaveCount(3);
});
