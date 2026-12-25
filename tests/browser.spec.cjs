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
