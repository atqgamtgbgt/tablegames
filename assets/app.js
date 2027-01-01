// ── js/app.js ───────────────────────────────────────────────
const NS_APP = (async () => {
  const { store } = NS_STORE;
  const { sfx } = NS_AUDIO;
  const { settings, DETAILS, TEXT_SIZES } = NS_SETTINGS;
  const { LessonRunner, stepKeys, legacyStepKeys, stepIndexOf, goSolutions } = NS_LESSON;
  const { KIND_JA, lessonFor } = NS_COACH;
  const { chess } = NS_DCHESS;
  const { shogi } = NS_DSHOGI;
  const { mahjong } = NS_DMAHJONG;
  const { go } = NS_DGO;
  // app.js — 画面の組み立てとルーティング。
  // ルートは #/ , #/chess , #/chess/chess.rook の3階層だけ。








  const GAMES = { chess, shogi, go, mahjong };
  // 問題のIDは、どの問題も動かす前（起動直後）に一度だけ作っておく
  for (const g of Object.values(GAMES)) for (const c of g.chapters) for (const l of c.lessons) stepKeys(l);
  // 改行をまたぐ空白は、前後どちらかが日本語かタグなら消し、英数字どうしなら半角スペース1つにする
  const tidy = (str) => str.replace(/[ \t]*\n\s*/g, (m, at, all) => {
    const a = all[at - 1] || '', b = all[at + m.length] || '';
    return /[^\x00-\x7f]|[<>]/.test(a) || /[^\x00-\x7f]|[<>]/.test(b) ? '' : ' ';
  });
  const tidyDeep = (v) => {
    if (typeof v === 'string') return tidy(v);
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = tidyDeep(v[i]); return v; }
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
      for (const k of Object.keys(v)) v[k] = tidyDeep(v[k]);
    }
    return v;
  };
  for (const g of Object.values(GAMES)) {
    for (const k of ['blurb', 'name']) if (typeof g[k] === 'string') g[k] = tidy(g[k]);
    for (const c of g.chapters) for (const l of c.lessons) { l.desc = l.desc && tidy(l.desc); l.steps.forEach(tidyDeep); }
  }
  // 検算スクリプト（tools/verify_puzzles.py）が問題とエンジンを読み出すための入口。URL に ?export を付けて開いたときだけ作る
  if (new URLSearchParams(location.search).has('export')) {
    window.__bangi = {
      games: GAMES, chess: NS_CHESS, shogi: NS_SHOGI, mahjong: NS_MAHJONG, coach: NS_COACH, tasks: THINK_TASKS_FACTORY(),
      tsume: { book: NS_LESSON.TSUME_BOOK, key: NS_LESSON.tsumeKey, moveKey: NS_LESSON.shogiMoveKey },
    };
  }
  const $ = (s) => document.querySelector(s);
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const flat = (g) => g.chapters.flatMap((c) => c.lessons);

  function toast(msg, ms = 2600) {
    // 前のお知らせが残っていると同じ場所に重なるので、消してから出す
    for (const old of document.querySelectorAll('.toast')) old.remove();
    const t = el('div', 'toast', msg);
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms);
  }

  /** 保存した進捗を、ブラウザが空き容量の整理などで消す対象から外してもらう（対応するブラウザだけ・1回だけ） */
  let persistAsked = false;
  function askPersist() {
    if (persistAsked || !navigator.storage?.persist) return;
    persistAsked = true;
    navigator.storage.persisted().then((ok) => ok || navigator.storage.persist()).catch(() => { });
  }

  /**
   * 以前の版のID（解説の文章まで含めて計算していたもの・何問目かの番号）で付いている復習の記録を、
   * 新しいIDに付け替える。付け替えたあとは何もしないので、何度実行しても結果は同じ
   */
  function migrateReviewKeys() {
    const moves = [];
    for (const g of Object.values(GAMES)) for (const c of g.chapters) for (const l of c.lessons) {
      const now = stepKeys(l), old = legacyStepKeys(l);
      l.steps.forEach((_, i) => {
        for (const k of [old[i], String(i)]) if (k !== now[i]) moves.push([`${l.id}#${k}`, `${l.id}#${now[i]}`]);
      });
    }
    const live = moves.filter(([from]) => { const r = store.state.reviews[from]; return r && !r.cleared; });
    if (!live.length) return;
    store.update((s) => {
      for (const [from, to] of live) {
        const r = s.reviews[from], cur = s.reviews[to];
        if (!r || r.cleared) continue;
        if (!cur || (cur.at || 0) < (r.at || 0)) s.reviews[to] = { ...r };   // 新しい方の記録を残す
        s.reviews[from] = { cleared: true, at: Date.now() };   // 古いIDは「済」にして、ほかの端末から戻ってこないようにする
      }
    });
  }

  /** パネルをダイアログとして扱う：Escで閉じる・開いたらフォーカスを移す・閉じたら元へ戻す */
  function wireSheet(sheet, card, close = () => sheet.remove()) {
    const opener = document.activeElement;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    const h = card.querySelector('h2');
    if (h) { h.id = h.id || `sheet-h-${Date.now()}`; card.setAttribute('aria-labelledby', h.id); }
    card.tabIndex = -1;
    card.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      // フォーカスをパネルの中にとどめる（背後の画面へ抜けないように）
      const items = [...card.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((x) => !x.disabled && x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === card || !card.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !card.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    new MutationObserver((_, obs) => {
      if (!sheet.isConnected) { document.removeEventListener('keydown', onKey); obs.disconnect(); opener?.focus?.(); }
    }).observe(document.body, { childList: true });
  }

  /**
   * 下から紙を出す（言葉の説明・「おかしいかも」）。端末の「戻る」では、画面を移らずに、紙だけを閉じる。
   * 戻り値は、閉じる関数。close(true) は、このあとすぐ別の画面へ移るとき（「戻る」のための記録を、そのまま使う）
   */
  let paperOpen = false;
  function openPaper(sheet, card) {
    paperOpen = true;
    let pushed = false;
    const onBack = () => close(true);
    function close(gone = false) {
      if (!sheet.isConnected) return;
      window.removeEventListener('popstate', onBack);
      sheet.remove();
      if (gone || !pushed || !history.state?.paper) return void (paperOpen = false);
      // 「戻る」のために足した記録を、取りのぞく。終わるまで、つぎの紙は開かない
      const ready = () => { clearTimeout(timer); window.removeEventListener('popstate', ready); paperOpen = false; }, timer = setTimeout(ready, 400);
      window.addEventListener('popstate', ready);
      history.back();
    }
    try { history.pushState({ paper: true }, ''); pushed = true; } catch { /* 「戻る」で閉じられないだけ */ }
    window.addEventListener('popstate', onBack);
    // まわりの暗い所を押すと閉じる。出した直後は、2回つづけて押した2回目なので、閉じない
    const born = performance.now();
    sheet.addEventListener('click', (e) => { if (e.target === sheet && performance.now() - born > 350) close(); });
    document.body.appendChild(sheet);
    wireSheet(sheet, card, close);
    return close;
  }

  // ── 言葉の説明（words.js） ───────────────────────────────
  /** 言葉の図を描く。'レッスンID#番号' なら、そのレッスンの説明カードと同じ図。図がなければ false */
  function wordFigure(host, game, e) {
    const [id, n] = typeof e.f === 'string' ? e.f.split('#') : [];
    const f = id ? flat(GAMES[game]).find((l) => l.id === id)?.steps[n] : e.f;
    if (!f) return false;
    // 牌の列：「持っている牌」「待ち」のように、名前をつけて並べる
    for (const [label, sets] of f.rows || []) {
      const row = el('div', 'wordcard__row', label ? `<span>${label}</span>` : ''), line = el('div', 'wordcard__sets');
      for (const tiles of sets) { const box = el('div'); line.appendChild(box); NS_TILES.renderTiles(box, tiles, { disabled: true, tight: true }); }
      row.appendChild(line);
      host.appendChild(row);
    }
    NS_LESSON.showFigure(host, game, f);
    if (f.hand) host.appendChild(el('p', 'note', `持ち駒：${Object.keys(f.hand).map((k) => NS_SHOGI.PIECE_JA[k]).join('・')}`));
    return true;
  }
  /**
   * 言葉の短い説明を、下から出す。説明の中の言葉も押せて、「もどる」でもとの言葉へ戻れる。
   * link ＝ くわしく習うレッスンへのボタンを出す（レッスンの途中では出さない）
   */
  function openWord(game, w, { link = false } = {}) {
    if (paperOpen || !NS_WORDS.get(game, w)) return;
    const sheet = el('div', 'sheet sheet--word'), card = el('div', 'sheet__card wordcard'), trail = [];
    card.style.setProperty('--tone', `var(--${game})`);
    const head = el('h2'), body = el('div'), row = el('div', 'sheet__row');
    card.append(head, body, row);
    sheet.appendChild(card);
    const show = (e) => {
      head.innerHTML = `${e.w}${e.r ? `<small>${e.r}</small>` : ''}`;
      body.innerHTML = '';
      const m = el('p', 'wordcard__m', e.m), fig = el('div', 'wordcard__fig');
      NS_WORDS.dress(m, game, [e.w]);
      body.appendChild(m);
      fig.inert = true;   // 図は見るだけ
      if (wordFigure(fig, game, e)) {
        body.appendChild(fig);
        if (e.c) { const c = el('p', 'wordcard__c', e.c); NS_WORDS.dress(c, game, [e.w]); body.appendChild(c); }
      }
      const l = e.l && flat(GAMES[game]).find((x) => x.id === e.l);
      if (l && !link && location.hash.split('/')[2] !== l.id) body.appendChild(el('p', 'wordcard__l', `レッスン「${l.title}」で習います。`));
      row.innerHTML = '';
      const button = (label, cls, fn) => { const b = el('button', `btn${cls}`, label); b.addEventListener('click', fn); row.appendChild(b); return b; };
      button('閉じる', '', () => close());
      if (trail.length) button('← もどる', ' btn--ghost', () => { show(trail.pop()); card.focus(); });
      // 用語集から開いたときは、レッスンへ進める（説明のぶんの「戻る」を、レッスンに置きかえる）
      if (l && link) button(`<small>習うレッスン</small>${l.title}`, ' btn--ghost wordcard__go', () => { close(true); location.replace(`#/${game}/${l.id}`); });
      card.scrollTop = 0;
    };
    const go = (t) => { const e = NS_WORDS.get(game, t.dataset.w); if (!e) return; trail.push(NS_WORDS.get(game, w)); w = e.w; show(e); card.focus(); };
    card.addEventListener('click', (ev) => { const t = ev.target.closest('.word'); if (t) go(t); });
    card.addEventListener('keydown', (ev) => { const t = ev.target.closest('.word'); if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); go(t); } });

    show(NS_WORDS.get(game, w));
    const close = openPaper(sheet, card);
  }
  // 点線のついた言葉を押したとき（レッスン・対局のコーチ・用語集のどこでも）
  {
    const tap = (t) => openWord(t.dataset.game, t.dataset.w, { link: !t.closest('.stage') });
    const wordAt = (e) => { const t = e.target.closest?.('.word'); return t?.isConnected && !t.closest('.sheet--word') ? t : null; };
    document.addEventListener('click', (e) => { const t = wordAt(e); if (t) tap(t); });
    document.addEventListener('keydown', (e) => { const t = (e.key === 'Enter' || e.key === ' ') && wordAt(e); if (t) { e.preventDefault(); tap(t); } });
  }

  // ── この問題、おかしいかも ───────────────────────────────
  //    どの問題かが分かる文を作って、コピーする。自動では、どこにも送らない
  const REPO = 'https://github.com/atqgamtgbgt/tablegames';
  const REPORT_WHY = { 問題: ['答えがちがう', '説明がわからない'], 説明: ['まちがっている', 'わからない'], 対局: ['コーチがおかしい', '相手がおかしい'] };
  /**
   * 画面に出ている問題の、もとのレッスンと番号。今日の1問・復習テスト・自分の悪手からなど、よそから出した問題は、中身をくらべて探す。
   * その場で作った問題（詰碁ドリルなど）は、もとがないので null
   */
  function sourceOf(g, lesson, step) {
    const home = flat(g).find((l) => l.id === lesson.id);
    if (home) return { lesson: home, i: home.steps.indexOf(step) };
    if (step.fromId) { const l = flat(g).find((x) => x.id === step.fromId), i = l ? stepIndexOf(l, step.fromKey) : -1; if (i >= 0) return { lesson: l, i }; }
    const OUT = new Set(['prompt', 'fromLesson', 'fromId', 'fromKey', 'mistakeId', 'retryAsMistake']);
    const body = (st) => JSON.stringify(st, (k, v) => (OUT.has(k) ? undefined : v)), want = body(step);
    const same = problemPool(g).filter((p) => p.step.type === step.type && body(p.step) === want);
    // 中身が同じ問題が2つあるときは、問題の文も同じほうを選ぶ
    const hit = same.find((p) => standalone(p.step, '').prompt === step.prompt) || same[0];
    return hit ? { lesson: hit.lesson, i: hit.i } : null;
  }
  const appVersion = () => /[?&]v=(\d+)/.exec(document.querySelector('script[src*="app.js"]')?.src || '')?.[1] || '？';
  const deviceName = () => {
    const ua = navigator.userAgent, pick = (list) => (list.find(([re]) => re.test(ua)) || [])[1];
    const os = pick([[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Mac OS X/, navigator.maxTouchPoints > 1 ? 'iPad' : 'Mac'], [/Windows/, 'Windows'], [/Linux|CrOS/, 'パソコン']]) || '端末は不明';
    const by = pick([[/Line\//, 'LINE'], [/EdgA?\/|EdgiOS/, 'Edge'], [/FxiOS|Firefox/, 'Firefox'], [/SamsungBrowser/, 'Samsung'], [/CriOS|Chrome/, 'Chrome'], [/Safari/, 'Safari']]) || '';
    const home = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    return `${os}${by ? `の${by}` : ''}${home ? '（ホーム画面から）' : ''}`;
  };
  /** 問題・説明・対局のどれか（ボタンの「この◯◯、おかしいかも」から読む） */
  const reportKind = (run) => /この(.+?)、/.exec(run.host.querySelector('.report')?.textContent || '')?.[1] || '問題';
  /** 伝えるための文。run ＝ 動いているレッスン（LessonRunner） */
  function reportText(run, { why = '', memo = '' } = {}) {
    const { lesson, step } = run, g = GAMES[lesson.game], src = sourceOf(g, lesson, step), stage = run.host.querySelector('.stage');
    const cut = (t, n) => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length > n ? `${x.slice(0, n - 1)}…` : x; };
    const seen = (q) => [...(stage?.querySelectorAll(q) || [])].filter((n) => n.offsetParent !== null), says = (q) => seen(q).map((n) => n.innerText).join(' ');
    const home = src && src.lesson.id === lesson.id, out = [`【盤戯】この${reportKind(run)}、おかしいかも`], add = (k, v) => { if (v) out.push(`・${k}：${v}`); };
    add('気になること', why);
    add('ひとこと', memo.trim().replace(/\s*\n\s*/g, ' '));
    if (src) {
      add('場所', `${g.name}「${src.lesson.title}」の${src.i + 1}番目（全${src.lesson.steps.length}画面）${home ? '' : `・「${lesson.title}」で出た問題`}`);
      add('番号', `${src.lesson.id} の ${src.i + 1}（${step.type}・${stepKeys(src.lesson)[src.i]}）`);
    } else {
      add('場所', `${g.name}「${lesson.title}」の${run.pos + 1}番目（${step.type}）`);
      add('中身', cut(JSON.stringify(step, (k, v) => (['fromLesson', 'retryAsMistake', 'why', 'prompt'].includes(k) ? undefined : v)), 900));
    }
    add('問題の文', cut(`${run.titleEl.textContent} ${run.promptEl.textContent}`, 160));
    const play = reportKind(run) === '対局';
    add('画面の文', cut(says('.note:not(.look)'), 140));
    add('アプリのことば', cut(says('.feedback, .cbub__text, .coach__line'), 260));
    add('押した順', run.log.slice(-10).join(' → '));
    for (const h of seen('.boardwrap')) if (h._board) add('盤', h._board.text());
    for (const h of seen('.hand')) add(h.querySelector('.hand__label')?.textContent || '持ち駒', [...h.querySelectorAll('.hand__p')].map((b) => b.textContent.trim()).join('・') || 'なし');
    const trace = run.trace?.();
    if (play) add('相手など', seen('.ailevel, .tclock[data-on="1"] .tclock__pick').filter((n) => n.querySelector('select')).map((n) => `${n.firstChild.textContent.trim()} ${n.querySelector('select').selectedOptions[0]?.textContent}`).join('・'));
    if (trace) add(g.id === 'mahjong' ? '場' : '手順', trace);
    else for (const h of seen('.tiles').slice(0, 4)) add('牌', NS_TILES.tilesText([...h.querySelectorAll('[data-t]')].map((t) => t.dataset.t)));
    add('アプリ', `版${appVersion()}・画面${innerWidth}×${innerHeight}・${deviceName()}`);
    if (src) out.push(`開く：${location.origin}${location.pathname}#/${g.id}/${src.lesson.id}/${src.i + 1}`);
    out.push(`コード：${REPO}`);
    return out.join('\n');
  }
  /** 気になることを選んで、文をコピーする紙。対局や問題は、そのまま続けられる */
  function openReport(run) {
    if (paperOpen) return;
    const sheet = el('div', 'sheet sheet--word'), card = el('div', 'sheet__card wordcard reportcard');
    card.style.setProperty('--tone', `var(--${run.lesson.game})`);
    const kind = reportKind(run);
    card.append(el('h2', null, `この${kind}、おかしいかも`),
      el('p', 'wordcard__m', `どの${kind}のことかが分かる文を、コピーできます。Claudeなど、伝えたい相手に、そのままはりつけてください。`));
    let why = '';
    const chips = el('div', 'report__why');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', '気になること');
    const memo = el('textarea', 'report__memo');
    memo.rows = 2;
    memo.placeholder = 'くわしく書く（なくても大丈夫です）';
    memo.setAttribute('aria-label', 'くわしく書く');
    const more = el('details', 'report__more', '<summary>コピーされる文を見る</summary>'), view = el('textarea', 'report__text');
    view.readOnly = true;
    view.rows = 8;
    view.setAttribute('aria-label', 'コピーされる文');
    more.appendChild(view);
    const text = () => reportText(run, { why, memo: memo.value }), fresh = () => { view.value = text(); note.textContent = ''; copy.textContent = 'コピー'; };
    for (const w of [...REPORT_WHY[kind], '絵がおかしい', 'ボタンが動かない']) {
      const b = el('button', 'report__b', w);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { why = why === w ? '' : w; for (const x of chips.children) x.setAttribute('aria-pressed', String(x.textContent === why)); fresh(); });
      chips.appendChild(b);
    }
    memo.addEventListener('input', fresh);
    const row = el('div', 'sheet__row'), copy = el('button', 'btn', 'コピー'), note = el('p', 'report__note');
    note.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      view.value = text();
      try {
        await navigator.clipboard.writeText(view.value);
        copy.textContent = 'コピーしました ✓';
        note.textContent = '伝えたい相手に、はりつけてください。';
      } catch {
        // コピーできない画面では、文を出して、選んでおく
        more.open = true;
        view.focus();
        view.select();
        note.textContent = '下の文を長押しして、コピーしてください。';
      }
    });
    row.appendChild(copy);
    if (navigator.share) {
      const send = el('button', 'btn btn--ghost', '共有');
      send.setAttribute('aria-label', '共有（ほかのアプリへ送る）');
      send.addEventListener('click', async () => { try { await navigator.share({ text: text() }); } catch { /* 送るのをやめただけ */ } });
      row.appendChild(send);
    }
    const shut = el('button', 'btn btn--ghost', '閉じる');
    shut.addEventListener('click', () => close());
    row.appendChild(shut);
    card.append(chips, memo, row, note, more, el('p', 'report__safe', '自動では、どこにも送られません。'));
    fresh();
    sheet.appendChild(card);
    const close = openPaper(sheet, card);
  }

  /** 用語集のページ：言葉を、まとまりごとに並べる。さがす欄で、ひらがなでも引ける */
  function viewWords(gameId) {
    const g = GAMES[gameId], root = el('div', 'shell'), total = NS_WORDS.all(g.id).length;
    root.style.setProperty('--tone', `var(--${g.id})`);
    root.appendChild(el('div', 'crumb', `<a href="#/${g.id}">${g.name}</a> ／ 用語集`));
    root.appendChild(el('div', 'hero', `<h1>${g.name}の用語集</h1><p>${total}の言葉を、短い説明で引けます。レッスンの中でも、点線のついた言葉を押すと、同じ説明が出ます。</p>`));
    const find = el('input', 'wsearch');
    find.type = 'search';
    find.placeholder = 'さがす（ひらがなでもOK）';
    find.setAttribute('aria-label', '言葉をさがす');
    find.autocomplete = 'off';
    const note = el('p', 'note wnote');
    note.setAttribute('role', 'status');
    root.append(find, note);
    const parts = NS_WORDS.LIST[g.id].map(({ title, words }, k) => {
      const box = el('details', 'wgroup'), list = el('div', 'llist');
      box.open = k === 0;
      const count = el('small');
      const head = el('summary', '', title);
      head.appendChild(count);
      box.append(head, list);
      const rows = words.map((e) => {
        const b = el('button', 'wrow', `<b>${e.w}</b>${e.r ? `<small>${e.r}</small>` : ''}<span>${e.m.split('。')[0]}。</span>`);
        b.addEventListener('click', () => openWord(g.id, e.w, { link: true }));
        list.appendChild(b);
        return [e, b];
      });
      root.appendChild(box);
      return { box, rows, count, first: k === 0 };
    });
    const narrow = () => {
      const q = find.value.trim(), hit = new Set(NS_WORDS.search(g.id, q));
      for (const { box, rows, count, first } of parts) {
        for (const [e, b] of rows) b.hidden = !hit.has(e);
        const n = rows.filter(([e]) => hit.has(e)).length;
        count.textContent = `${n}語`;
        box.hidden = !n;
        box.open = q ? n > 0 : first;
      }
      note.textContent = !q ? '' : hit.size ? `${hit.size}語 見つかりました。` : '見つかりませんでした。ほかの言い方でも、さがしてみてください。';
    };
    find.addEventListener('input', narrow);
    narrow();
    const others = Object.values(GAMES).filter((x) => x !== g).map((x) => `<a href="#/${x.id}/_words" style="--tone:var(--${x.id})">${x.name}</a>`).join('');
    root.appendChild(el('p', 'wothers', `ほかの用語集：${others}`));
    return root;
  }

  // ── 盤の模様（カードの背景） ───────────────────────────────
  function pattern(game) {
    if (game === 'chess') {
      let r = '';
      for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++)
        if ((x + y) % 2 === 0) r += `<rect x="${x * 20}" y="${y * 20}" width="20" height="20"/>`;
      return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="currentColor">${r}</svg>`;
    }
    if (game === 'shogi') {
      let r = '';
      for (let x = 0; x <= 10; x++) r += `<line x1="${x * 20}" y1="0" x2="${x * 20}" y2="120"/>`;
      for (let y = 0; y <= 6; y++) r += `<line x1="0" y1="${y * 20}" x2="200" y2="${y * 20}"/>`;
      return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" stroke="currentColor" stroke-width="1.5">${r}</svg>`;
    }
    if (game === 'go') {
      let r = '';
      for (let x = 0; x <= 10; x++) r += `<line x1="${x * 20}" y1="0" x2="${x * 20}" y2="120"/>`;
      for (let y = 0; y <= 6; y++) r += `<line x1="0" y1="${y * 20}" x2="200" y2="${y * 20}"/>`;
      for (const [x, y, f] of [[3, 2, 1], [4, 3, 0], [5, 2, 1], [6, 4, 0], [8, 3, 1], [7, 2, 0], [4, 4, 1]]) {
        r += `<circle cx="${x * 20}" cy="${y * 20}" r="8" ${f ? 'fill="currentColor"' : 'fill="none" stroke-width="2.4"'}/>`;
      }
      return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" stroke="currentColor" stroke-width="1.5" fill="none">${r}</svg>`;
    }
    let r = '';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++)
      r += `<rect x="${x * 30 + 4}" y="${y * 32 + 4}" width="22" height="26" rx="3"/>`;
    return `<svg viewBox="0 0 200 128" preserveAspectRatio="xMidYMid slice" fill="currentColor">${r}</svg>`;
  }

  // ── いまの段階：どこまで習ったかを見て、すすめるものを選ぶ ──────────────
  /**
   * done・todo：終わったレッスンと、まだのレッスン（順番どおり。todo の先頭が「つぎのレッスン」）
   * skipped：最初のレッスンをやらずに、先の章から始めた人（ルールを知っている人）
   * near(l)：いますすめてよいレッスンか。基本の章（「もっと強くなる」より前）と、いまの章の次の章まで
   */
  function stageOf(g) {
    const lessons = flat(g), chapterOf = (l) => g.chapters.findIndex((c) => c.lessons.includes(l));
    const done = lessons.filter((l) => store.isDone(l.id)), todo = lessons.filter((l) => !store.isDone(l.id));
    const skipped = done.length >= 3 && todo[0] === lessons[0];
    const basic = g.chapters.findIndex((c) => /強くなる/.test(c.title)) - 1;
    const reach = !todo.length || skipped ? g.chapters.length : Math.max(basic, chapterOf(todo[0]) + 1);
    return { lessons, done, todo, skipped, near: (l) => chapterOf(l) <= reach };
  }
  /** 期限の来た復習。いまもある問題だけを数える（中身を直してIDが変わった問題の、古い記録は数えない） */
  function dueReviews(g) {
    const lessons = flat(g), now = Date.now();
    return store.pendingReviews(`${g.id}.`).filter((r) => {
      if ((r.due || 0) > now) return false;
      const l = lessons.find((x) => x.id === r.lessonId);
      const n = l ? stepIndexOf(l, r.stepKey) : -1;
      return n >= 0 && l.steps[n].type !== 'teach';
    });
  }
  /**
   * 「自分の悪手から」の問題。復習テスト（強くなるコース・道場）で間違えた問題も入っているので、
   * まだずっと先の章のものは、そこまで進んでから出す
   */
  function myMistakes(g) {
    const st = stageOf(g);
    return store.pendingMistakes(g.id).filter((m) => {
      const from = m.kind === 'drill' && st.lessons.find((l) => l.title === m.from);
      return !from || st.near(from);
    });
  }
  /**
   * 最近10局でコーチが min 回以上指摘した種類のうち、いちばん多いもの。
   * 練習するレッスンがまだずっと先の章にあるものは飛ばす（そこまで進んでから、すすめる）
   */
  function weakPoint(g, min) {
    const wk = store.weakness(g.id, 10), st = stageOf(g);
    if (wk.games < 2) return null;
    for (const [kind, count] of Object.entries(wk.total || {}).sort((a, b) => b[1] - a[1])) {
      const lesson = count >= min && KIND_JA[kind] && st.lessons.find((l) => l.id === lessonFor(g.id, kind));
      if (lesson && st.near(lesson)) return { kind, count, games: wk.games, lesson };
    }
    return null;
  }

  // ── 画面 ───────────────────────────────────────────────
  /**
   * 今日のコーチの提案を1つ選ぶ。いちばん最近に触ったゲームを優先して、
   * ① 今日の復習 ② 自分の悪手から ③ 最近の苦手の練習 ④ 次のレッスン ⑤ 全部終わっていれば対局 の順に見る
   */
  function coachPlan() {
    const now = Date.now();
    const games = Object.values(GAMES);
    const lastDay = (g) => {
      const tr = store.trend(g.id) || {};
      const days = Object.keys(tr.d || {}).sort();
      const d = days[days.length - 1] || '';
      const r = tr.r?.length ? new Date(tr.r[tr.r.length - 1][0]).toLocaleDateString('sv-SE') : '';
      const touched = flat(g).some((l) => store.isDone(l.id)) ? '0000-00-01' : '';
      // 持ち点に数えない盤（小さな盤やドリル）の対局も「最近触った」に入れる
      const at = store.record(g.id).at;
      const p = at ? new Date(at).toLocaleDateString('sv-SE') : '';
      return [d, r, p, touched].sort().pop();
    };
    const active = games.map((g) => ({ g, d: lastDay(g) })).filter((x) => x.d).sort((a, b) => (a.d < b.d ? 1 : -1)).map((x) => x.g);
    if (!active.length) {
      return { game: null, mood: 'happy', text: 'はじめまして！ 下から気になるゲームを1つ選んで、最初のレッスンから始めましょう。1レッスンは数分で終わります。', href: null };
    }
    const order = [...active, ...games.filter((g) => !active.includes(g))];
    // ① 今日の復習（期限が来た問題）
    for (const g of order) {
      const due = dueReviews(g);
      if (due.length) {
        const cnt = {};
        for (const r of due) cnt[r.lessonId] = (cnt[r.lessonId] || 0) + 1;
        const lid = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
        return { game: g.id, mood: 'think', text: `${g.name}に、今日の復習が${due.length}問あります。忘れかけたころに解き直すのが、いちばん身につきます。`,
          label: `${g.name}の復習をする`, href: `#/${g.id}/${lid}/review` };
      }
    }
    // ② 自分の悪手から（対局で指摘された手）
    for (const g of order) {
      // 期限が来た問題だけを数える（全部を数えると、解いた直後でも「たまっています」と出続け、次のレッスンを勧められなかった）
      const m = myMistakes(g).filter((x) => (x.due || 0) <= now).length;
      if (m >= 2) {
        return { game: g.id, mood: 'hmm', text: `${g.name}の対局で指摘された手が、${m}問たまっています。解き直すと、同じミスが減っていきます。`,
          label: '自分の悪手から解く', href: `#/${g.id}/_mine` };
      }
    }
    const g0 = active[0];
    // ③ 最近の苦手（いちばん最近のゲームの、最近10局）
    const wp = weakPoint(g0, 3);
    if (wp) {
      return { game: g0.id, mood: 'think', text: `最近の${g0.name}で多いのは「${KIND_JA[wp.kind]}」です（${wp.games}局で${wp.count}回）。今日は「${wp.lesson.title}」で、ここを練習しましょう。`,
        label: `「${wp.lesson.title}」をやる`, href: `#/${g0.id}/${wp.lesson.id}` };
    }
    // ④ 次のレッスン
    const next = flat(g0).find((l) => !store.isDone(l.id));
    if (next) {
      return { game: g0.id, mood: 'happy', text: `${g0.name}の次のレッスンは「${next.title}」です。今日も1つ進めてみましょう。`,
        label: `「${next.title}」へ`, href: `#/${g0.id}/${next.id}` };
    }
    // ⑤ 全部終わった
    return { game: g0.id, mood: 'cheer', text: `${g0.name}のレッスンは全部終わりました。今日は対局で、覚えたことを試してみましょう。`,
      label: `${g0.name}を開く`, href: `#/${g0.id}` };
  }

  function viewHub() {
    const root = el('div', 'shell');
    const hero = el('div', 'hero', `
      <h1>盤戯のはじめかた</h1>
      <p>チェス・将棋・囲碁・麻雀を、ルールを読まずに覚えます。1レッスンごとに盤か牌を触って終わるので、読んだだけで終わることがありません。</p>`);
    root.appendChild(hero);

    const st = store.state;
    // 最後に学んだのが今日か昨日なら「つづいている」。それより前なら途切れているので出さない
    const dayStr = (t) => new Date(t).toLocaleDateString('sv-SE');
    const yd = new Date(); yd.setDate(yd.getDate() - 1);
    const alive = st.streak.last === dayStr(Date.now()) || st.streak.last === dayStr(yd.getTime());
    if (st.streak.count > 0 && alive) {
      root.appendChild(el('div', 'streak',
        `<b>${st.streak.count}</b><span>日つづけています（最長 ${st.streak.best} 日）</span>`));
    }

    // 今日のコーチの提案（1つだけ。迷わず始められるように）
    try {
      const plan = coachPlan();
      const box = el('div', 'today');
      box.style.setProperty('--tone', `var(--${plan.game || 'shu'})`);
      box.innerHTML = `<div class="cbub is-new" data-mood="${plan.mood}"><div class="cbub__face">${NS_PLAY.coachFace(plan.mood)}</div>`
        + `<p class="cbub__text"><span class="today__k">今日のコーチの提案</span><br>${plan.text}</p></div>`;
      if (plan.href) {
        const b = el('button', 'btn btn--tone today__go', plan.label);
        b.addEventListener('click', () => (location.hash = plan.href));
        box.appendChild(b);
      }
      root.appendChild(box);
    } catch { /* 提案が作れなくても、ホームは出す */ }

    const grid = el('div', 'games');
    for (const g of Object.values(GAMES)) {
      const lessons = flat(g);
      const doneCount = lessons.filter((l) => store.isDone(l.id)).length;
      const nowIdx = lessons.findIndex((l) => !store.isDone(l.id));
      const card = el('button', 'game');
      card.style.setProperty('--tone', `var(--${g.id})`);
      card.innerHTML = `
        <div class="game__pattern" style="color:var(--${g.id})">${pattern(g.id)}</div>
        <h2 class="game__name"><span>${g.latin}</span>${g.name}</h2>
        <p class="game__blurb">${g.blurb}</p>
        <div class="pboard" role="progressbar" aria-label="${g.name}のレッスン進捗" aria-valuemin="0" aria-valuenow="${doneCount}" aria-valuemax="${lessons.length}"><span class="pboard__fill" style="width:${Math.round(doneCount / Math.max(lessons.length, 1) * 100)}%"></span></div>
        <div class="game__foot">
          <span>${doneCount} / ${lessons.length} レッスン</span>
          <span>${doneCount === 0 ? 'はじめる' : doneCount === lessons.length ? '修了' : 'つづける'}</span>
        </div>
        ${nowIdx >= 0 ? `<p class="game__next">つぎ：${lessons[nowIdx].title}</p>` : ''}`;
      card.addEventListener('click', () => (location.hash = `#/${g.id}`));
      grid.appendChild(card);
    }
    root.appendChild(grid);
    // 上達の記録：記録のあるゲームだけを並べる（持ち点・持ち点の推移・最近7日の一発正解率）
    const sumRows = Object.values(GAMES).map((g) => {
      const tr = store.trend(g.id), rec = store.record(g.id);
      const ago = (k) => Math.round((new Date(new Date().toDateString()) - new Date(`${k}T00:00:00`)) / 86400000);
      const [o7, t7] = Object.entries(tr.d).filter(([k]) => ago(k) < 7).reduce((a, [, [ok, ng]]) => [a[0] + ok, a[1] + ok + ng], [0, 0]);
      const played = rec.w + rec.l + rec.d;
      // 麻雀は持ち点の代わりに、平均順位（半荘を打っていなければ和了率）
      const ms = g.id === 'mahjong' ? mjStatsOf(store.state.mj) : null;
      const mjText = ms ? (ms.han ? `平均順位 ${ms.avg.toFixed(2)}` : `和了率 ${ms.pct(ms.m.a)}％`) : null;
      if (!played && !t7 && !tr.r.length && !mjText) return null;
      const rt = NS_PLAY.recordText(g.id, rec);
      const vals = tr.r.map(([, v]) => v);
      let spark = '<span class="sum__spark"></span>';
      if (vals.length >= 2) {
        const lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
        const pts = vals.map((v, i) => `${((i * 96) / (vals.length - 1) + 2).toFixed(1)},${(22 - ((v - lo) / sp) * 18).toFixed(1)}`).join(' ');
        spark = `<svg class="sum__spark" viewBox="0 0 100 24" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--tone)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
      }
      return `<a class="sum__row" href="#/${g.id}" style="--tone:var(--${g.id})"><span class="sum__g">${g.name}</span>`
        + `<span class="sum__v">${rt.rating || mjText || (played ? `${rec.w}勝${rec.l}敗` : '対局なし')}</span>${spark}`
        + `<span class="sum__v">${t7 ? `7日 ${Math.round((o7 / t7) * 100)}％（${t7}問）` : '7日 ―'}</span></a>`;
    }).filter(Boolean);
    if (sumRows.length) {
      root.appendChild(el('div', 'sum', `<h2 class="sum__h">上達の記録</h2>${sumRows.join('')}`
        + '<p class="sum__note">持ち点は本番の盤（チェスの本物の盤・本将棋・9路以上の碁）での対局の成績、麻雀は4人打ちの平均順位、％は最近7日に一発で正解した問題の割合です。ゲームを開くと、くわしいグラフが見られます。</p>'));
    }
    return root;
  }

  // ── 今日の1問・実力テスト：カリキュラムの問題から作る「仮のレッスン」
  //    対局や陣形づくりのような長いものは除く。どのレッスンの問題かは、解いたあとに表示する
  const DRILL_SKIP = new Set(['teach', 'play', 'play4', 'build', 'gfree']);
  /**
   * レッスンの外で1問だけ出すとき（今日の1問・実力テスト・復習テストなど）の問題。
   * 「（3/12）」のような番号や、「もう1問。」「今度は」のような前の問題を前提にした言い方を外し、
   * 何をすればよいかが前の問題にしか書いていない1手詰めには、指示を足す
   */
  const LESSON_ONLY = [
    [/（(?:\d+局目・)?\d+\/\d+）/g, ''], [/？。/g, '？'],     // 何問目か。「役はある？（1/10）。」は「役はある？」に
    [/^もう1問[。、]\s*/, ''], [/^同じ形で、(?=今度は)/, ''], [/(^|。)今度は、?/g, '$1'],
    [/^(?:別の形です|向きが変わって(?:います|も同じ形です))。/, ''], [/(?:少し|いちばん)手前からです。/, ''],
    [/前の局面から、[^。]*と進みました。/, ''], [/^上の図/, 'この図'],
  ];
  const alonePrompt = (p) => (typeof p === 'string' ? LESSON_ONLY.reduce((t, [re, to]) => t.replace(re, to), p) : p);
  function standalone(step, title) {
    let p = alonePrompt(step.prompt);
    if (step.type === 'move' && step.goal === 'mate' && typeof p === 'string' && !/詰|メイト/.test(p)) {
      p = `${step.state ? '1手で詰ませてください。' : '1手でチェックメイトにしてください。'}${p}`;
    }
    return { ...step, prompt: p, fromLesson: title };
  }
  function problemPool(g) {
    const out = [];
    for (const l of flat(g)) l.steps.forEach((s, i) => {
      if (!DRILL_SKIP.has(s.type)) out.push({ lesson: l, step: s, i });
    });
    return out;
  }
  const shuffled = (arr) => { const a = [...arr]; for (let k = a.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const hashStr = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  /** 今日の1問の候補：終わったレッスンの問題だけ。まだ習っていない問題は出さない */
  const dailyPool = (g) => problemPool(g).filter((p) => store.isDone(p.lesson.id));
  /**
   * 今日の1問を選ぶ。選んだ問題は端末に覚えておき、その日のうちにレッスンが進んでも変えない。
   * 最近出した問題は、ほかの候補が残っているあいだは出さない（候補を一回りしてから、また出す）。候補がなければ null
   */
  const DAILY_KEPT = 60;   // 覚えておく「最近出した問題」の数
  function dailyPick(g, day = todayKey()) {
    const pool = dailyPool(g), key = `daily.${g.id}`, idOf = (p) => `${p.lesson.id}#${stepKeys(p.lesson)[p.i]}`;
    const saved = settings.get(key), ids = Array.isArray(saved?.ids) ? saved.ids : [];
    const kept = saved?.day === day && pool.find((p) => idOf(p) === ids[0]);
    if (kept) return kept;
    const recent = new Set(ids.slice(0, Math.max(0, pool.length - 1)));   // 1問は残る数だけ外す
    const from = pool.filter((p) => !recent.has(idOf(p)));
    if (!from.length) return null;
    const p = from[hashStr(g.id + day) % from.length];
    settings.set(key, { day, ids: [idOf(p), ...ids.filter((x) => x !== idOf(p))].slice(0, DAILY_KEPT) });
    return p;
  }
  const dailyDone = (g) => store.state.lessons[`${g.id}._daily`]?.day === todayKey();
  // 段位認定：20問の一発正解数で級・段を出す
  const EXAM_RANKS = [[20, '二段'], [18, '初段'], [17, '1級'], [16, '2級'], [15, '3級'], [14, '4級'], [12, '5級'],
    [10, '6級'], [8, '7級'], [6, '8級'], [4, '9級'], [0, '10級']];
  const examRank = (c, t) => { const s = Math.round((c / Math.max(1, t)) * 20); return EXAM_RANKS.find(([n]) => s >= n)[1]; };
  const examAdvice = (c, t) => (!t ? 'まずは一覧の上のレッスンから順に進めるのがおすすめです。' : c / t >= 0.9 ? '全範囲がしっかり身についています。対局で「つよい」相手に挑戦してみましょう。'
    : c / t >= 0.6 ? '間違えた問題の出題元レッスンを復習すると、1つ上を狙えます。'
      : 'まずは一覧の上のレッスンから順に進めるのがおすすめです。');
  const TAC_NAME = { fork: '両取り（フォーク）', pin: 'ピン', skewer: '串刺し（スキュア）', disc: 'ディスカバード' };
  /** 麻雀（4人打ち）の成績の数字。pct(n) は局数に対する％ */
  function mjStatsOf(m) {
    if (!m || !m.k) return null;
    const han = m.rk.reduce((a, b) => a + b, 0);
    return {
      m, han,
      avg: han ? m.rk.reduce((a, n, i) => a + n * (i + 1), 0) / han : 0,
      pct: (n) => Math.round((n / m.k) * 100),
      avgWin: m.a ? Math.round(m.ap / m.a / 100) * 100 : 0,
      avgLoss: m.h ? Math.round(m.hp / m.h / 100) * 100 : 0,
    };
  }
  /** 麻雀（4人打ち）の成績の表（ゲームのページ） */
  function mjStatsPanel(m) {
    const st = mjStatsOf(m);
    const box = el('div', 'weak');
    const yen = (v) => `${v.toLocaleString()}点`;
    box.appendChild(el('p', 'weak__lead', `数えた局 ${m.k}局${st.han ? `・半荘 ${st.han}回（平均順位 ${st.avg.toFixed(2)}）` : ''}`));
    // 棒の長さは50％で端まで（和了率・放銃率は20％前後なので、見やすいように）
    const rows = [['和了率', st.pct(m.a)], ['放銃率', st.pct(m.h)], ['立直率', st.pct(m.r)], ['副露率', st.pct(m.f)]];
    box.insertAdjacentHTML('beforeend', rows.map(([k, p]) => `<div class="weak__row"><span class="weak__k">${k}</span>`
      + `<span class="weak__bar"><i style="width:${Math.max(2, Math.min(100, p * 2))}%"></i></span><span class="weak__n">${p}％</span></div>`).join(''));
    const avg = [m.a ? `和了の平均 ${yen(st.avgWin)}（ツモ ${m.t}回）` : '', m.h ? `放銃の平均 ${yen(st.avgLoss)}` : ''].filter(Boolean).join('・');
    if (avg) box.appendChild(el('p', 'note', avg));
    if (st.han) {
      const max = Math.max(...m.rk, 1);
      box.insertAdjacentHTML('beforeend', '<p class="weak__lead" style="margin-top:.6rem">半荘の着順</p>'
        + m.rk.map((n, i) => `<div class="weak__row"><span class="weak__k">${i + 1}位</span>`
          + `<span class="weak__bar"><i style="width:${Math.max(4, (n / max) * 100)}%"></i></span><span class="weak__n">${n}回</span></div>`).join(''));
    }
    box.appendChild(el('p', 'note', (m.k < 40 ? '局数が少ないうちは、数字が大きくぶれます。' : '')
      + '和了率は高いほど、放銃率は低いほど良い数字です。ネット麻雀の平均的な打ち手は、和了率21％・放銃率12％くらいです（相手がちがうので目安です）。'
      + '同じ局を打ち直したときは、最初の1回だけを数えています。'));
    return box;
  }
  /** 小さな折れ線グラフ（上達の記録） */
  function trendChart(title, vals, fmt, labels = null) {
    const wrap = el('div', 'trend__chart');
    wrap.appendChild(el('p', 'weak__lead', title));
    const W = 300, H = 84, pad = 8;
    const lo = Math.min(...vals), hi = Math.max(...vals), span = hi - lo || 1;
    const x = (i) => (vals.length === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (vals.length - 1));
    const y = (v) => H - pad - ((v - lo) / span) * (H - pad * 2);
    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    wrap.insertAdjacentHTML('beforeend', `<svg class="trend__svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}：${fmt(vals[0])}から${fmt(vals[vals.length - 1])}">`
      + `<line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="currentColor" opacity=".25"/>`
      + `<polyline points="${pts}" fill="none" stroke="var(--tone)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`
      + vals.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${vals.length > 20 ? 1.8 : 3}" fill="var(--tone)"/>`).join('')
      + '</svg>');
    wrap.appendChild(el('p', 'note', vals.length < 2
      ? `${labels ? `${labels[0]}　` : ''}${fmt(vals[0])}（記録が2つ以上たまると、ここに推移が出ます）`
      : `${labels ? `${labels[0]}〜${labels[labels.length - 1]}　` : ''}最初 ${fmt(vals[0])} → いま ${fmt(vals[vals.length - 1])}（最高 ${fmt(hi)}・最低 ${fmt(lo)}）`));
    return wrap;
  }
  function syntheticLesson(g, kind) {
    if (kind === '_tsumego') {
      // 詰碁ドリル：検算ずみの死活の問題（向きを変えたものを含む）から8問
      const bank = shuffled(g.tsumegoBank || []).slice(0, 8);
      if (!bank.length) return null;
      return { id: `${g.id}._tsumego`, game: g.id, title: '詰碁ドリル（8問）', steps: bank.map((st) => ({ ...st, fromLesson: '詰碁ドリル', retryAsMistake: true })) };
    }
    if (kind === '_review') {
      // 強くなるコース・道場の問題から10問。対局・解説は除く。間違えた問題は「自分の悪手から」で出し直す（関数で判定する問題は保存できないので除く）
      const SKIP = new Set(['teach', 'play', 'play4', 'gfree', 'kpkplay', 'kachiplay']);
      const pool = [];
      for (const c of g.chapters) {
        if (!/強くなる|道場/.test(c.title)) continue;
        for (const l of c.lessons) for (const st of l.steps) if (!SKIP.has(st.type)) pool.push({ ...standalone(st, l.title), retryAsMistake: !Object.values(st).some((v) => typeof v === 'function') });
      }
      if (!pool.length) return null;
      return { id: `${g.id}._review`, game: g.id, title: '強くなるコースの復習テスト（10問）', steps: shuffled(pool).slice(0, 10) };
    }
    if (kind === '_endgame') {
      const sets = g.id === 'chess'
        ? [['drill_rr', 'ルーク2枚で詰ます'], ['drill_q', 'クイーンで詰ます'], ['drill_r', 'ルーク1枚で詰ます']]
        : [['drill_kin', '金3枚で詰ます'], ['drill_hisha', '飛車2枚で詰ます'], ['drill_ryu', '竜と金で詰ます']];
      return {
        id: `${g.id}._endgame`, game: g.id, title: '終盤の型ドリル',
        steps: sets.map(([variant, title]) => ({ type: 'play', variant, fromLesson: title })),
      };
    }
    if (kind === '_score' && g.id === 'mahjong') {
      // 符と翻から点数を答える練習。数字は毎回ランダムに選ぶ
      const M = NS_MAHJONG;
      // [翻, 符, ロン専用]。七対子（25符）は2翻でもツモなら門前清自摸和がついて3翻になるので、2翻25符はロンだけ
      const combos = [[1, 30], [1, 40], [2, 30], [2, 40], [3, 30], [3, 40], [3, 50], [4, 30], [4, 40],
        [2, 25, true], [3, 25], [5, 30], [6, 30], [8, 30], [11, 30], [13, 30]];
      const pick = (n) => shuffled(combos).slice(0, n);
      const LIMIT = [[13, '役満', 8000], [11, '三倍満', 6000], [8, '倍満', 4000], [6, '跳満', 3000]];
      const limitName = (han, fu) => {
        const hit = LIMIT.find(([h]) => han >= h);
        if (hit) return hit[1];
        return M.basePoints(han, fu) >= 2000 ? '満貫' : null;
      };
      const labelOf = (h, f, o, ts) => {
        if (!ts) return `${M.ronPoints(h, f, o)}点`;
        const t = M.tsumoPoints(h, f, o);
        const sum = o ? t.fromKo * 3 : t.fromOya + t.fromKo * 2;
        return o ? `${t.fromKo}点オール（合計${sum}点）` : `${t.fromKo}点・${t.fromOya}点（合計${sum}点）`;
      };
      const steps = pick(8).map(([han, fu, ronOnly]) => {
        const oya = Math.random() < 0.35;
        const tsumo = !ronOnly && Math.random() < 0.5;
        const who = oya ? '親' : '子';
        const label = labelOf(han, fu, oya, tsumo);
        // 紛らわしい選択肢：親子の取り違え・翻や符のずれ・ロンとツモの取り違え。4つそろうまで候補を足す
        const cands = new Set([label]);
        const tries = [[han, fu, !oya, tsumo], [han + 1, fu, oya, tsumo], [Math.max(1, han - 1), fu, oya, tsumo],
          [han, fu + 10, oya, tsumo], [han, Math.max(20, fu - 10), oya, tsumo], [han + 2, fu, oya, tsumo],
          [Math.max(1, han - 2), fu, oya, tsumo], [han, fu, !oya, !tsumo && !ronOnly], [1, 30, oya, tsumo], [2, 30, !oya, tsumo]];
        for (const [h, f, o, ts] of tries) { if (cands.size >= 4) break; cands.add(labelOf(h, f, o, ts)); }
        const choices = shuffled([...cands].slice(0, 4));
        const lim = limitName(han, fu);
        const base = M.basePoints(han, fu);
        const pay = tsumo ? (oya ? '子3人がそれぞれ2倍を払います' : '子は基礎点、親は2倍を払います') : (oya ? '親のロンは6倍' : '子のロンは4倍');
        let why;
        if (lim && han >= 5) {
          why = `${han}翻は${lim}。${lim}からは符を使わず、基礎点${base}点で決まります（${pay}）。`;
        } else if (lim) {
          why = `${han}翻${fu}符は、基礎点（符×2の(翻+2)乗）が${fu * 2 ** (han + 2)}点で2000点を超えるので、満貫（基礎点2000点）として数えます（${pay}）。`;
        } else {
          why = `基礎点 ＝ ${fu}符 × 2の${han + 2}乗 ＝ ${base}点。${tsumo
            ? (oya ? 'これを2倍して、子3人がそれぞれ払います' : '子は基礎点、親は2倍を払います')
            : (oya ? 'これを6倍します' : 'これを4倍します')}（100点単位に切り上げ）。`;
        }
        return {
          type: 'quiz',
          prompt: `${who}の<strong>${han}翻${fu}符</strong>で${tsumo ? 'ツモ' : 'ロン'}。点数はいくつでしょう。`,
          choices: choices.map((t) => ({ t })),
          answer: choices.indexOf(label),
          why: `${who}の${han}翻${fu}符${tsumo ? 'ツモ' : 'ロン'}は${label}。${why}`,
          hint: han >= 5 ? '5翻以上は、翻数だけで点数が決まります（満貫・跳満・倍満…）。'
            : '基礎点を出してから、子は4倍・親は6倍します。基礎点が2000点を超えたら満貫です。',
        };
      });
      return { id: `${g.id}._score`, game: g.id, title: '点数計算ドリル', steps };
    }
    if (kind === '_mine') {
      // 種類がかたよらないように、期限の来たものから順番に、種類をまわしながら10問選ぶ
      // 期限の来たものがあれば、それだけを出す（まだ先の問題を早く解くと、間隔をあけて復習する意味がなくなる）
      const pend = myMistakes(g), due = pend.filter((m) => (m.due || 0) <= Date.now());
      const all = due.length ? due : pend;
      const byKind = new Map();
      for (const m of all) {
        if (!byKind.has(m.kind)) byKind.set(m.kind, []);
        byKind.get(m.kind).push(m);
      }
      const queues = [...byKind.values()];
      const list = [];
      while (list.length < 10 && queues.some((q) => q.length)) {
        for (const q of queues) { if (q.length && list.length < 10) list.push(q.shift()); }
      }
      if (!list.length) return null;
      return {
        id: `${g.id}._mine`, game: g.id, title: `自分の悪手から（${list.length}問）`,
        steps: list.map((m) => ({ ...m.step, prompt: alonePrompt(m.step.prompt), mistakeId: m.id, fromLesson: m.from || '実戦' })),
      };
    }
    if (kind === '_tactics') {
      const a = [...(g.tacticsBank || [])];
      for (let k = a.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [a[k], a[j]] = [a[j], a[k]]; }
      return {
        id: `${g.id}._tactics`, game: g.id, title: 'タクティクス自動ドリル（10問）',
        steps: a.slice(0, 10).map(([type, board, ans]) => ({
          type: 'bestmove', side: 'w', board,
          answers: [{ from: ans.slice(0, 2), to: ans.slice(2) }],
          prompt: '駒得する手を見つけてください。型は伏せてあります。',
          hint: 'まず王手、次に守られていない駒、最後にキングと同じ線に並んだ駒を探します。',
          why: `型は<strong>${TAC_NAME[type] || type}</strong>でした。`,
        })),
      };
    }
    if (kind === '_daily') {
      const p = dailyPick(g);
      // fromId・fromKey：間違えたら、もとのレッスンの「復習」に入れる
      return p && { id: `${g.id}._daily`, game: g.id, title: `今日の1問（${todayKey()}）`,
        steps: [{ ...standalone(p.step, p.lesson.title), fromId: p.lesson.id, fromKey: stepKeys(p.lesson)[p.i] }] };
    }
    const pool = problemPool(g);
    let picks;
    if (kind === '_exam') {
      // 手順をなぞる問題は暗記なので除き、レッスンが偏らないように1レッスン1問まで
      const byLesson = new Map();
      for (const p of pool) {
        if (['line', 'sline', 'gline'].includes(p.step.type)) continue;
        if (!byLesson.has(p.lesson.id)) byLesson.set(p.lesson.id, []);
        byLesson.get(p.lesson.id).push(p);
      }
      const groups = [...byLesson.values()].map((a) => a[(Math.random() * a.length) | 0]);
      for (let k = groups.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [groups[k], groups[j]] = [groups[j], groups[k]]; }
      picks = groups.slice(0, 20);
      return {
        id: `${g.id}._exam`, game: g.id, title: '級・段テスト（20問・アプリ内の目安）',
        steps: picks.map((p) => standalone(p.step, p.lesson.title)),
      };
    }
    picks = shuffled(pool).slice(0, 10);
    return {
      id: `${g.id}._test`, game: g.id, title: '実力テスト（10問）',
      steps: picks.map((p) => standalone(p.step, p.lesson.title)),
    };
  }


  /**
   * 上達メニューの3つ：① 思い出す ② 弱点を直す・レッスンを進める ③ 対局。習ったところに合わせて選ぶ。
   * 始めたばかりで思い出すものも対局もないうちは、つぎのレッスンを順番に並べる
   */
  function menuItems(g) {
    const st = stageOf(g), base = `#/${g.id}/`, due = dueReviews(g);
    const mistakes = myMistakes(g).filter((r) => (r.due || 0) <= Date.now());
    const weak = st.done.length < 3 ? null : weakPoint(g, 2);
    // 対局だけのレッスンか（問題の付いているレッスンは数えない）
    const isGame = (l) => l.steps.some((s) => s.type !== 'teach') && l.steps.every((s) => ['teach', 'play', 'play4'].includes(s.type));
    const no = (l) => `${st.lessons.indexOf(l) + 1}. ${l.title}`;
    const learn = (l) => ({ act: isGame(l) ? '実戦で試す' : 'レッスンを進める', name: no(l), note: l.desc, href: base + l.id });
    // まだのレッスンを順番どおりに。先の章から始めた人には、強くなるコース・道場を先に
    const strong = g.chapters.filter((c) => /強くなる|道場/.test(c.title)).flatMap((c) => c.lessons);
    const todo = st.todo.filter((l) => l !== weak?.lesson);   // 苦手の練習としてすすめるレッスンは、二重に出さない
    const queue = st.skipped ? [...todo.filter((l) => strong.includes(l)), ...todo.filter((l) => !strong.includes(l))] : todo;
    const items = [];
    if (due.length) {
      items.push({ act: '思い出す', name: `復習する（${due.length}問）`, note: '忘れかけた問題に先に取り組む', href: `${base}${due[0].lessonId}/review` });
    } else if (dailyPool(g).length) {
      items.push({ act: '思い出す', ...(dailyDone(g) ? { name: '今日の1問（済）', note: '今日の分は終わりました' }
        : { name: '今日の1問', note: '終わったレッスンから1問' }), href: `${base}_daily` });
    }
    let focus = null;
    if (mistakes.length) items.push({ act: '弱点を直す', name: `自分の悪手から（${mistakes.length}問）`, note: '同じ悪手を繰り返さない', href: `${base}_mine` });
    else if (weak) items.push({ act: '弱点を直す', name: no(weak.lesson), note: '直近の対局で多い苦手を練習', href: base + weak.lesson.id });
    else if (queue.length) items.push(learn(focus = queue.shift()));
    else items.push({ act: '腕試し', name: '強くなるコースの復習', note: 'ランダム10問で腕試し', href: `${base}_review` });
    // 対局は、最後に打ったものをもう一度。まだ打っていなければ、順番が来てから出す
    const at = (l) => store.state.lessons[l.id]?.at || 0;
    const game = st.done.filter(isGame).reverse().sort((x, y) => at(y) - at(x))[0] || (st.skipped && st.lessons.find((l) => l.id === `${g.id}.review`));
    if (game && !(focus && isGame(focus))) items.push({ act: '実戦で試す', name: no(game), note: '覚えたことを、対局で使ってみる', href: base + game.id });
    while (items.length < 3 && queue.length) items.push(learn(queue.shift()));
    if (items.length < 3) items.push({ act: '腕試し', name: '実力テスト', note: '10問で今の力を確認する', href: `${base}_test` });
    return { items, st, due, weak };
  }
  // 復習・対局の記録・レッスンの進み具合を組み合わせる、上達メニュー（5・15・30分）
  function trainingPanel(g) {
    const { items, st, due, weak } = menuItems(g);
    // 対局のときに確かめること。ここに出てくる言葉を習うレッスンが終わってから見せる
    const [checkFrom, check] = {
      chess: ['chess.routine', '王手はない？ 無防備な駒は？ 相手の次の一手は？'],
      shogi: ['shogi.routine', '王手は？ 駒をタダで取られない？ 相手の厳しい手は？'],
      go: ['go.eye', 'アタリは？ 石はつながる？ 眼は二つある？'],
      mahjong: ['mahjong.oshihiki', 'テンパイまであと何枚？ 受け入れは広い？ 役はある？ 危険牌ではない？']
    }[g.id];
    const sources = {
      chess: [['Lichess・練習問題', 'https://lichess.org/ja/practice'], ['Lichess・タクティクス', 'https://lichess.org/ja/training']],
      shogi: [['日本将棋連盟・オンライン将棋スクール', 'https://www.shogi.or.jp/school/oss.html'], ['81道場・感想戦', 'https://81dojo.com/jp/']],
      go: [['日本棋院・囲碁入門', 'https://www.nihonkiin.or.jp/teach/lesson/school/'], ['OGS・詰碁', 'https://online-go.com/puzzles']],
      mahjong: [['Riichi Book 1（英語）', 'https://repo.riichi.moe/books/rb1.html'], ['牌効率トレーナー（英語）', 'https://euophrys.itch.io/mahjong-efficiency-trainer']]
    };
    const section = el('section', 'training');
    section.style.setProperty('--tone', 'var(--' + g.id + ')');
    const title = el('h2', 'training__title'); title.id = 'training-' + g.id;
    const duration = el('div', 'training__duration');
    const durationLabel = el('label', 'training__durationLabel');
    durationLabel.textContent = '1日に使える時間';
    const durationInput = el('select', 'training__select');
    durationInput.id = 'training-minutes-' + g.id;
    durationLabel.htmlFor = durationInput.id;
    const allowedMinutes = [5, 15, 30];
    for (const n of allowedMinutes) {
      const option = document.createElement('option');
      option.value = String(n);
      option.textContent = n + '分';
      durationInput.appendChild(option);
    }
    durationInput.value = String(allowedMinutes.includes(Number(settings.get('trainingMinutes')))
      ? Number(settings.get('trainingMinutes')) : 15);
    duration.append(durationLabel, durationInput);
    section.setAttribute('aria-labelledby', title.id);
    const hint = el('p', 'training__intro');
    hint.textContent = st.done.length < 3 ? '最初は基本から。上から順に、1つずつ進めましょう。'
      : due.length ? '今日の復習が届いています。先に解き直しましょう。'
        : weak ? '直近' + weak.games + '局の課題は「' + KIND_JA[weak.kind] + '」です。'
          : '1日で全部を覚えようとせず、少しずつ繰り返しましょう。';
    const grid = el('div', 'training__steps');
    for (const it of items) {
      const a = el('a', 'training__step'); a.href = it.href;
      const badge = el('span', 'training__minutes');   // 分数は updateDuration が入れる
      const name = el('strong', 'training__name'); name.textContent = it.name;
      const desc = el('span', 'training__note'); desc.textContent = it.note;
      a.append(badge, name, desc); grid.appendChild(a);
    }
    const updateDuration = () => {
      const minutes = Number(durationInput.value);
      const allocations = { 5: [1, 2, 2], 15: [3, 5, 7], 30: [5, 10, 15] };
      const parts = allocations[minutes] || allocations[15];
      title.textContent = '今日の' + minutes + '分・上達メニュー';
      grid.querySelectorAll('.training__minutes').forEach((part, i) => {
        part.textContent = parts[i] + '分' + (i === 2 ? '〜' : '') + '・' + items[i].act;
      });
    };
    durationInput.addEventListener('change', () => {
      settings.set('trainingMinutes', Number(durationInput.value));
      updateDuration();
    });
    updateDuration();
    const question = el('p', 'training__check');
    question.textContent = 'コーチの確認ポイント：' + check;
    question.hidden = !store.isDone(checkFrom) && !st.skipped;
    const more = el('details', 'training__more');
    const summary = el('summary'); summary.textContent = '4週間の強化コース・参考教材を開く';
    more.appendChild(summary);
    const stages = [
      '第1週：基本のレッスンと短い対局を繰り返す',
      '第2週：毎日5〜10問の練習、間違えた問題を後日解き直す',
      '第3週：考える時間を取って対局し、コーチの指摘を1つ選んで直す',
      '第4週：実力テストと棋譜・牌譜の振り返りで上達を確かめる'
    ];
    const ol = el('ol', 'training__weeks');
    for (const s of stages) { const li = el('li'); li.textContent = s; ol.appendChild(li); }
    more.appendChild(ol);
    const lead = el('p', 'training__resourcesTitle'); lead.textContent = '外部の公開教材（必要なときだけ）';
    more.appendChild(lead);
    const links = el('ul', 'training__links');
    for (const [name, href] of sources[g.id]) {
      const li = el('li'), a = el('a'); a.href = href; a.textContent = name;
      a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); links.appendChild(li);
    }
    more.appendChild(links);
    const note = el('p', 'training__caveat');
    note.textContent = 'コーチの助言は学習用の局面評価・過去の記録に基づきます。プロの指導や公式の段級位認定とは異なります。';
    more.appendChild(note);
    section.append(title, duration, hint, grid, question, more);
    return section;
  }

  let lessonFilter = 'all';
  const chapMemo = {};   // 自分で開いたり、たたんだりした章（アプリを開いているあいだだけ覚える）
  /** 一覧で、はじめから開いておく章：つぎのレッスンがある章と、いちばん最近やった章（まだ途中のとき） */
  function chaptersNow(g) {
    const st = stageOf(g), left = (c) => c && c.lessons.some((l) => !store.isDone(l.id)), at = (l) => store.state.lessons[l.id]?.at || 0;
    const last = [...st.done].sort((a, b) => at(b) - at(a))[0], recent = g.chapters.findIndex((c) => c.lessons.includes(last));
    // 途中の章から始めた人には、はじめの章ではなく、最近やった章（終わっていれば、その先）を開く
    const next = (st.skipped && g.chapters.slice(recent).find(left)) || g.chapters.find(left);
    return new Set([next, left(g.chapters[recent]) && g.chapters[recent]].filter(Boolean));
  }
  /** 目安（ここまでで1局指せます、など）と、そこまでのまだのレッスンの数。章の goal から作る */
  function goalsOf(g) {
    let left = 0;
    return g.chapters.flatMap((c) => { left += c.lessons.filter((l) => !store.isDone(l.id)).length; return c.goal ? [{ chapter: c, ...c.goal, left }] : []; });
  }
  function viewGame(gameId) {
    const g = GAMES[gameId];
    const root = el('div', 'shell');
    root.style.setProperty('--tone', `var(--${g.id})`);
    root.appendChild(el('div', 'crumb', `<a href="#/">もどる</a>`));
    root.appendChild(el('div', 'hero', `<h1>${g.name}</h1><p>${g.blurb}</p>`));

    const lessons = flat(g);
    const nextId = lessons.find((l) => !store.isDone(l.id))?.id;
    let n = 0;

    // つぎのレッスンを、いちばん上に大きく出す（初めての人が、下まで探さなくても始められるように）
    const nextLesson = lessons.find((l) => l.id === nextId);
    if (nextLesson) {
      const no = lessons.indexOf(nextLesson) + 1;
      const go = el('button', 'btn btn--tone nextbtn',
        `<span class="nextbtn__k">${no === 1 ? 'はじめる' : 'つづける'}</span><span>${no}. ${nextLesson.title}</span>`);
      go.addEventListener('click', () => (location.hash = `#/${g.id}/${nextLesson.id}`));
      root.appendChild(go);
    }
    // つぎの目安まで、あといくつか（途中の章から始めた人には、数が合わないので出さない）
    const goals = goalsOf(g), { skipped } = stageOf(g), aim = !skipped && goals.find((x) => x.left);
    if (aim) root.appendChild(el('p', 'nextgoal', `あと${aim.left}レッスンで、${aim.to}`));
    // 用語集：わからない言葉を、いつでも引けるように、上のほうに置く
    const words = el('button', 'lrow wordslink', `<span class="lrow__no">あ</span>
      <span><span class="lrow__t">用語集</span><br><span class="lrow__d">わからない言葉を調べる</span></span>
      <span class="lrow__s">${NS_WORDS.all(g.id).length}語</span>`);
    words.addEventListener('click', () => (location.hash = `#/${g.id}/_words`));
    root.appendChild(words);
    root.appendChild(trainingPanel(g));
    // 始めたばかりの人（修了したレッスンが3つ未満）には、練習メニューより先にレッスンの一覧を見せる
    const beginner = lessons.filter((l) => store.isDone(l.id)).length < 3;
    const practice = document.createDocumentFragment();

    // 今日の1問・実力テスト・苦手
    {
      const list = el('div', 'llist');
      const row = (no, t, d, s, href) => {
        const b = el('button', 'lrow');
        b.innerHTML = `<span class="lrow__no">${no}</span>
          <span><span class="lrow__t">${t}</span><br><span class="lrow__d">${d}</span></span>
          <span class="lrow__s">${s}</span>`;
        b.addEventListener('click', () => (location.hash = href));
        list.appendChild(b);
      };
      if (dailyPool(g).length) row('☀', '今日の1問', '毎日1問。終わったレッスンの中から出ます', dailyDone(g) ? '済' : '', `#/${g.id}/_daily`);
      else row('☀', '今日の1問', 'レッスンを1つ終えると、その中から毎日1問出ます', '', `#/${g.id}/${nextId}`);
      row('✎', '実力テスト', '全範囲からランダムに10問。型の名前は出ません', '', `#/${g.id}/_test`);
      row('★', '強くなるコースの復習テスト', '強くなるコース・道場の問題から、毎回ちがう10問', '', `#/${g.id}/_review`);
      if (g.id === 'mahjong') {
        row('譜', '牌譜を振り返る', '天鳳の牌譜（mjlog）や tenhou.net/6 形式の JSON を貼り付けると、あなたの打牌・鳴き・アガリの見逃しをコーチが講評します', '', `#/${g.id}/_import`);
      } else {
        row('譜', '実戦の棋譜を振り返る', `${({ chess: 'PGN', shogi: 'KIF・KI2・CSA', go: 'SGF' })[g.id]} を貼り付けると、あなたの手をコーチが1手ずつ講評します`, '', `#/${g.id}/_import`);
      }
      if (g.id === 'mahjong') row('¥', '点数計算ドリル', '符と翻から点数を出す練習。8問', '', `#/${g.id}/_score`);
      else if (g.id === 'go') row('●', '詰碁ドリル', '生き死にの問題から、毎回ちがう向きで8問', '', `#/${g.id}/_tsumego`);
      else row('♔', '終盤の型ドリル', '裸の玉（キング）を詰ませきる練習。毎回ちがう配置で3問', '', `#/${g.id}/_endgame`);
      // 段階を上がっていく対局（どこまで進んだかは、この端末の設定に残っている）
      if (g.id === 'shogi' && lessons.some((l) => l.id === 'shogi.komaochi')) {
        row('落', '駒落ちチャレンジ', '相手が駒を落として指す対局。勝つたびに相手の駒が増え、平手まで進みます',
          settings.get('shogiChallenge.big') || '六枚落ち', '#/shogi/shogi.komaochi');
      }
      if (g.id === 'go' && lessons.some((l) => l.id === 'go.challenge')) {
        const h = settings.get('goChallenge.nine');
        row('碁', '置き碁チャレンジ', '9路盤で、勝つたびに置き石が1つ減り、互先まで進みます',
          h == null ? '置き石5子' : h ? `置き石${h}子` : '互先', '#/go/go.challenge');
      }
      // 対局でコーチが指摘した局面から作った問題。間隔をあけて5回解けたら卒業、間違えたら翌日にもう一度
      const mine = myMistakes(g);
      if (mine.length) {
        const due = mine.filter((m) => (m.due || 0) <= Date.now()).length;
        row('◎', '自分の悪手から', `対局で指摘された局面を解き直します。間隔をあけて5回解ければ卒業${due ? `（今日の分 ${due}問）` : '（今日の分は終わりました）'}`, `${mine.length}問`, `#/${g.id}/_mine`);
      }
      const exam = store.state.lessons[`${g.id}._exam`];
      row('段', '級・段テスト', '全レッスンから20問。一発正解の数で、このアプリの中での級・段を出します（実際の段級位とは別の目安です）', exam ? `最高 ${examRank(exam.correct, exam.total)}` : '', `#/${g.id}/_exam`);
      if (g.tacticsBank?.length) {
        row('⚔', 'タクティクス自動ドリル', `自動で作った${g.tacticsBank.length}問から、毎回ランダムに10問`, '', `#/${g.id}/_tactics`);
      }
      // 苦手：一発正解の割合が低い、修了済みのレッスン
      const weak = lessons
        .map((l) => ({ l, r: store.state.lessons[l.id] }))
        .filter((x) => x.r && x.r.total >= 2 && x.r.correct / x.r.total < 0.7)
        .sort((a, b) => a.r.correct / a.r.total - b.r.correct / b.r.total)
        .slice(0, 3);
      for (const { l, r } of weak) {
        row('△', `苦手：${l.title}`, `最高 ${r.total}問中 ${r.correct}問を一発正解`, 'もう一度', `#/${g.id}/${l.id}`);
      }
      practice.append(el('h2', 'chapter', '毎日の練習'), list);

      // 麻雀（4人打ち）の成績：和了率・放銃率・立直率・副露率と、半荘の着順
      if (g.id === 'mahjong' && store.state.mj?.k) practice.append(el('h2', 'chapter', '成績（4人打ち）'), mjStatsPanel(store.state.mj));
      // あなたの傾向：最近の対局でコーチが指摘した種類を数え、いちばん多いものの練習を勧める
      const wk = store.weakness(g.id, 10);
      const rec = store.record(g.id);
      const rt = NS_PLAY.recordText(g.id, rec);
      const played = rec.w + rec.l + rec.d || (rt.detail ? 1 : 0);
      if (wk.games >= 3 || played) {
        const unit = '局';
        const top = Object.entries(wk.total).filter(([k]) => KIND_JA[k]).sort((a, b) => b[1] - a[1]).slice(0, 3);
        const panel = el('div', 'weak');
        if (played || rec.pt) {
          // 持ち点は本番の盤だけで数える。盤ごとの勝敗を添える
          const head = rt.rating ? `${rt.rating}${rt.detail ? `（${rt.detail}）` : ''}`
            : rt.detail ? `${rt.detail}（持ち点は、本番の盤で対局すると付きます）` : '';
          const acc = rec.pt ? `相手の応手の予想 ${Math.round((rec.ph || 0) / rec.pt * 100)}％的中（${rec.ph || 0}/${rec.pt}）` : '';
          panel.appendChild(el('p', 'weak__lead', [head, acc].filter(Boolean).join('／')));
        }
        if (!top.length) {
          panel.insertAdjacentHTML('beforeend', wk.games
            ? `<p>最近${wk.games}${unit}で、コーチが指摘した手はありませんでした。相手を「つよい」にしてみましょう。</p>`
            : '<p>対局するとここに傾向が出ます。</p>');
        } else {
          const max = top[0][1];
          panel.insertAdjacentHTML('beforeend', `<p class="weak__lead">最近${wk.games}${unit}でコーチが指摘した回数です。いちばん多いものから直すのが近道です。</p>`
            + top.map(([k, n]) => `<div class="weak__row"><span class="weak__k">${KIND_JA[k]}</span>`
              + `<span class="weak__bar"><i style="width:${Math.max(8, (n / max) * 100)}%"></i></span><span class="weak__n">${n}回</span></div>`).join(''));
          const link = lessonFor(g.id, top[0][0]);
          const target = link && flat(g).find((l) => l.id === link);
          if (target) {
            const b = el('button', 'btn btn--tone btn--sm', `おすすめの練習：${target.title}`);
            b.addEventListener('click', () => (location.hash = `#/${g.id}/${target.id}`));
            panel.appendChild(b);
          }
        }
        practice.append(el('h2', 'chapter', 'あなたの傾向'), panel);
      }
      // 上達の記録：対局ごとの持ち点と、日ごとの一発正解率
      const tr = store.trend(g.id);
      const days = Object.entries(tr.d).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-30);
      if (tr.r.length >= 2 || days.length) {
        const box = el('div', 'weak trend');
        if (tr.r.length >= 2) box.appendChild(trendChart('持ち点の推移（対局ごと）', tr.r.map(([, v]) => v), (v) => `${v}`));
        if (days.length) {
          const ago = (k) => Math.round((new Date(new Date().toDateString()) - new Date(`${k}T00:00:00`)) / 86400000);
          const sum = (f) => days.filter(([k]) => f(ago(k))).reduce((a, [, [ok, ng]]) => [a[0] + ok, a[1] + ok + ng], [0, 0]);
          const [o1, t1] = sum((d) => d < 7), [o0, t0] = sum((d) => d >= 7 && d < 14);
          const pct = (o, t) => (t ? `${Math.round((o / t) * 100)}％（${t}問）` : '記録なし');
          box.appendChild(trendChart('一発正解率（日ごと）', days.map(([, [ok, ng]]) => Math.round((ok / Math.max(1, ok + ng)) * 100)),
            (v) => `${v}％`, days.map(([k]) => k.slice(5).replace('-', '/'))));
          box.appendChild(el('p', 'weak__lead', `最近7日：${pct(o1, t1)}　その前の7日：${pct(o0, t0)}`));
        }
        practice.append(el('h2', 'chapter', '上達の記録'), box);
      }
    }
    if (!beginner) root.appendChild(practice);

    // 復習：間違えたままの問題があるレッスン（期限が来た数も出す）
    const pend = store.pendingReviews(`${g.id}.`);
    const dueNow = dueReviews(g), dueOf = (id) => dueNow.filter((r) => r.lessonId === id).length;
    if (pend.length) {
      const byLesson = new Map();
      for (const r of pend) {
        const l = lessons.find((x) => x.id === r.lessonId);
        if (!l) continue;
        const n = stepIndexOf(l, r.stepKey);
        if (n < 0 || l.steps[n].type === 'teach') continue;
        if (!byLesson.has(l.id)) byLesson.set(l.id, { l, steps: [] });
        const list = byLesson.get(l.id).steps;
        if (!list.includes(n)) list.push(n);   // 新旧どちらの形式でも、同じ問題は1つに数える
      }
      if (byLesson.size) {
        root.appendChild(el('h2', 'chapter', '復習'));
        const list = el('div', 'llist');
        for (const { l, steps } of byLesson.values()) {
          const row = el('button', 'lrow');
          row.innerHTML = `
            <span class="lrow__no">↺</span>
            <span><span class="lrow__t">${l.title}</span><br><span class="lrow__d">${dueOf(l.id)
              ? `今日の分 ${dueOf(l.id)}問`
              : '期限まで待ってもよい問題です'}</span></span>
            <span class="lrow__s">${steps.length}問</span>`;
          row.addEventListener('click', () => (location.hash = `#/${g.id}/${l.id}/review`));
          list.appendChild(row);
        }
        root.appendChild(list);
      }
    }

    const tagsOf = (ch, l) => ({
      todo: !store.isDone(l.id),
      dojo: /道場|強くなる/.test(ch.title) || /道場/.test(l.title),
      play: l.steps.some((s) => ['play', 'play4', 'kpkplay', 'kachiplay'].includes(s.type)),
    });
    const FILTERS = [['all', 'すべて'], ['todo', 'まだのレッスン'], ['dojo', '道場・強くなるコース'], ['play', '対局']];
    const counts = { all: 0, todo: 0, dojo: 0, play: 0 };
    for (const ch of g.chapters) for (const l of ch.lessons) { counts.all++; const t = tagsOf(ch, l); for (const k of ['todo', 'dojo', 'play']) if (t[k]) counts[k]++; }
    const fbar = el('div', 'lfilter', FILTERS.map(([k, v]) => `<button type="button" class="lfilter__b" data-f="${k}" aria-pressed="${k === lessonFilter}">${v}（${counts[k]}）</button>`).join(''));
    fbar.setAttribute('role', 'group');
    fbar.setAttribute('aria-label', 'レッスンの絞り込み');
    root.appendChild(fbar);
    // 章ごとにたたんで、いま習っている章だけを開く。自分で開いた章は、つぎに来たときも開けておく
    const memo = (chapMemo[g.id] ||= new Map()), nowOpen = chaptersNow(g), sections = [];
    // 覚えるのは、はじめの開き方とちがうときだけ。章が進んで、はじめの開き方が変わったら、忘れる
    const keep = (ch, open) => memo.set(ch.title, { open, base: nowOpen.has(ch) }), kept = (ch) => { const m = memo.get(ch.title); return m?.base === nowOpen.has(ch) ? m.open : nowOpen.has(ch); };
    const allBtn = el('button', 'chapall');
    allBtn.type = 'button';
    root.appendChild(allBtn);
    for (const ch of g.chapters) {
      const box = el('details', 'chap'), sum = el('summary'), count = el('span', 'chap__n'), list = el('div', 'llist'), rows = [];
      const done = ch.lessons.filter((l) => store.isDone(l.id)).length, total = ch.lessons.length;
      box.dataset.s = done === total ? 'done' : nowOpen.has(ch) ? 'now' : '';
      box.style.setProperty('--p', `${(done / total) * 100}%`);
      sum.append(el('h2', 'chap__t', ch.title), count);
      box.append(sum, list);
      root.appendChild(box);
      sum.addEventListener('click', () => { keep(ch, !box.open); setTimeout(label); });
      const goal = goals.find((x) => x.chapter === ch), mark = goal && el('p', 'chapgoal', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5h11l-2.6 3.8L17 12.6H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`
        + `<span>${goal.left ? `ここまでで、${goal.to}${skipped ? '' : `<small>あと${goal.left}レッスン</small>`}` : `${goal.done} ✓`}</span>`);
      if (mark) { mark.dataset.s = goal.left ? '' : 'done'; root.appendChild(mark); }
      sections.push({ ch, box, count, rows, mark, all: `${done === total ? '✓ ' : ''}${done} / ${total}` });
      for (const l of ch.lessons) {
        n++;
        const done = store.isDone(l.id);
        const rec = store.state.lessons[l.id];
        const row = el('button', 'lrow');
        const tg = tagsOf(ch, l), same = NS_SIMILAR.of(g, l.id);   // 似たレッスンの案内（くわしくは◯章・◯章の復習）
        row.dataset.todo = tg.todo ? '1' : '';
        row.dataset.dojo = tg.dojo ? '1' : '';
        row.dataset.play = tg.play ? '1' : '';
        rows.push(row);
        row.dataset.s = done ? 'done' : l.id === nextId ? 'now' : '';
        row.innerHTML = `
          <span class="lrow__no">${n}</span>
          <span><span class="lrow__t">${l.title}</span><br><span class="lrow__d">${l.desc}</span>${same ? `<br><span class="lrow__r" data-k="${same.kind}">${same.tag}</span>` : ''}</span>
          <span class="lrow__s">${done ? `${rec.correct}/${rec.total} 正解` : l.id === nextId ? 'つぎ' : ''}</span>`;
        row.addEventListener('click', () => (location.hash = `#/${g.id}/${l.id}`));
        list.appendChild(row);
      }
    }
    const shown = () => sections.filter((x) => !x.box.hidden);
    const label = () => { allBtn.textContent = shown().every((x) => x.box.open) ? '章を全部たたむ' : '章を全部ひらく'; };
    allBtn.addEventListener('click', () => {
      const open = !shown().every((x) => x.box.open);
      for (const x of shown()) { x.box.open = open; keep(x.ch, open); }
      label();
    });
    const applyFilter = (f) => {
      lessonFilter = f;
      for (const b of fbar.querySelectorAll('[data-f]')) b.setAttribute('aria-pressed', String(b.dataset.f === f));
      for (const { ch, box, count, rows, mark, all } of sections) {
        for (const r of rows) r.hidden = !(f === 'all' || r.dataset[f] === '1');
        const hit = rows.filter((r) => !r.hidden).length;
        box.hidden = !hit;
        count.textContent = f === 'all' ? all : `${hit}レッスン`;
        if (mark) mark.hidden = f !== 'all';
        // しぼりこんで少なくなったときは、全部開いて見せる
        box.open = f !== 'all' && counts[f] <= 30 ? true : kept(ch);
      }
      label();
    };
    fbar.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) applyFilter(b.dataset.f); });
    applyFilter(lessonFilter);
    if (beginner) root.appendChild(practice);
    return root;
  }

  /** 実戦の棋譜を振り返る（チェス・将棋・囲碁）／牌譜を振り返る（麻雀） */
  function viewImport(gameId) {
    const g = GAMES[gameId];
    const root = el('div', 'shell');
    root.style.setProperty('--tone', `var(--${g.id})`);
    root.appendChild(el('div', 'crumb', `<a href="#/${g.id}">${g.name}</a> ／ ${g.id === 'mahjong' ? '牌譜を振り返る' : '実戦の棋譜を振り返る'}`));
    const host = el('div');
    root.appendChild(host);
    if (g.id === 'mahjong') NS_PLAY.reviewImportMahjong(host);
    else NS_PLAY.reviewImport(host, g.id);
    return root;
  }

  /**
   * 似たレッスンの案内。はじめ（end なし）：「くわしくは、あとの章で」か「前の章の復習」。終わったあと（end）：くわしく習うレッスンへの入口。
   * 1枚目の説明に、同じ章の名前がもう書いてあるときは、はじめには出さない
   */
  function similarNote(g, lesson, end = false) {
    const x = NS_SIMILAR.of(g, lesson.id);
    if (!x || (end && x.kind !== 'more') || (!end && x.kind === 'more' && x.to.every((t) => (lesson.steps[0].body || '').includes(`「${t.name}」`)))) return null;
    const box = el('div', 'simi', `<p>${x.text}</p>`);
    box.dataset.k = x.kind;
    if (end || x.kind === 'back') for (const t of x.to) {
      const a = el('a', 'simi__go', `${end ? '見てみる' : '見直す'}『${t.lesson.title}』&nbsp;→`);
      a.href = `#/${g.id}/${t.lesson.id}`;
      box.appendChild(a);
    }
    return box;
  }

  function viewLesson(gameId, lessonId, mode = '') {
    if (lessonId === '_import' && GAMES[gameId]) return viewImport(gameId);
    if (lessonId === '_words' && GAMES[gameId]) return viewWords(gameId);
    const g = GAMES[gameId];
    const lessons = flat(g);
    const synthetic = ['_daily', '_test', '_tactics', '_exam', '_mine', '_endgame', '_score', '_tsumego', '_review'].includes(lessonId);
    const idx = synthetic ? -1 : lessons.findIndex((l) => l.id === lessonId);
    // その遊びにない練習（将棋・麻雀のタクティクス、麻雀の終盤ドリル、チェス・将棋の点数計算）は URL で開いても一覧へ戻す
    const offered = !synthetic || !((lessonId === '_tactics' && !g.tacticsBank?.length)
      || (lessonId === '_endgame' && (g.id === 'mahjong' || g.id === 'go')) || (lessonId === '_score' && g.id !== 'mahjong')
      || (lessonId === '_tsumego' && g.id !== 'go'));
    const lesson = !offered ? null : synthetic ? syntheticLesson(g, lessonId) : lessons[idx];
    if (!lesson || !lesson.steps?.length) { location.hash = `#/${gameId}`; return el('div'); }

    const root = el('div', 'shell');
    root.style.setProperty('--tone', `var(--${g.id})`);
    root.appendChild(el('div', 'crumb',
      `<a href="#/${g.id}">${g.name}</a> ／ ${lesson.title}`));
    const host = el('div');
    root.appendChild(host);

    // 「#/chess/レッスンのID/3」のように番号をつけると、3番目の画面だけを開く（「おかしいかも」の文に書くリンク）
    const nth = !synthetic && /^\d+$/.test(mode) ? Number(mode) : 0, look = nth >= 1 && nth <= lesson.steps.length;
    const only = look ? [nth - 1] : mode === 'review'
      ? [...new Set(store.pendingReviews(`${lesson.id}#`).map((r) => stepIndexOf(lesson, r.stepKey)))]
        .filter((n) => n >= 0 && lesson.steps[n].type !== 'teach').sort((a, b) => a - b)
      : null;
    new LessonRunner(lesson, host, {
      only,
      look,
      onReport: openReport,
      intro: synthetic ? null : () => similarNote(g, lesson),
      // 実力テストは記録しない（毎回ちがう問題なので）。今日の1問は連続日数に数える
      transient: ['_test', '_tactics', '_exam', '_mine', '_endgame', '_score', '_tsumego', '_review'].includes(lessonId),
      onFinish: ({ correct, total, review }) => {
        if (look) {
          const stage = el('div', 'stage', `<h2>${lesson.title}</h2><p>${lesson.steps.length}画面のうち、${nth}番目だけを開いていました。レッスンの記録はつけていません。</p>`), acts = el('div', 'actions');
          stage.style.setProperty('--tone', `var(--${g.id})`);
          for (const [label, cls, fn] of [['レッスンをはじめから', 'tone', () => (location.hash = `#/${g.id}/${lesson.id}`)], ['もう一度', 'ghost', render], ['一覧にもどる', 'ghost', () => (location.hash = `#/${g.id}`)]]) {
            const b = el('button', `btn btn--${cls}`, label);
            b.addEventListener('click', () => fn());
            acts.appendChild(b);
          }
          stage.appendChild(acts);
          host.replaceChildren(stage);
          return;
        }
        askPersist();   // 1つ終えたところで、進捗を消されにくくするようブラウザに頼む
        if (lessonId === '_exam') {
          store.recordLesson(`${g.id}._exam`, { correct, total });
          const stage = el('div', 'stage');
          stage.style.setProperty('--tone', `var(--${g.id})`);
          const best = store.state.lessons[`${g.id}._exam`];
          stage.innerHTML = `<h2>級・段テスト 結果</h2>
            <p>${total}問中 ${correct}問を一発で正解。このアプリでの目安は <strong>${examRank(correct, total)}</strong> です。</p>
            <p class="note">これまでの最高：${examRank(best.correct, best.total)}。${examAdvice(correct, total)}</p>
            <p class="note">※アプリの問題の正答率から出した目安です。連盟・棋院などの段級位や、対局サイトの級・レーティングとは別のものです。</p>`;
          const a = el('div', 'actions');
          const again = el('button', 'btn btn--tone', 'もう一度受ける');
          again.addEventListener('click', () => { location.hash = `#/${g.id}`; setTimeout(() => (location.hash = `#/${g.id}/_exam`), 0); });
          const back = el('button', 'btn btn--ghost', '一覧にもどる');
          back.addEventListener('click', () => (location.hash = `#/${g.id}`));
          a.append(again, back); stage.appendChild(a);
          host.innerHTML = ''; host.appendChild(stage);
          return;
        }
        const next = review || synthetic ? null : lessons[idx + 1];
        // 間違えた問題が「復習」に入るのは、レッスンと今日の1問だけ。実力テストやドリルでは案内を出さない
        const inReview = correct < total && (!synthetic || lessonId === '_daily');
        const stage = el('div', 'stage');
        stage.style.setProperty('--tone', `var(--${g.id})`);
        stage.innerHTML = `
          <h2>${lesson.title} ${review ? '復習おわり' : '修了'}</h2>
          <p>${total ? `${total}問中 ${correct}問を一発で正解しました。` : 'お疲れさまでした。'}
          ${inReview ? `間違えた問題は、${g.name}の一覧の「復習」から解き直せます。` : ''}</p>`;
        const acts = el('div', 'actions'), more = synthetic || review ? null : similarNote(g, lesson, true);
        if (more) stage.appendChild(more);
        if (next) {
          const b = el('button', 'btn btn--tone', `つぎへ：${next.title}`);
          b.addEventListener('click', () => (location.hash = `#/${g.id}/${next.id}`));
          acts.appendChild(b);
        }
        const b2 = el('button', 'btn btn--ghost', '一覧にもどる');
        b2.addEventListener('click', () => (location.hash = `#/${g.id}`));
        acts.appendChild(b2);
        stage.appendChild(acts);
        host.innerHTML = '';
        host.appendChild(stage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
    return root;
  }

  // ── 同期パネル ─────────────────────────────────────────
  function openSync() {
    const status = store.syncStatus();
    const sheet = el('div', 'sheet');
    const card = el('div', 'sheet__card');
    sheet.appendChild(card);

    const label = {
      off: 'この端末に保存しています（自動同期は使っていません）',
      loading: '読み込み中…',
      ready: 'ログインすれば同期できます',
      on: '同期しています',
      error: '同期に接続できませんでした',
    }[status] || status;

    card.innerHTML = `
      <h2>進捗の保存</h2>
      <p>この端末には自動で保存されています。${status === 'on'
        ? '<br>いまはログイン中なので、PCとスマホの進捗が自動でそろいます。'
        : ''}</p>
      <p><strong>状態：</strong>${label}</p>`;

    const row = el('div', 'sheet__row');
    if (status === 'ready') {
      const b = el('button', 'btn', 'Googleでログインして同期する');
      b.addEventListener('click', async () => {
        try { await store.sync.signIn(); } catch (e) { toast('ログインできませんでした'); }
      });
      row.appendChild(b);
    }
    if (status === 'on') {
      const b = el('button', 'btn btn--ghost', 'ログアウト');
      b.addEventListener('click', async () => { await store.sync.signOut(); sheet.remove(); openSync(); });
      row.appendChild(b);
    }
    if (status === 'off') {
      // 使う人向けの説明にする（自動同期の設定方法は開発者向けなので、ここには出さない。
      // 設定するときは、このファイルの firebaseConfig（「firebase-config.js」の区切りの下）に書き込む）
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
      card.appendChild(el('p', null,
        '進捗はこのブラウザの中にだけ保存されています。ブラウザのデータを消したり、別の端末で開いたりすると引き継がれません。'
        + 'ときどき下の「引き継ぎコードをコピー」で控えを取っておくと安心です。'
        + (ios && !standalone
          ? '<br>iPhone・iPadのSafariでは、しばらく開かないサイトのデータが消えることがあります。共有ボタンから「ホーム画面に追加」して使うと消えにくくなります。'
          : '')));
    }

    const copy = el('button', 'btn btn--ghost', '引き継ぎコードをコピー');
    const paste = el('button', 'btn btn--ghost', 'コードを読み込む');
    // コードを見せる・貼り付ける欄（prompt より長いコードを扱いやすい）
    const box = el('div', 'syncbox');
    box.hidden = true;
    const boxNote = el('p', 'syncbox__note');
    const ta = document.createElement('textarea');
    ta.className = 'syncbox__ta';
    ta.rows = 4;
    ta.spellcheck = false;
    ta.setAttribute('aria-label', '引き継ぎコード');
    const boxRow = el('div', 'sheet__row');
    const load = el('button', 'btn', '読み込む');
    boxRow.appendChild(load);
    box.append(boxNote, ta, boxRow);
    copy.addEventListener('click', async () => {
      const code = store.exportCode();
      try { await navigator.clipboard.writeText(code); toast('コピーしました'); box.hidden = true; }
      catch {
        // コピーできない画面では、欄に出して選んでおく
        box.hidden = false; load.hidden = true;
        boxNote.textContent = 'このコードを選んでコピーし、控えておいてください。';
        ta.readOnly = true; ta.value = code; ta.focus(); ta.select();
      }
    });
    paste.addEventListener('click', () => {
      box.hidden = false; load.hidden = false;
      boxNote.textContent = '別の端末でコピーした引き継ぎコードを貼り付けて、「読み込む」を押してください。';
      ta.readOnly = false; ta.value = ''; ta.focus();
    });
    load.addEventListener('click', () => {
      const code = ta.value.trim();
      if (!code) { ta.focus(); return; }
      try { store.importCode(code); toast('読み込みました'); sheet.remove(); render(); }
      catch { toast('コードを読み取れませんでした'); }
    });
    row.append(copy, paste);
    card.append(row, box);

    const row2 = el('div', 'sheet__row');
    const reset = el('button', 'btn btn--ghost', '進捗をすべて消す');
    reset.addEventListener('click', () => {
      const msg = store.syncStatus() === 'on'
        ? '進捗をすべて消します。同期しているほかの端末からも消えます。よろしいですか。'
        : 'この端末の進捗をすべて消します。よろしいですか。';
      if (confirm(msg)) {
        store.reset(); sheet.remove(); render(); toast('消しました');
      }
    });
    const close = el('button', 'btn btn--ghost', '閉じる');
    close.addEventListener('click', () => sheet.remove());
    row2.append(reset, close);
    card.appendChild(row2);

    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
    document.body.appendChild(sheet);
    wireSheet(sheet, card);
  }

  function openSettings() {
    const sheet = el('div', 'sheet');
    const card = el('div', 'sheet__card');
    sheet.appendChild(card);
    card.innerHTML = `<h2>設定</h2><p>この端末だけの設定です。進捗とは別に保存されます。</p>`;

    const group = (title) => { card.appendChild(el('h3', 'sheet__h', title)); };
    const row = (label, note, checked, onChange) => {
      const l = el('label', 'toggle toggle--row');
      l.innerHTML = `<input type="checkbox" ${checked ? 'checked' : ''}>
        <span><b>${label}</b>${note ? `<small>${note}</small>` : ''}</span>`;
      l.querySelector('input').addEventListener('change', (e) => onChange(e.target.checked));
      card.appendChild(l);
      return l;
    };

    group('音');
    row('効果音を鳴らす', '駒や牌の音、正誤の合図', sfx.on, () => { sfx.toggle(); });

    group('盤の補助');
    row('動かせる場所を表示する', '駒をタップしたとき、行けるマスに印を出します',
      settings.get('showMoves'), (v) => settings.set('showMoves', v));
    row('危ない行き先を警告する', 'そこへ動かすと取られてしまうマスに赤い×を出します',
      settings.get('warnUnsafe'), (v) => settings.set('warnUnsafe', v));
    row('相手の利きを表示する', '相手の駒が届いているマスを薄く塗ります（情報量が多くなります）',
      settings.get('showThreat'), (v) => settings.set('showThreat', v));
    row('相手の狙いを先に質問する', '対局中に相手の狙いがあるとき、答えを言う前に「どこが危ない？」と聞きます。オフにすると、すぐに答えを表示します',
      settings.get('askThreat') !== false, (v) => settings.set('askThreat', v));
    row('相手の応手を予想する', '自分が指したあと、相手がどう応じるかを1手だけ予想します。読む力がいちばん伸びる練習です',
      settings.get('predict') !== false, (v) => settings.set('predict', v));

    group('見やすさ');
    row('印に形もつける', '良いマスに〇、危ないマスに×を重ねます。色だけに頼らない表示です',
      settings.get('shapes') !== false, (v) => settings.set('shapes', v));
    row('言葉に点線をつける', '点線のついた言葉を押すと、短い説明が出ます。オンにすると、つぎの問題からつきます',
      settings.get('words') !== false, (v) => settings.set('words', v));
    const ts = el('label', 'toggle toggle--row');
    ts.innerHTML = `<span><b>文字の大きさ</b><small>画面全体の大きさが変わります</small></span>`;
    const tsel = el('select', 'detail');
    tsel.innerHTML = TEXT_SIZES.map((t) => `<option value="${t.id}" ${t.id === (settings.get('textSize') || 'normal') ? 'selected' : ''}>${t.label}</option>`).join('');
    tsel.addEventListener('change', (e) => settings.set('textSize', e.target.value));
    ts.appendChild(tsel);
    card.appendChild(ts);

    group('麻雀');
    row('4人打ちで赤ドラを使う', '萬子・筒子・索子の5を1枚ずつ赤にします。持っているだけで1翻（役がある手のみ）。いまの麻雀はほとんどこのルールです',
      settings.get('aka'), (v) => settings.set('aka', v));

    group('コーチ');
    const dl = el('label', 'toggle toggle--row');
    dl.innerHTML = `<span><b>講評の詳しさ</b><small>対局中に出る説明の量</small></span>`;
    const sel = el('select', 'detail');
    sel.innerHTML = DETAILS.map((d) =>
      `<option value="${d.id}" ${d.id === settings.get('coachDetail') ? 'selected' : ''}>${d.label}</option>`).join('');
    sel.addEventListener('change', () => settings.set('coachDetail', sel.value));
    dl.appendChild(sel);
    card.appendChild(dl);

    group('その他');
    const stb = el('button', 'btn btn--ghost btn--sm', '自己診断を実行する');
    stb.addEventListener('click', () => { location.href = `${location.pathname}?selftest`; });
    const stn = el('p', 'note', 'すべての問題の表示・詰みの検算・麻雀の計算・保存まわりを、このアプリ自身で確かめます（1分ほど）。進捗は変わりません');
    card.append(stb, stn);

    const row2 = el('div', 'sheet__row');
    const close = el('button', 'btn', '閉じる');
    close.addEventListener('click', () => sheet.remove());
    row2.appendChild(close);
    card.appendChild(row2);

    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
    document.body.appendChild(sheet);
    wireSheet(sheet, card);
  }

  // ── ルーティング ───────────────────────────────────────
  /**
   * 自己診断（?selftest で開く）。
   * 全問の表示・詰みの検算・麻雀の受け入れと点数計算・保存まわりを、このファイル自身で確かめる。
   * 手を入れたあと、壊れていないかを自分で確認できるようにしておく。
   */
  async function runSelfTest(root) {
    // 診断のあいだは保存も同期もしない。終わったら診断前の状態に戻す
    const savedState = store.state;
    const savedWrite = store._writeLocal, savedPush = store.sync.push;
    const savedValues = settings.values;
    store._writeLocal = () => {};
    store.sync.push = () => {};
    settings.values = { ...savedValues };
    settings.set = (k, v) => { settings.values[k] = v; };
    try { await runSelfTestBody(root); } finally {
      store.state = savedState;
      store._writeLocal = savedWrite;
      store.sync.push = savedPush;
      settings.values = savedValues;
      delete settings.set;
    }
  }
  async function runSelfTestBody(root) {
    const C = NS_CHESS, S = NS_SHOGI, M = NS_MAHJONG;
    const head = el('h1', 'hero__t', '自己診断');
    const prog = el('p', 'note', '準備中…');
    const list = el('div', 'llist');
    root.append(head, prog, list);
    let allFail = 0;   // 要確認の数。どの項目も、section で足す（足し忘れると、上に「すべて合格しました」と出てしまう）
    const breathe = () => new Promise((r) => setTimeout(r, 0));
    const section = (title, ok, n, notes = []) => {
      allFail += notes.length;
      const row = el('div', 'selft');
      row.innerHTML = `<span class="selft__b" data-ok="${ok}">${ok ? '合格' : '要確認'}</span>`
        + `<span><span class="lrow__t">${title}</span><br><span class="lrow__d">${n}件を確認${notes.length ? `／${notes.length}件が要確認` : ''}</span></span>`;
      if (notes.length) {
        const ul = el('ul', 'selft__list');
        ul.innerHTML = notes.slice(0, 12).map((x) => `<li>${x}</li>`).join('');
        row.appendChild(ul);
      }
      list.appendChild(row);
    };

    // 1. 全レッスンの全ステップが、エラーなく表示できるか
    const host = el('div');
    host.style.cssText = 'position:absolute;left:-9999px;top:0;width:360px';
    document.body.appendChild(host);
    let steps = 0, rps = 0;
    const stepFails = [], rpFails = [];
    for (const g of Object.values(GAMES)) {
      for (const l of flat(g)) {
        // よそ（実力テストなど）で出したときも、もとのレッスンが分かるか。はじめと終わりの問題で見る
        const own = problemPool({ chapters: [{ lessons: [l] }] });
        for (const p of new Set([own[0], own[own.length - 1]].filter(Boolean))) {
          rps++;
          const src = sourceOf(g, { id: `${g.id}._test` }, standalone(p.step, l.title)), alone = (st) => JSON.stringify(standalone(st, ''));   // 番号だけがちがう同じ問題は、どちらでもよい
          if (!src || alone(src.lesson.steps[src.i]) !== alone(p.step)) rpFails.push(`${l.id} #${p.i}：ほかの所で出すと、もとのレッスンが${src ? `${src.lesson.id} #${src.i}になる` : '見つからない'}`);
        }
        for (let i = 0; i < l.steps.length; i++) {
          const t = l.steps[i].type;
          if (t === 'play' || t === 'play4') continue;
          steps++;
          const box = el('div');
          host.appendChild(box);
          try {
            const run = new LessonRunner(l, box, { only: [i], transient: true, onReport: () => {} });
            if (!box.querySelector('.stage')) stepFails.push(`${l.id} #${i}（${t}）が表示されない`);
            else if (/undefined|NaN|\[object/.test(box.textContent)) stepFails.push(`${l.id} #${i}（${t}）の文章に undefined/NaN`);
            // 「おかしいかも」の文に、レッスンの番号と、いまの盤が入るか
            rps++;
            const text = reportText(run);
            if (!text.includes(`の${i + 1}番目`) || !text.includes(`・番号：${l.id} の ${i + 1}（`) || !text.includes(`#/${g.id}/${l.id}/${i + 1}\n`)) rpFails.push(`${l.id} #${i}：番号がちがう`);
            else if (/undefined|NaN|\[object/.test(text)) rpFails.push(`${l.id} #${i}：文に undefined/NaN`);
            else if (box.querySelector('[data-sq]') && !/・盤：[^\n]*[A-Za-z1-9]\//.test(text)) rpFails.push(`${l.id} #${i}：盤が入っていない`);
          } catch (e) { stepFails.push(`${l.id} #${i}（${t}）で例外：${e}`); }
          box.remove();
          if (steps % 40 === 0) { prog.textContent = `問題の表示を確認中… ${steps}問`; await breathe(); }
        }
      }
    }
    host.remove();
    section('すべての問題が表示できる', !stepFails.length, steps, stepFails);
    section('「おかしいかも」の文で、どの問題かが分かる', !rpFails.length, rps, rpFails);

    // 1-2. レッスンのIDが重なっていないか（重なると、一覧で押したのと別のレッスンが開く）
    const idFails = [];
    let ids = 0;
    for (const g of Object.values(GAMES)) {
      const ls = flat(g);
      ls.forEach((l, k) => {
        ids++;
        if (!l.id.startsWith(`${g.id}.`)) idFails.push(`${l.id}：ゲーム名で始まっていない`);
        const at = ls.findIndex((x) => x.id === l.id);
        if (at !== k) idFails.push(`${l.id}（${l.title}）：同じIDの「${ls[at].title}」があり、一覧から開けない`);
      });
    }
    section('すべてのレッスンが一覧から開ける（IDが重ならない）', !idFails.length, ids, idFails);

    // 1-2. 似たレッスンの案内：進む先のレッスンがあって、「くわしくは」はあとの章、「復習」は前の章を指しているか。はじめと終わりの文が作れるか
    const smFails = [];
    let sms = 0;
    for (const [kind, table] of [['more', NS_SIMILAR.MORE], ['back', NS_SIMILAR.BACK]]) for (const id of Object.keys(table)) {
      sms++;
      const g = GAMES[id.split('.')[0]], at = (k) => g.chapters.findIndex((c) => c.lessons.some((l) => l.id === k)), lesson = flat(g).find((l) => l.id === id), x = lesson && NS_SIMILAR.of(g, id);
      if (!x) { smFails.push(`${id}：レッスンか、進む先がない`); continue; }
      if (x.kind !== kind || !x.to.every((t) => (kind === 'more' ? at(t.lesson.id) > at(id) : at(t.lesson.id) < at(id)))) smFails.push(`${id}：章の順番が逆`);
      if (!similarNote(g, lesson, kind === 'more')?.querySelector('a[href]') || similarNote(g, lesson, kind === 'back' ? true : false)?.querySelector('a[href]')) smFails.push(`${id}：案内の出し方`);
    }
    section('似たレッスンの案内が、正しい章を指している', !smFails.length, sms, smFails);

    // 言葉の説明（用語集）：図が描けて、習うレッスンがあるか。レッスンの文の中で、言葉が見つかるか
    const wdFails = [];
    let wds = 0;
    for (const g of Object.values(GAMES)) {
      const lessons = flat(g), prompts = lessons.flatMap((l) => l.steps).map((x) => x.prompt).filter((x) => typeof x === 'string').join('\n');
      for (const e of NS_WORDS.all(g.id)) {
        wds++;
        try {
          const host = el('div');
          if (e.f && !(wordFigure(host, g.id, e) && host.querySelector('svg, .tile'))) wdFails.push(`${g.name}「${e.w}」の図が出ない`);
        } catch (err) { wdFails.push(`${g.name}「${e.w}」の図：${err.message || err}`); }
        if (e.l && !lessons.some((l) => l.id === e.l)) wdFails.push(`${g.name}「${e.w}」を習うレッスンがない`);
        if (wds % 40 === 0) await breathe();
      }
      if (NS_WORDS.find(g.id, prompts).length < 10) wdFails.push(`${g.name}の問題文の中で、言葉が見つからない`);
    }
    section('言葉の説明と図が、全部そろっている', !wdFails.length, wds, wdFails);

    // 2. 詰みの検算（チェス・将棋）
    prog.textContent = '詰みの検算中…';
    await breathe();
    const mateFails = [];
    let mates = 0;
    for (const l of flat(GAMES.chess)) {
      for (const [i, st] of l.steps.entries()) {
        if (st.type === 'mateIn' && (st.moves || 3) <= 3) {
          mates++;
          const k = ((st.moves || 3) + 1) / 2;
          const opts = { w: st.w || 8, h: st.h || 8 };
          if (!C.findForcedMate(st.board, st.side || 'w', opts, k, 4000)) mateFails.push(`${l.id} #${i}：${st.moves || 3}手で詰まない`);
          else if (k > 1 && C.findForcedMate(st.board, st.side || 'w', opts, k - 1, 2000)) mateFails.push(`${l.id} #${i}：もっと短い詰みがある`);
          await breathe();
        }
        if (st.type === 'move' && st.goal === 'mate') {
          mates++;
          if (!C.findMateIn1(st.board, st.side || 'w', { w: st.w || 8, h: st.h || 8 }).length) mateFails.push(`${l.id} #${i}：1手詰めがない`);
        }
      }
    }
    for (const l of flat(GAMES.shogi)) {
      for (const [i, st] of l.steps.entries()) {
        if (st.type === 'mateIn' && st.mustCheck !== false && (st.moves || 3) <= 3) {
          mates++;
          if (!S.findMateIn(st.state, st.moves || 3, st.shape, 4000)) mateFails.push(`${l.id} #${i}：${st.moves || 3}手詰めがない`);
          await breathe();
        }
        if (st.type === 'move' && st.goal === 'mate') {
          mates++;
          if (!S.findMateIn1(st.state, st.shape).length) mateFails.push(`${l.id} #${i}：1手詰めがない`);
        }
      }
    }
    section('詰みの問題が、書かれた手数で詰む', !mateFails.length, mates, mateFails);

    // 2-2. チェスの両取り・ピン・串刺し・はじめの10手：押して答える問題の答えがあるか。両取りの問題の正解が、本当に両取りか。まちがいのあとに見せる黒の手が指せるか
    const wzFails = [];
    let wzs = 0;
    for (const l of flat(GAMES.chess)) {
      for (const [i, st] of l.steps.entries()) {
        const o = { w: 8, h: 8 }, at = `${l.id} #${i}`;
        if (st.type === 'scan') { wzs++; const n = Object.values(NS_LESSON.scanSpots(st, o)).filter((x) => x.fork).length; if (n !== 1) wzFails.push(`${at}：両取りになるマスが${n}つ`); }
        if (st.type === 'cpick') { wzs++; if (!NS_LESSON.pickAnswer(st, o).length) wzFails.push(`${at}：答えの駒がない`); }
        if (st.type === 'spots') { wzs++; const n = NS_LESSON.spotAnswer(st, o).length; if (!n || n > 6) wzFails.push(`${at}：答えが${n}個`); }
        if (st.type !== 'bestmove' || !st.show) continue;
        wzs++;
        if (st.aim === 'fork') for (const a of st.answers) if (NS_GOALS.chessTactic(st.board, C.applyMove(st.board, a.from, a.to, o), a, 'w', o)?.name !== '両取り') wzFails.push(`${at}：正解が両取りにならない`);
        for (const [k, r] of Object.entries(st.replies || {})) if (r && !C.legalMoves(C.applyMove(st.board, k.slice(0, 2), k.slice(2), o), r.slice(0, 2), o).includes(r.slice(2))) wzFails.push(`${at}：黒の手 ${r} が指せない`);
      }
    }
    section('チェスの両取り・ピン・はじめの10手の問題が、盤と合っている', !wzFails.length, wzs, wzFails);

    // チェス「勝ちきる」：正解が指せて、引き分けにならないか。キング＋クイーン（ルーク）だけの局面は、詰みまでの手数の表とも比べる
    const kcFails = [];
    let kcs = 0;
    for (const l of flat(GAMES.chess)) for (const [i, st] of l.steps.entries()) {
      if (st.type !== 'kachi') continue;
      kcs++;
      for (const e of NS_LESSON.kachiErrors(st).slice(0, 3)) kcFails.push(`${l.id} #${i}：${e}`);
      for (let s = st; s; s = s.next && NS_LESSON.kachiNext(s, s.good[0])) {
        const list = s.opts ? null : NS_KXK.moves(s.board);
        if (list) for (const m of s.good || []) if (!list.find((x) => x.from + x.to === m)?.n) kcFails.push(`${l.id} #${i}：${m} では、詰ませられない`);
      }
      if (kcs % 10 === 0) await breathe();
    }
    section('チェスの勝ちきる問題が、詰みまでの表と合っている', !kcFails.length, kcs, kcFails);

    // チェス「キングを攻める」：手順が指せるか。まちがいの説明に書いた手が指せるか。詰みの問題は、書いた手数で詰み、もっと短い詰みがないか
    prog.textContent = 'キングを攻める問題の検算中…';
    await breathe();
    const seFails = [];
    let ses = 0;
    for (const l of flat(GAMES.chess)) for (const [i, st] of l.steps.entries()) {
      if (st.type !== 'seme') continue;
      ses++;
      for (const e of NS_LESSON.semeErrors(st)) seFails.push(`${l.id} #${i}：${e}`);
      const k = (st.line.length + 1) / 2;
      if (st.goal === 'mate' && !st.loose && k <= 2) {
        if (!C.findForcedMate(st.board, 'w', { w: 8, h: 8 }, k, 4000)) seFails.push(`${l.id} #${i}：${k}手で詰まない`);
        else if (k > 1 && C.findForcedMate(st.board, 'w', { w: 8, h: 8 }, k - 1, 2000)) seFails.push(`${l.id} #${i}：もっと短い詰みがある`);
      }
      await breathe();
    }
    section('チェスのキングを攻める問題が、盤と合っている', !seFails.length, ses, seFails);

    // 「人と対局するまえに」：見直しの1局が指せて、答えの手がいちばん損をしているか。振り駒・ニギリ・サイコロ・時計の図の答えが、計算と合うか
    prog.textContent = '1局の見直しの検算中…';
    await breathe();
    const hiFails = [];
    let his = 0;
    for (const g of Object.values(GAMES)) for (const l of flat(g)) for (const [i, st] of l.steps.entries()) {
      const want = st.type === 'quiz' ? NS_LESSON.hitoAnswer(st) : null;
      if (st.type !== 'minaoshi' && !want) continue;
      his++;
      if (want) { if (st.choices.map((c, k) => (c.t.includes(want) ? k : -1)).filter((k) => k >= 0).join() !== String(st.answer)) hiFails.push(`${l.id} #${i}：図から計算した答え「${want}」と合わない`); continue; }
      for (const e of NS_LESSON.minaErrors(st, g.id)) hiFails.push(`${l.id} #${i}：${e}`);
      await breathe();
    }
    section('1局の見直しと、振り駒・ニギリ・サイコロ・時計の問題が、計算と合っている', !hiFails.length, his, hiFails);

    // 2-3. 将棋の1手詰め：詰む手が答えの1つだけか。詰まない王手には、見せる相手の手があるか。「詰んでいますか？」の問題は、防ぎ方が1種類だけか
    prog.textContent = '1手詰めの検算中…';
    await breathe();
    const tmFails = [];
    let tms = 0;
    for (const l of flat(GAMES.shogi)) {
      for (const [i, st] of l.steps.entries()) {
        const at = `${l.id} #${i}`, { checkWays, mateAnswer, tsumeReply, moveKey } = NS_LESSON;
        if (st.type === 'matecheck') {
          tms++;
          const d = checkWays(st.state, st.shape), n = ['run', 'take', 'block'].filter((k) => d[k].length).length;
          if (n > 1 || !d.by.includes(st.last) || (mateAnswer(d) === 'mate') !== S.isMate(st.state, st.shape)) tmFails.push(`${at}：詰みの判定がおかしい`);
        }
        if (st.type !== 'bestmove' || !st.tsume) continue;
        tms++;
        const won = S.findMateIn1(st.state, st.shape).map(moveKey);
        if (won.join() !== st.answers.map(moveKey).join()) tmFails.push(`${at}：詰む手が ${won.join('・') || 'ない'}`);
        for (const m of S.allLegalMoves(st.state, st.shape)) {
          const next = S.applyMove(st.state, m, st.shape);
          if (S.inCheck(next.board, next.turn, st.shape) && !S.isMate(next, st.shape) && !tsumeReply(st, m, next, st.shape)) tmFails.push(`${at}：${moveKey(m)} のあとに見せる手がない`);
        }
        if (tms % 8 === 0) await breathe();
      }
    }
    section('将棋の1手詰めの、詰む手が1つだけ', !tmFails.length, tms, tmFails);

    // 2-3b. 将棋の3手詰め（1手ずつ進める問題）：3手で詰む1手目が1つだけか。書いてある相手の受けと、とどめが、盤のルールに合っているか
    prog.textContent = '3手詰めの検算中…';
    await breathe();
    const sanFails = [];
    let sans = 0;
    for (const l of flat(GAMES.shogi)) for (const [i, st] of l.steps.entries()) {
      if (st.type !== 'tsume3') continue;
      sans++;
      for (const e of NS_LESSON.tsume3Errors(st)) sanFails.push(`${l.id} #${i}：${e}`);
      if (sans % 3 === 0) await breathe();
    }
    section('将棋の3手詰めの、1手目が1つだけ', !sanFails.length, sans, sanFails);

    // 将棋「囲いと攻めの組み立て」：さがす問題の答えがあるか。正解・相手の応手・つづきの正解・まちがいのあとに見せる手が、本当に指せるか
    const kmFails = [];
    let kms = 0;
    for (const l of flat(GAMES.shogi)) for (const [i, st] of l.steps.entries()) {
      const at = `${l.id} #${i}`, sh = st.shape, { spotAnswer, moveKey } = NS_LESSON;
      const find = (state, a) => S.allLegalMoves(state, sh).filter((m) => m.to === a.to && (m.from || null) === (a.from || null) && (m.drop || null) === (a.drop || null));
      if (st.type === 'spots') { kms++; const n = spotAnswer(st, sh).length; if (!n || n > 6) kmFails.push(`${at}：答えが${n}個`); }
      if (st.type !== 'bestmove' || st.aim !== 'kumi') continue;
      kms++;
      for (let s = st, state = st.state; s; s = s.follow) {
        if (s.reply) {
          const r = find(state, s.reply).find((m) => !!m.promote === !!s.reply.promote);
          if (!r) { kmFails.push(`${at}：相手の応手が指せない`); break; }
          state = S.applyMove(state, r, sh);
        }
        const ok = s.answers.map((a) => find(state, a)[0]);
        if (ok.some((m) => !m) || !s.other?.any) { kmFails.push(`${at}：正解が指せないか、ほかの手へのひとことがない`); break; }
        for (const [k, r] of Object.entries(s.replies || {})) {
          const m = S.allLegalMoves(state, sh).find((x) => moveKey(x) === k);
          if (r && !(m && S.allLegalMoves(S.applyMove(state, m, sh), sh).some((x) => moveKey(x) === r))) kmFails.push(`${at}：見せる手 ${r} が指せない`);
        }
        state = S.applyMove(state, ok[0], sh);
      }
      if (kms % 10 === 0) await breathe();
    }
    section('将棋の囲いと攻めの問題が、盤と合っている', !kmFails.length, kms, kmFails);

    // 3. 麻雀：待ち・受け入れ・牌の枚数
    prog.textContent = '麻雀の問題を検算中…';
    await breathe();
    const mjFails = [];
    let mj = 0;
    for (const l of flat(GAMES.mahjong)) {
      for (const [i, st] of l.steps.entries()) {
        if (st.tiles && M.toCounts(st.tiles).some((c) => c > 4)) mjFails.push(`${l.id} #${i}：同じ牌が5枚以上`);
        if (st.type === 'waits' && st.tiles) {
          mj++;
          const w = M.waits(st.tiles, st.sets || 4);
          if (!w.length) mjFails.push(`${l.id} #${i}：テンパイではない`);
        }
        if (st.type === 'naki') {
          // 鳴くか鳴かないかの問題：牌の枚数と、打ってみた結果でいちばん得な選び方が答えになっているか
          mj++;
          const open = (st.melds || []).flat(), ans = [].concat(st.answer), sim = st.sim || {};
          if (st.hand.length + open.length !== 13 || M.toCounts([...st.hand, ...open, st.tile]).some((c) => c > 4)) mjFails.push(`${l.id} #${i}：牌の枚数が合わない`);
          const top = Math.max(...Object.keys(sim).filter((k) => !ans.includes(k)).map((k) => sim[k][2]));
          if (!ans.every((k) => sim[k] && sim[k][2] > top)) mjFails.push(`${l.id} #${i}：打ってみた結果と答えが合わない`);
        }
        if (st.type === 'mamoru') {
          // リーチされたときの問題：牌の枚数と、いちばん当たりにくい牌（または、100％安全な牌ぜんぶ）が答えになっているか
          mj++;
          const kinds = [...new Set(st.hand)], ans = [].concat(st.answer || []), sc = NS_LESSON.reachScene(st), ask = st.ask || 'one';
          if (M.toCounts([...st.hand, ...Object.values(st.riv).flat(), ...(st.ind ? [st.ind] : [])]).some((c) => c > 4)) mjFails.push(`${l.id} #${i}：同じ牌が5枚以上`);
          if (st.turns) { if (!kinds.some(sc.sure)) mjFails.push(`${l.id} #${i}：安全な牌がない`); }
          else if (ask === 'one') { if (!kinds.every((t) => ans.includes(t) || ans.every((a) => st.pct[a] < st.pct[t]))) mjFails.push(`${l.id} #${i}：もっと安全な牌がある`); }
          else if (ask === 'all') { if (!kinds.every((t) => ans.includes(t) === sc.sure(t))) mjFails.push(`${l.id} #${i}：100％安全な牌と答えが合わない`); }
          else if (ask === 'push') { if (!(st.odds[st.answer][2] > st.odds[st.answer === 'push' ? 'fold' : 'push'][2])) mjFails.push(`${l.id} #${i}：打ってみた結果と答えが合わない`); }
        }
        // 鳴いた人への守り方：牌の枚数・読みと答え・当たりやすさの数字（または、打ってみた結果）が合っているか
        if (st.type === 'fuuro') { mj++; for (const e of NS_LESSON.fuuroErrors(st)) mjFails.push(`${l.id} #${i}：${e}`); }
        if (st.type === 'mayoi') { mj++; for (const e of NS_LESSON.mayoiErrors(st)) mjFails.push(`${l.id} #${i}：${e}`); }
        if (st.type === 'yk') {
          // 役の問題：牌の枚数と、正解が1つに決まるか（役・翻・あと何枚かは、手の牌から計算する）
          mj++;
          const L = NS_LESSON, at = `${l.id} #${i}`, open = st.melds || [], sets = 4 - open.length, hand = M.sortTiles(st.hand), kinds = [...new Set(hand)];
          const far = (tiles, k) => M.yakuPlan(tiles, k, { melds: open, seatWind: st.seat || 'z2', roundWind: st.round || 'z1' })?.need ?? 99;
          const best = (list) => list.filter((x) => x === Math.min(...list)).length;   // いちばん近いものが、いくつあるか
          if (hand.length !== sets * 3 + (st.ask === 'cut' ? 2 : 1) || M.toCounts([...hand, ...open.flat(), ...(st.win ? [st.win] : [])]).some((c) => c > 4)) mjFails.push(`${at}：牌の枚数が合わない`);
          if (st.win && !M.waits(hand, sets).includes(st.win)) mjFails.push(`${at}：あがりの形ではない`);
          else if (st.ask === 'agari') { if (M.waits(hand, sets).filter((t) => L.ykEval(st, t).list.includes(st.yaku)).length !== 1) mjFails.push(`${at}：正解が1つに決まらない`); }
          else if (st.ask === 'cut') { if (best(kinds.map((t) => { const r = [...hand]; r.splice(r.indexOf(t), 1); return far(r, st.yaku); })) !== 1) mjFails.push(`${at}：正解が1つに決まらない`); }
          else if (st.ask === 'plan') { if (best(st.opts.map((k) => far(hand, k))) !== 1) mjFails.push(`${at}：正解が1つに決まらない`); }
          else if (st.ask === 'yaku') { if (!L.ykEval(st, st.win).list.every((k) => st.opts.includes(k))) mjFails.push(`${at}：ついている役が、選択肢にない`); }
          else if (st.ask === 'han') { const r = L.ykRows(st, st.win), n = r.length ? r.reduce((a, x) => a + x[1], L.ykDora(st, st.win)) : 0; if (!st.opts.includes(n)) mjFails.push(`${at}：答えの${n}翻が、選択肢にない`); }
          else if (st.ask === 'pinfu') { if (L.ykPinfu(st, st.win).length > 1) mjFails.push(`${at}：足りない条件が2つ以上ある`); }
        }
        // 何を切る？の問題：牌の枚数と、答えがはっきり決まるか（答えは、手の牌から計算する）
        if (st.type === 'kiru') { mj++; for (const e of NS_LESSON.kiruErrors(st)) mjFails.push(`${l.id} #${i}：${e}`); }
        if (st.type === 'discard' && st.tiles) {
          mj++;
          if (st.tiles.length !== (st.sets || 4) * 3 + 2) mjFails.push(`${l.id} #${i}：牌の枚数が合わない`);
          const t = NS_COACH.ukeire(M.sortTiles(st.tiles), st.sets || 4);
          const m = st.why && st.why.match(/最善は(.+?)切り/);
          if (m) {
            const ties = t.filter((r) => r.shanten === t[0].shanten && r.tiles === t[0].tiles).map((r) => M.tileName(r.tile));
            if (!ties.includes(m[1])) mjFails.push(`${l.id} #${i}：解説は${m[1]}切りだが、計算上は${ties.join('・')}`);
          }
        }
      }
      await breathe();
    }
    section('麻雀の問題と解説が、計算と合っている', !mjFails.length, mj, mjFails);

    // 3-2. 囲碁：問題がエンジンの判定で解けるか（「1つだけ」の問題はほかの手で解けないか）と、ルールの基本
    prog.textContent = '囲碁の問題を検算中…';
    await breathe();
    const goFails = [];
    let gos = 0;
    for (const l of flat(GAMES.go)) {
      for (const [i, st] of l.steps.entries()) {
        if (st.type === 'quiz' && st.goCheck) {
          // 「このシチョウは成功する？」の答えが、エンジンの読みと合っているか
          gos++;
          const G = NS_GO, p = G.parse(st.go.board), n = p.n, c = st.goCheck;
          const t = (c.target[1] - 1) * n + c.target[0] - 1, f = (c.first[1] - 1) * n + c.first[0] - 1;
          const r = G.play(p.s, n, f, 'X');
          const cap = !r.illegal && (r.s[t] !== 'O' || !G.canSave(r.s, n, t, r.ko));
          if (cap !== c.expect || st.answer !== (c.expect ? 0 : 1)) goFails.push(`${l.id} #${i}：答えがエンジンの読みと違う`);
          continue;
        }
        if (st.type === 'gline') {
          // 並べて覚える手順：1手ずつ、本当に打てるか
          gos++;
          const G = NS_GO, p = G.parse(st.board);
          let s = p.s, ko = -1, c = 'X';
          for (const [k, [x, y]] of st.line.entries()) {
            const r = G.play(s, p.n, (y - 1) * p.n + x - 1, c, ko);
            if (r.illegal) { goFails.push(`${l.id} #${i}：${k + 1}手目が打てない`); break; }
            s = r.s; ko = r.ko; c = G.other(c);
          }
          continue;
        }
        if (st.type === 'glife') {
          // 生き死に：書いてある手順がぜんぶ打てて、最後に石が取られるか、眼が2つできるか
          gos++;
          for (const e of NS_LESSON.lifeErrors(st).slice(0, 3)) goFails.push(`${l.id} #${i}：${e}`);
          if (gos % 20 === 0) await breathe();
          continue;
        }
        if (st.type === 'gend') {
          // 終わりの局面：手順がぜんぶ打てて、正解の手が、ほかのどの手よりも得か
          gos++;
          for (const e of NS_LESSON.endErrors(st).slice(0, 3)) goFails.push(`${l.id} #${i}：${e}`);
          continue;
        }
        if (st.type === 'gfu') {
          // 布石の1手：盤から計算した答えの点が、見える範囲にあるか。ほかの点に打ったときも、理由と相手の手が出せるか
          gos++;
          for (const e of NS_LESSON.fuErrors(st).slice(0, 3)) goFails.push(`${l.id} #${i}：${e}`);
          if (gos % 10 === 0) await breathe();
          continue;
        }
        if (st.type === 'gkou') {
          // コウ争い：正しく打てば最後まで進むか。まちがいの手の理由と、白の手の説明が出せるか
          gos++;
          for (const e of NS_LESSON.kouErrors(st).slice(0, 3)) goFails.push(`${l.id} #${i}：${e}`);
          if (gos % 10 === 0) await breathe();
          continue;
        }
        if (st.type !== 'gmove' && st.type !== 'gseq') continue;
        gos++;
        try {
          const sols = goSolutions(st);
          if (!sols.length) goFails.push(`${l.id} #${i}：正解の手が見つからない`);
          else if (st.unique && sols.length > 1) goFails.push(`${l.id} #${i}：正解が${sols.length}つある`);
        } catch (e) { goFails.push(`${l.id} #${i}：例外 ${e}`); }
        if (gos % 4 === 0) await breathe();
      }
    }
    {
      const G = NS_GO;
      const t1 = G.parse(['.X...', 'XOa..', '.X...', '.....', '.....']);
      gos++; if (G.play(t1.s, 5, t1.labels.a, 'X').captured?.length !== 1) goFails.push('石を取る判定がおかしい');
      const t2 = G.parse(['.X...', 'XaX..', '.X...', '.....', '.....']);
      gos++; if (G.play(t2.s, 5, t2.labels.a, 'O').illegal !== 'suicide') goFails.push('着手禁止点に打ててしまう');
      const t3 = G.parse(['.XO..', 'XOaO.', '.XO..', '.....', '.....']);
      const k3 = G.play(t3.s, 5, t3.labels.a, 'X');
      gos++; if (G.play(k3.s, 5, 6, 'O', k3.ko).illegal !== 'ko') goFails.push('コウをすぐに取り返せてしまう');
      const t4 = G.score({ n: 5, s: G.parse(['.X.O.', 'XX.OO', '..XO.', 'XXXO.', '..XO.']).s, caps: { X: 1, O: 0 } }, [], 0.5);
      gos++; if (t4.terr.X !== 5 || t4.terr.O !== 4 || t4.black !== 6 || t4.white !== 4.5) goFails.push(`地の計算がおかしい（黒${t4.terr.X}・白${t4.terr.O}）`);
    }
    section('囲碁のルールと問題が、エンジンの判定と合っている', !goFails.length, gos, goFails);

    // 4. 点数計算
    const scoreCases = [
      ['子 3翻30符 ロン', M.ronPoints(3, 30, false), 3900],
      ['親 3翻30符 ロン', M.ronPoints(3, 30, true), 5800],
      ['子 4翻30符 ロン', M.ronPoints(4, 30, false), 7700],
      ['子 満貫 ロン', M.ronPoints(5, 30, false), 8000],
      ['親 満貫 ロン', M.ronPoints(5, 30, true), 12000],
      ['子 跳満 ロン', M.ronPoints(6, 30, false), 12000],
      ['子 2翻30符 ツモ（子の支払い）', M.tsumoPoints(2, 30, false).fromKo, 500],
      ['子 2翻30符 ツモ（親の支払い）', M.tsumoPoints(2, 30, false).fromOya, 1000],
      ['親 2翻30符 ツモ（各家）', M.tsumoPoints(2, 30, true).fromKo, 1000],
      ['子 七対子25符2翻 ロン', M.ronPoints(2, 25, false), 1600],
    ];
    const scoreFails = scoreCases.filter(([, got, want]) => got !== want).map(([n, got, want]) => `${n}：${got}点（正しくは${want}点）`);
    section('点数計算が正しい', !scoreFails.length, scoreCases.length, scoreFails);

    // 5. 終盤ドリルの配置・棋譜の書き出し・復習の間隔
    prog.textContent = 'ドリルと棋譜の書き出しを確認中…';
    await breathe();
    const drillFails = [];
    let drills = 0;
    for (const [v, cfg] of Object.entries(NS_PLAY.CHESS_SETUPS)) {
      if (!cfg.make) continue;
      for (let i = 0; i < 30; i++) {
        drills++;
        const b = cfg.make();
        const vals = Object.values(b);
        if (!vals.includes('K') || !vals.includes('k')) { drillFails.push(`${v}：キングのない配置ができた`); break; }
        if (C.inCheck(b, 'b', { w: 8, h: 8 })) { drillFails.push(`${v}：最初から相手が王手されている`); break; }
      }
      await breathe();
    }
    // 棋譜：数手の対局を作って、書き出しが通るか
    try {
      let pos = { ...C.START_POSITION };
      const frames = [{ pos: { ...pos }, turn: 'w' }];
      for (const [a, b2] of [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6']]) {
        const piece = pos[a], took = !!pos[b2];
        pos = C.applyMove(pos, a, b2, { w: 8, h: 8 });
        frames.push({ pos: { ...pos }, turn: frames.length % 2 ? 'b' : 'w', mv: { from: a, to: b2, piece, took, promo: null } });
      }
      const pgn = NS_PLAY.toPGN ? NS_PLAY.toPGN(frames, { w: 8, h: 8 }, 'win') : null;
      if (pgn && !/1\. e4 e5 2\. Nf3 Nc6/.test(pgn)) drillFails.push(`PGNの書き出しがおかしい：${pgn.split('\n').pop()}`);
      if (pgn && /\[FEN /.test(pgn)) drillFails.push('初期配置からの対局に FEN が付いている');
      drills++;
      // アンパッサンと昇格の表記
      const ep0 = { e1: 'K', e8: 'k', e5: 'P', d7: 'p', a7: 'P' };
      const f2 = [{ pos: ep0, turn: 'b' }];
      let q = C.applyMove(ep0, 'd7', 'd5', { w: 8, h: 8 });
      f2.push({ pos: q, turn: 'w', mv: { from: 'd7', to: 'd5', piece: 'p', took: false, promo: null } });
      const q2 = C.applyMove(q, 'e5', 'd6', { w: 8, h: 8 });
      f2.push({ pos: q2, turn: 'b', mv: { from: 'e5', to: 'd6', piece: 'P', took: true, promo: null } });
      const pg2 = NS_PLAY.toPGN(f2, { w: 8, h: 8 }, 'draw:material');
      if (!/1\.\.\. d5 2\. exd6/.test(pg2) || !/\[FEN "/.test(pg2) || !/1\/2-1\/2/.test(pg2)) drillFails.push(`途中局面のPGNがおかしい：${pg2.split('\n').pop()}`);
      drills++;
    } catch (e) { drillFails.push(`棋譜の書き出しで例外：${e}`); }
    // 駒落ちチャレンジ：段階ごとの駒の数と先に指す側、勝ち負けでの進み方、手合割つきの棋譜
    try {
      const SG = NS_SHOGI, KO = NS_PLAY.KOMAOCHI;
      const left = { 十枚落ち: 10, 八枚落ち: 12, 六枚落ち: 14, 四枚落ち: 16, 二枚落ち: 18, 飛香落ち: 18, 飛車落ち: 19, 角落ち: 19, 香落ち: 19, 平手: 20 };
      for (const k of KO) {
        drills++;
        const st = NS_PLAY.komaochiStart(k.name);
        const cnt = (c) => Object.values(st.board).filter((p) => SG.colorOf(p) === c).length;
        if (cnt('w') !== left[k.name] || cnt('b') !== 20) drillFails.push(`駒落ち（${k.name}）の駒の数がおかしい：上手${cnt('w')}枚・下手${cnt('b')}枚`);
        if (st.turn !== (k.name === '平手' ? 'b' : 'w')) drillFails.push(`駒落ち（${k.name}）で先に指す側がおかしい`);
        if (!SG.allLegalMoves(st, SG.BIG).length) drillFails.push(`駒落ち（${k.name}）の最初の局面で指せる手がない`);
      }
      drills++;
      const i6 = KO.findIndex((x) => x.name === '六枚落ち'), last = KO.length - 1;
      const won = NS_PLAY.komaochiNext(i6, true, 1), lost1 = NS_PLAY.komaochiNext(i6, false, 0), lost2 = NS_PLAY.komaochiNext(i6, false, 1);
      const done = NS_PLAY.komaochiNext(last, true, 0), floor = NS_PLAY.komaochiNext(0, false, 1);
      if (won.i !== i6 + 1 || won.loss || lost1.i !== i6 || lost1.loss !== 1 || lost2.i !== i6 - 1 || lost2.loss || done.i !== last || floor.i !== 0) {
        drillFails.push('駒落ちチャレンジの段階の進み方がおかしい');
      }
      drills++;
      let st = NS_PLAY.komaochiStart('二枚落ち');
      const kf = [{ board: { ...st.board }, hands: SG.cloneHands(st.hands), turn: st.turn }];
      for (const mv of [{ from: '33', to: '34' }, { from: '77', to: '76' }]) {
        const piece = st.board[mv.from];
        st = SG.applyMove(st, mv, SG.BIG);
        kf.push({ board: { ...st.board }, hands: SG.cloneHands(st.hands), turn: st.turn, mv: { ...mv, piece } });
      }
      const kif = NS_PLAY.toKIF(kf, null, SG.BIG, { handicap: '二枚落ち' });
      if (!/手合割：二枚落ち/.test(kif) || !/上手：/.test(kif) || !/1 ３四歩\(33\)/.test(kif) || !/2 ７六歩\(77\)/.test(kif)) {
        drillFails.push('駒落ちの棋譜（KIF）の書き出しがおかしい');
      }
    } catch (e) { drillFails.push(`駒落ちチャレンジの確認で例外：${e}`); }
    // 復習の間隔（1→3→7→21→45日で卒業）
    try {
      const key = `_selftest.${Date.now()}`;
      store.recordMiss(key, 'k');
      const days = [];
      for (let i = 0; i < 5; i++) {
        const r = store.state.reviews[`${key}#k`];
        if (r.cleared) break;
        days.push(Math.round((r.due - Date.now()) / 864e5));
        store.clearReview(key, 'k');
      }
      if (days.join() !== '1,3,7,21,45') drillFails.push(`復習の間隔が ${days.join('→')}日（正しくは 1→3→7→21→45日）`);
      store.update((st) => { delete st.reviews[`${key}#k`]; });
      drills++;
    } catch (e) { drillFails.push(`復習の間隔の確認で例外：${e}`); }
    // 復習テストで間違えた問題は、盤や牌の絵がなくても、1問ずつ「自分の悪手から」に入る（同じ問題は2回入れない）
    try {
      const plain = flat(GAMES.mahjong).flatMap((l) => l.steps).filter((st) => st.type === 'quiz' && !st.board && !st.state && !st.tiles).slice(0, 3);
      const before = store.pendingMistakes('mahjong').length, box = el('div');
      new LessonRunner({ id: 'mahjong._selftest', game: 'mahjong', title: '', steps: [...plain, plain[0]].map((st) => ({ ...st, fromLesson: 'x', retryAsMistake: true })) }, box, { transient: true });
      for (let i = 0; i <= plain.length; i++) {
        [...box.querySelectorAll('button')].find((b) => b.textContent === 'わからないので次へ').click();
        box.querySelector('.actions button').click();
      }
      const made = store.pendingMistakes('mahjong').length - before;
      if (made !== plain.length) drillFails.push(`絵のない問題を${plain.length}問間違えたのに、「自分の悪手から」に入ったのは${made}問`);
      drills++;
    } catch (e) { drillFails.push(`間違えた問題の保存の確認で例外：${e}`); }
    section('ドリル・棋譜・復習の間隔が正しい', !drillFails.length, drills, drillFails);

    // 6. 保存と同期の合成
    const saveFails = [];
    try {
      const a = { lessons: { x: { done: true, correct: 1, total: 1, at: 100 } }, reviews: {}, mistakes: {}, games: {}, record: {}, streak: { count: 1, best: 1, last: '' }, updatedAt: 100, resetAt: 0 };
      const b = { lessons: { x: { done: true, correct: 2, total: 2, at: 200 } }, reviews: {}, mistakes: {}, games: {}, record: {}, streak: { count: 2, best: 2, last: '' }, updatedAt: 200, resetAt: 0 };
      const m = NS_STORE.mergeStates(a, b);
      if (m.lessons.x.correct !== 2) saveFails.push('新しい記録が優先されていない');
      // 盤ごとの強さ：盤ごとに対局数の多い方が残る。古い形式（盤ごとの記録がない）は、全部の対局を持ち点に数えた扱い
      const lvA = { full: { level: 'normal', run: 1, w: 1, l: 0, d: 0, at: 100 }, mini: { level: 'hard', run: 0, w: 4, l: 0, d: 0, at: 90 } };
      const lvB = { mini: { level: 'normal', run: 1, w: 1, l: 0, d: 0, at: 150 } };
      const m2 = NS_STORE.mergeStates({ ...a, record: { chess: { rating: 1010, w: 5, l: 0, d: 0, rn: 1, at: 100, lv: lvA } } },
        { ...b, record: { chess: { rating: 1000, w: 1, l: 0, d: 0, rn: 0, at: 150, lv: lvB } } });
      const lv2 = m2.record.chess.lv;
      if (lv2.mini?.level !== 'hard' || lv2.full?.w !== 1 || m2.record.chess.rn !== 1) saveFails.push('盤ごとの強さと成績の合成がおかしい');
      const m3 = NS_STORE.mergeStates({ ...a, record: { go: { rating: 1048, w: 3, l: 1, d: 0, level: 'hard', run: 0, at: 100 } } }, b);
      if (m3.record.go.rn !== 4 || Object.keys(m3.record.go.lv).length) saveFails.push('古い形式の成績の読み込みがおかしい');
      const code = store.exportCode();
      if (!code || code.length < 8) saveFails.push('書き出しコードが作れない');
      // 麻雀の成績：数えた局の多い方を採る。どちらの順で合わせても同じになる
      const mjA = { ...a, mj: { k: 10, a: 2, t: 1, ap: 8000, h: 1, hp: 3900, r: 2, f: 3, rk: [1, 0, 0, 0], at: 100 } };
      const mjB = { ...b, mj: { k: 7, a: 1, t: 0, ap: 2000, h: 2, hp: 5000, r: 1, f: 1, rk: [0, 0, 1, 0], at: 300 } };
      const x1 = NS_STORE.mergeStates(mjA, mjB), x2 = NS_STORE.mergeStates(mjB, mjA);
      if (x1.mj.k !== 10 || x1.mj.rk[0] !== 1 || JSON.stringify(x1.mj) !== JSON.stringify(x2.mj)) saveFails.push('麻雀の成績の合成がおかしい');
    } catch (e) { saveFails.push(`例外：${e}`); }
    section('進捗の保存・持ち出しが動く', !saveFails.length, 5, saveFails);

    // 8. コーチのひとこと：どの指摘の種類でも、どの良い手でも、文が作れる（「undefined」などが混ざらない）
    const talkFails = [];
    let talks = 0;
    const bad = (t) => !t || !t.text || /undefined|NaN|null|\[object/.test(t.text);
    const sample = { name: 'ナイト', by: 'ポーン', at: 'e5', moved: true, loss: 3, defended: false, target: 'ビショップ', piece: 'ナイト',
      safe: true, gain: 3, n: 1, fork: false, tile: '5萬', diff: 4, best: '北', k: 2, line: 2, mat: 5, from: 62, to: 45, a: 3, b: 3 };
    for (const game of ['chess', 'shogi', 'go', 'mahjong']) {
      for (const kind of Object.keys(NS_COACH.KIND_JA)) {
        for (const level of ['miss', 'blunder']) {
          talks++;
          try {
            const t = NS_COACH.talk(game, { level, lines: [{ kind, what: '指摘の文', d: { ...sample, moved: level === 'miss', pts: level === 'miss' ? 9 : 0 } }] }, { theme: kind, themeN: level === 'miss' ? 1 : 2, streak: 0 });
            if (bad(t)) talkFails.push(`${game}・${kind}：文が作れない（${t && t.text}）`);
          } catch (e) { talkFails.push(`${game}・${kind}：例外 ${e.message || e}`); }
        }
      }
      const goods = [{ mate: true }, { mateRun: 1 }, { stalemateSave: true }, { stalemate: true }, { deepGood: 3 }, { fork: true, hitNames: ['キング', 'ルーク'], hits: ['e8のキング', 'a8のルーク'] },
        { took: 'ナイト' }, { check: true }, { hits: ['e8のキング'], hitNames: ['キング'] }, { tenpai: true, waits: '5萬・8萬' }, { kinds: 3, tiles: 10 },
        { gcap: true, k: 2 }, { gsave: true }, { gdouble: true }, { gatari: true }, { gbest: true }, { grace: true, a: 3, b: 2 }, {}];
      for (const d of goods) {
        for (const streak of [1, 3]) {
          talks++;
          try {
            const t = NS_COACH.talk(game, { level: 'ok', lines: [{ kind: 'good', what: '良い手', d }] }, { streak });
            if (bad(t)) talkFails.push(`${game}・良い手 ${Object.keys(d).join(',') || '（ふつう）'}：文が作れない（${t && t.text}）`);
          } catch (e) { talkFails.push(`${game}・良い手：例外 ${e.message || e}`); }
        }
      }
      // 攻め合いの指摘は、打った所で文が変わる
      if (game === 'go') for (const how of ['own', 'both', 'away', 'extra']) {
        talks++;
        const t = NS_COACH.talk(game, { level: 'miss', lines: [{ kind: 'gsemeai', what: '指摘の文', d: { how, a: 3, b: 3 } }] }, { streak: 0 });
        if (bad(t)) talkFails.push(`囲碁・攻め合い（${how}）：文が作れない（${t && t.text}）`);
      }
      talks++;
      const tip = NS_COACH.talk(game, { level: 'ok', lines: [{ kind: 'good', what: '良い手', d: {} }, { kind: 'tip', what: 'ひとこと', talk: 'コツのひとこと', mood: 'happy' }] }, {});
      if (bad(tip) || tip.text !== 'コツのひとこと') talkFails.push(`${game}・ひとこと（tip）が出ない`);
    }
    section('コーチのひとことが作れる', !talkFails.length, talks, talkFails);

    // 9. 麻雀の鳴きの判断（役が残るか）と、牌譜の振り返りでのアガリの見逃し
    const nkFails = [];
    let nks = 0;
    try {
      const W = { seatWind: 'z2', roundWind: 'z1' };
      const seen2 = new Array(34).fill(0);
      seen2[M.toIndex('z5')] = 2;
      const cases = [
        ['タンヤオが残るポン', ['m2', 'm3', 'm4', 'p5', 'p6', 'p7', 's3', 's4', 's6', 's6', 's7'], [{ type: 'pon', tiles: ['p2', 'p2', 'p2'] }], {}, (k) => k.includes('tanyao')],
        ['役のないチー', ['p1', 'p2', 'p3', 's4', 's5', 's6', 's7', 's8', 'z4', 'p9', 'm5'], [{ type: 'chi', tiles: ['m1', 'm2', 'm3'] }], {}, (k) => !k.length],
        ['混一色に向かうチー', ['s1', 's2', 's6', 's7', 's8', 's9', 's9', 'z3', 'z3', 'z6', 'p4'], [{ type: 'chi', tiles: ['s3', 's4', 's5'] }], {}, (k) => k.includes('honitsu')],
        ['対々和に向かうポン', ['p2', 'p2', 's5', 's5', 'z4', 'z4', 'm1', 'm1', 'p7', 's8', 's9'], [{ type: 'pon', tiles: ['m9', 'm9', 'm9'] }], {}, (k) => k.includes('toitoi')],
        ['役牌の対子がある鳴き', ['p1', 'p2', 'p3', 's4', 's5', 's6', 's7', 's8', 'z5', 'z5', 'm5'], [{ type: 'chi', tiles: ['m1', 'm2', 'm3'] }], {}, (k) => k.includes('pair-z5')],
        ['役牌の対子でも、残りがもう見えている鳴き', ['p1', 'p2', 'p3', 's4', 's5', 's6', 's7', 's8', 'z5', 'z5', 'm5'], [{ type: 'chi', tiles: ['m1', 'm2', 'm3'] }], { seen: seen2 }, (k) => !k.length],
        ['喰いタンなしの卓のポン', ['m2', 'm3', 'm4', 'p5', 'p6', 'p7', 's3', 's4', 's6', 's6', 's7'], [{ type: 'pon', tiles: ['p2', 'p2', 'p2'] }], { kuitan: false }, (k) => !k.includes('tanyao')],
      ];
      for (const [name, hand, melds, o, ok] of cases) {
        nks++;
        const keys = NS_MJAI.yakuPaths(hand, melds, { ...W, ...o }).map((x) => x.key);
        if (!ok(keys)) nkFails.push(`${name}：役の候補の判定が違う（${keys.join('・') || 'なし'}）`);
      }
      // オーラスの着順：あがったら何着で、そこで終わるか
      const P = NS_MJAI.placeAfterWin;
      const pcases = [
        ['ラス目の1300点のロン（4着のまま終局）', [18000, 35000, 25000, 22000], { me: 0, oya: 3, han: 1, fu: 40, tsumo: false, from: 3, target: 30000, yame: true }, { before: 4, after: 4, ends: true }],
        ['満貫ツモでトップに立つが、30000点に届かない（延長戦）', [20000, 28000, 28000, 24000], { me: 0, oya: 3, han: 5, fu: 30, tsumo: true, target: 30000, yame: true }, { before: 4, after: 1, ends: false }],
        ['親のアガリでもトップでなければ連荘', [30000, 26000, 20000, 24000], { me: 3, oya: 3, han: 2, fu: 30, tsumo: false, from: 2, target: 30000, yame: true }, { before: 3, after: 2, ends: false }],
        ['親がトップになるアガリはアガリ止め', [27000, 26000, 20000, 27000], { me: 3, oya: 3, han: 5, fu: 30, tsumo: false, from: 2, target: 30000, yame: true }, { before: 2, after: 1, ends: true }],
      ];
      for (const [name, sc, o, want] of pcases) {
        nks++;
        const r = P(sc, o);
        if (r.before !== want.before || r.after !== want.after || r.ends !== want.ends) nkFails.push(`${name}：着順の計算が違う（${r.before}着→${r.after}着、終局${r.ends ? 'する' : 'しない'}）`);
      }
      // オーラスの押し引き（4人打ちの対局の形で）：トップ目は危ない牌を止める、ラス目は押してよい
      const mkAL = (scores, hand13, cut) => {
        const g = new NS_MJ4.Game({ naki: true });
        g.deal();
        g.round = 1; g.kyoku = 4; g.oya = 3; g.honba = 0; g.riichiSticks = 1; g.scores = [...scores];
        g.hands = [[...hand13], g.hands[1], g.hands[2], g.hands[3]];
        g.melds = [[], [], [], []];
        g.discards = [cut ? [{ tile: cut }] : [], [], [{ tile: 'z7' }, { tile: 's9' }, { tile: 'p1', riichi: true }], []];
        g.riichi = [false, false, true, false];
        g.log = [{ kind: 'riichi', p: 2 }];
        g.doraInds = ['p9']; g.dora = 'p9';
        return g;
      };
      const tenpai13 = ['m2', 'm3', 'm4', 'p3', 'p4', 'p5', 's6', 's7', 's8', 'p6', 'p7', 'z2', 'z2'];
      const far13 = ['m1', 'm4', 'm7', 'p2', 'p5', 'p8', 's3', 's6', 's9', 'z1', 'z3', 'z5', 'z6'];
      nks += 3;
      const gTop = mkAL([33000, 28000, 22000, 17000], tenpai13, 'm5');
      const rTop = NS_MJAI.reviewTurn(gTop, 0, M.sortTiles([...tenpai13, 'm5']), 'm5');
      if (!rTop.lines.some((l) => l.kind === 'push' && l.sub === 'allLast')) nkFails.push('オーラスのトップ目がテンパイで危ない牌を押したのを、指摘していない');
      const gLast = mkAL([17000, 33000, 28000, 22000], far13, 'm5');
      const rLast = NS_MJAI.reviewTurn(gLast, 0, M.sortTiles([...far13, 'm5']), 'm5');
      if (rLast.lines.some((l) => l.kind === 'push') || rLast.lines[0]?.sub !== 'allLast4') nkFails.push('オーラスのラス目が押したのを、「降りる場面」と指摘している');
      const gPre = mkAL([33000, 28000, 22000, 17000], tenpai13, null);
      gPre.turn = 0; gPre.drawn = 'm5'; gPre.phase = 'discard';
      const adv = NS_MJAI.foldAdvice(gPre, 0);
      if (adv?.lines?.[0]?.kind !== 'fold') nkFails.push('オーラスのトップ目に、テンパイでも降りる助言が出ていない');
      // オーラスのリーチ判断：ダマでトップに届くならリーチは要らない／リーチでしか届かないならリーチ
      const mkR = (scores, hand13) => {
        const g = new NS_MJ4.Game({ naki: true });
        g.deal();
        g.round = 1; g.kyoku = 4; g.oya = 3; g.honba = 0; g.riichiSticks = 0; g.scores = [...scores];
        g.hands = [[...hand13], g.hands[1], g.hands[2], g.hands[3]];
        g.melds = [[], [], [], []]; g.discards = [[], [], [], []]; g.riichi = [false, false, false, false];
        g.doraInds = ['z1']; g.dora = 'z1';
        return g;
      };
      const pin13 = ['m2', 'm3', 'm4', 'p3', 'p4', 'p5', 's6', 's7', 's8', 'p6', 'p7', 's5', 's5'];
      const riichiCase = (scores, declared) => {
        const g = mkR(scores, pin13);
        return NS_MJAI.allLastRiichiLine(NS_MJAI.allLastRiichi(g, 0, { scores: g.scores, oya: 3, honba: 0, pot: 0, first: 0, target: 0 }, pin13), declared, '位');
      };
      nks += 2;
      const rA = riichiCase([26500, 28000, 24000, 21500], true);
      if (!(rA && rA.level === 'miss' && rA.line.sub === 'allLast')) nkFails.push('オーラスで、ダマでもトップに届く手のリーチを「要らない」と言えていない');
      const rB = riichiCase([24900, 29000, 23000, 23100], false);
      if (!(rB && rB.level === 'miss' && /リーチをかける場面/.test(rB.line.what))) nkFails.push('オーラスで、リーチでしかトップに届かない手のダマを指摘していない');
      // 小さな牌譜：1局目＝ツモあがりの見逃しと、自分で捨てた牌（フリテン）でのロン、2局目＝ロンの見逃し、3局目＝役のないチー、
      // 4局目＝オーラスで、あがっても4着のまま終わるロンの見送り（間違いではない）
      const others = (x) => [14, 15, 16, 17, 18, 19, 27, 28, 29, 31, 32, 33, x];
      const head = (k) => [[k, 0, 0], [25000, 25000, 25000, 25000], [47], []];
      const end = ['流局', [0, 0, 0, 0]];
      const log = {
        title: ['', ''], name: ['A', 'B', 'C', 'D'], rule: { disp: '般南喰赤', aka: 1 },
        log: [
          [...head(0), [11, 12, 13, 24, 25, 26, 37, 38, 39, 41, 41, 41, 22], [22, 15], [60, 60], others(34), [44], [60], others(35), [43], [60], others(36), [22], [60], end],
          [...head(1), [11, 12, 13, 24, 25, 26, 37, 38, 39, 45, 45, 45, 22], [19], [60], others(34), [22], [60], others(35), [44], [60], others(36), [43], [60], end],
          [...head(2), [12, 13, 21, 22, 23, 34, 35, 36, 37, 38, 44, 29, 15], ['c111213'], [44], others(34), [43], [60], others(35), [44], [60], others(36), [11], [60], end],
          [[7, 0, 0], [18000, 35000, 25000, 22000], [41], [], [11, 12, 13, 24, 25, 26, 37, 38, 39, 45, 45, 45, 22], [19], [60], others(35), [], [], others(36), [], [], others(34), [22], [60], end],
        ],
      };
      const g = NS_PLAY.mjLog.readMahjongLog(JSON.stringify(log));
      nks++;
      if (g.error) nkFails.push(`牌譜が読めない：${g.error}`);
      else {
        const rv = await NS_PLAY.mjLog.reviewMahjongGame(g, 0);
        nks += 4;
        const bad = rv.wins.filter((w) => w.review.level !== 'ok');
        if (bad.length !== 2) nkFails.push(`アガリの見逃しの数が違う（${bad.length}回。正しくはツモ1回・ロン1回で、フリテンのロンは数えない）`);
        else if (bad[0].how !== 'tsumo' || bad[1].how !== 'ron') nkFails.push('アガリの見逃しの種類（ツモ・ロン）が違う');
        const ok = rv.wins.filter((w) => w.review.level === 'ok');
        if (ok.length !== 1 || ok[0].place?.after !== 4 || !ok[0].place?.ends) nkFails.push('オーラスで着順の変わらないアガリの見送りを、間違いでないと判定できていない');
        if (rv.calls.length !== 1 || rv.calls[0].review.level === 'ok') nkFails.push('役のないチーを指摘していない');
        if (!rv.rounds[0].items.some((d) => d.type === 'win')) nkFails.push('アガリの見逃しが、局ごとの一覧に出ていない');
        nks++;
        const al = rv.allLast;
        if (al.length !== 1 || al[0].rank !== 4 || !al[0].entries.some((e) => e.cat === 'アガリの見送り' && e.lv === 'good')) nkFails.push('まとめの「オーラスの判断」に、着順の変わらないアガリの見送りが出ていない');
      }
      // オーラスで、ラス目が1300点をあがって4着のまま終わる（アガリラス）
      const log2 = { title: ['', ''], name: ['A', 'B', 'C', 'D'], rule: { disp: '般南喰赤', aka: 1 }, log: [
        [[7, 0, 0], [18000, 35000, 25000, 22000], [41], [], [11, 12, 13, 24, 25, 26, 37, 38, 39, 45, 45, 45, 22], [], [], others(35), [], [], others(36), [], [], others(34), [22], [60],
          ['和了', [1300, 0, 0, -1300], [0, 3, 0, '40符1飜1300点', '役牌 白(1飜)']]],
      ] };
      const g2 = NS_PLAY.mjLog.readMahjongLog(JSON.stringify(log2));
      nks++;
      if (g2.error) nkFails.push(`牌譜が読めない：${g2.error}`);
      else {
        const rv2 = await NS_PLAY.mjLog.reviewMahjongGame(g2, 0);
        if (rv2.wins.length || !rv2.rounds[0].items.some((d) => d.type === 'agari')) nkFails.push('アガリラス（4着のまま終わるアガリ）を指摘していない');
        nks++;
        if (!rv2.allLast[0]?.entries.some((e) => e.cat === 'アガリラス') || rv2.final?.rank !== 4 || rv2.final?.scores[0] !== 19300) nkFails.push('まとめの「オーラスの判断」に、アガリラスと最終の着順（4着・19,300点）が出ていない');
      }
      // オーラスで、2着から放銃して3着で終わる（まとめに「放銃」と、局の終わりの着順が出る）
      const log3 = { title: ['', ''], name: ['A', 'B', 'C', 'D'], rule: { disp: '般南喰赤', aka: 1 }, log: [
        [[7, 0, 0], [26000, 30000, 24000, 20000], [41], [], others(37), [22], [60], others(35), [], [], others(36), [], [], others(34), [44], [60],
          ['和了', [-3900, 3900, 0, 0], [1, 0, 1, '30符3飜3900点', '役牌 中(1飜)']]],
      ] };
      const g3 = NS_PLAY.mjLog.readMahjongLog(JSON.stringify(log3));
      nks++;
      if (g3.error) nkFails.push(`牌譜が読めない：${g3.error}`);
      else {
        const rv3 = await NS_PLAY.mjLog.reviewMahjongGame(g3, 0);
        const a3 = rv3.allLast[0];
        if (!a3 || !a3.entries.some((e) => e.cat === '放銃') || a3.endRank !== 3 || rv3.final?.rank !== 3) nkFails.push('まとめの「オーラスの判断」に、着順が落ちた放銃（2着→3着）が出ていない');
      }
      // 4人打ち：この局で半荘が終わるか（「半荘の結果を見る」を出す判定）が、実際の進み方と合う
      const endCases = [
        ['南4局で子があがる', { round: 1, kyoku: 4, result: { kind: 'win', winner: 0 } }, true],
        ['南4局で親があがる（連荘）', { round: 1, kyoku: 4, result: { kind: 'win', winner: 3 } }, false],
        ['南4局の流局で親がテンパイ', { round: 1, kyoku: 4, result: { kind: 'draw', tenpai: [false, false, false, true] } }, false],
        ['南4局の流局で親がノーテン', { round: 1, kyoku: 4, result: { kind: 'draw', tenpai: [true, false, false, false] } }, true],
        ['南4局の途中流局', { round: 1, kyoku: 4, result: { kind: 'draw', abort: 'kyuushu', tenpai: [false, false, false, false] } }, false],
        ['南3局で子があがる', { round: 1, kyoku: 3, oya: 2, result: { kind: 'win', winner: 0 } }, false],
        ['東2局で点棒がマイナスになる', { round: 0, kyoku: 2, oya: 1, scores: [-1000, 40000, 30000, 31000], result: { kind: 'win', winner: 1 } }, true],
      ];
      for (const [name, st, want] of endCases) {
        nks++;
        const g = new NS_MJ4.Game({ naki: true });
        g.deal();
        Object.assign(g, { oya: 3, honba: 0, riichiSticks: 0, scores: [25000, 25000, 25000, 25000] }, st);
        const said = g.endsAfterThis();
        g.nextKyoku();
        if (said !== want || !!g.over !== want) nkFails.push(`${name}：半荘が終わるかの判定が違う（判定は${said ? '終わる' : '続く'}・実際は${g.over ? '終わった' : '続いた'}）`);
      }
    } catch (e) { nkFails.push(`例外：${e.message || e}`); }
    section('麻雀の鳴き・アガリの見逃し・オーラスの判定が正しい', !nkFails.length, nks, nkFails);

    // 10. 今日の1問と上達メニュー：習ったところに合ったものだけが出るか
    const mnFails = [];
    let mns = 0;
    const real = store.state;
    try {
      const finish = (ls, more = {}) => {
        store.state = { ...NS_STORE.emptyState(), ...more, lessons: Object.fromEntries(ls.map((l, i) => [l.id, { done: true, correct: 1, total: 1, at: i + 1 }])) };
      };
      const said = (g, items) => `${g.name}：${items.map((it) => it.name).join('／')}`;
      for (const g of Object.values(GAMES)) {
        const ls = flat(g), indexOf = (it) => ls.findIndex((l) => it.href === `#/${g.id}/${l.id}`);
        // 最初から順番に進めた人：まだのレッスンは、つぎの3つまで。今日の1問は、1つ終えてから
        for (const n of new Set([0, 1, 2, 3, 5, 8, 12, 13, 16, 20, 25, 30, 40, ls.length - 1, ls.length])) {
          mns++;
          finish(ls.slice(0, n));
          const { items } = menuItems(g);
          if (items.length !== 3 || new Set(items.map((it) => it.href)).size !== 3) mnFails.push(`${n}レッスン終えたときのメニューが3つそろわない（${said(g, items)}）`);
          if (items.some((it) => indexOf(it) > n + 2)) mnFails.push(`${n}レッスン終えただけで、先のレッスンをすすめている（${said(g, items)}）`);
          if (n < ls.length && !items.some((it) => indexOf(it) === n)) mnFails.push(`${n}レッスン終えたとき、つぎのレッスンが入っていない（${said(g, items)}）`);
          if (items.some((it) => it.href.endsWith('/_daily')) !== n > 0 || !!syntheticLesson(g, '_daily') !== n > 0) mnFails.push(`${g.name}：${n}レッスン終えたときの、今日の1問の有無がおかしい`);
        }
        // 今日の1問：終わったレッスンの問題だけが、候補を一回りするまで重ならずに出る。同じ日は、レッスンが進んでも変わらない
        finish(ls.slice(0, 4));
        settings.values[`daily.${g.id}`] = undefined;
        const size = dailyPool(g).length, picks = [];
        for (let d = 0; d < size * 2; d++) {
          mns++;
          const p = dailyPick(g, `day-${d}`);
          if (!ls.slice(0, 4).includes(p.lesson)) mnFails.push(`${g.name}：習っていない「${p.lesson.title}」から今日の1問が出た`);
          if (dailyPick(g, `day-${d}`).step !== p.step) mnFails.push(`${g.name}：同じ日に、今日の1問が変わった`);
          picks.push(p.step);
        }
        if (new Set(picks.slice(0, size)).size !== size) mnFails.push(`${g.name}：候補を一回りする前に、同じ問題が出た`);
        finish(ls.slice(0, 15));
        if (dailyPick(g, `day-${size * 2 - 1}`).step !== picks[picks.length - 1]) mnFails.push(`${g.name}：レッスンを進めたら、その日の1問が変わった`);
        // 間違えた今日の1問は、もとのレッスンの「復習」に入る。中身の変わった古い問題の記録は、数えない
        mns++;
        const daily = syntheticLesson(g, '_daily'), box = el('div');
        new LessonRunner(daily, box);
        [...box.querySelectorAll('button')].find((b) => b.textContent === 'わからないので次へ').click();
        const rv = store.state.reviews[`${daily.steps[0].fromId}#${daily.steps[0].fromKey}`];
        if (!rv || rv.cleared) mnFails.push(`${g.name}：間違えた今日の1問が「復習」に入らない`);
        else {
          rv.due = 0;
          store.state.reviews[`${ls[0].id}#sold`] = { box: 0, miss: 1, due: 0, at: 1 };
          if (dueReviews(g).length !== 1) mnFails.push(`${g.name}：期限の来た復習の数が違う（${dueReviews(g).length}問。正しくは1問）`);
        }
        // 先の章から始めた人には、強くなるコース・道場のレッスンをすすめる
        mns++;
        const strong = g.chapters.filter((c) => /強くなる|道場/.test(c.title)).flatMap((c) => c.lessons);
        finish(strong.slice(0, 3));
        if (!strong.some((l) => menuItems(g).items[1].href.endsWith(`/${l.id}`))) mnFails.push(`先の章から始めた人に、最初のレッスンをすすめている（${said(g, menuItems(g).items)}）`);
      }
      // 苦手の練習：いちばん多い種類のレッスンがまだ先の章なら、つぎに多いものをすすめる
      const games = [1, 2].map((at) => ({ at, kinds: { posi: 4, hang: 2 } })), ch = flat(GAMES.chess);
      for (const [n, want] of [[14, 'hang'], [ch.findIndex((l) => l.id === 'chess.calc'), 'posi']]) {
        mns++;
        finish(ch.slice(0, n), { games: { chess: games } });
        const got = weakPoint(GAMES.chess, 3);
        if (got?.kind !== want) mnFails.push(`チェスで${n}レッスン終えたときの苦手が「${KIND_JA[got?.kind] || 'なし'}」になった（正しくは「${KIND_JA[want]}」）`);
      }
      // つぎのレッスンが苦手の練習でもあるとき、同じレッスンを2つ並べない
      mns++;
      finish(flat(GAMES.shogi).slice(0, 9), { games: { shogi: [1, 2].map((at) => ({ at, kinds: { nopromo: 2 } })) } });
      const both = menuItems(GAMES.shogi).items;
      if (new Set(both.map((it) => it.href)).size !== 3 || !both[1].href.endsWith('/shogi.promote')) mnFails.push(`同じレッスンが2つ並んだ（${said(GAMES.shogi, both)}）`);
      // 復習テストで間違えた、先の章の問題は、そこまで進むまで「自分の悪手から」に出さない（対局の悪手は、いつでも出す）
      const far = flat(GAMES.chess).find((l) => l.id === 'chess.dojo-m2');
      const mistakes = Object.fromEntries([['drill', far.title], ['hang', '']].map(([kind, from], i) => [`t${i}`, { game: 'chess', kind, from, step: { type: 'quiz' }, box: 0, miss: 0, due: 0, at: 1 }]));
      for (const [n, want] of [[3, 1], [ch.indexOf(far), 2], [ch.length, 2]]) {
        mns++;
        finish(ch.slice(0, n), { mistakes });
        if (myMistakes(GAMES.chess).length !== want) mnFails.push(`チェスで${n}レッスン終えたときの「自分の悪手から」が${myMistakes(GAMES.chess).length}問になった（正しくは${want}問）`);
      }
      // レッスンの一覧：いま習っている章だけが開く。目安までの残りの数が合う
      for (const g of Object.values(GAMES)) {
        const ls = flat(g), open = () => [...chaptersNow(g)].map((c) => g.chapters.indexOf(c)).sort((a, b) => a - b).join(), at = (l) => g.chapters.findIndex((c) => c.lessons.includes(l));
        for (let k = 0, n = 0; k <= g.chapters.length; n += g.chapters[k++]?.lessons.length || 0) {
          for (const m of k < g.chapters.length ? [n, n + 1] : [ls.length]) {
            mns++;
            finish(ls.slice(0, m));
            const want = ls[m] ? String(at(ls[m])) : '', left = goalsOf(g).map((x) => x.left).join(), should = g.chapters.flatMap((c, i) => (c.goal ? [Math.max(0, g.chapters.slice(0, i + 1).reduce((t, x) => t + x.lessons.length, 0) - m)] : [])).join();
            if (open() !== want) mnFails.push(`${g.name}で${m}レッスン終えたとき、開く章が${open()}（正しくは${want}）`);
            if (left !== should) mnFails.push(`${g.name}で${m}レッスン終えたとき、目安までの残りが${left}（正しくは${should}）`);
          }
        }
        // 途中の章から始めた人には、その章を開く。終わったら、そのつぎの章
        const mid = g.chapters[Math.floor(g.chapters.length / 2)], i = g.chapters.indexOf(mid);
        for (const [some, want] of [[mid.lessons.slice(0, -1), i], [mid.lessons, i + 1]]) {
          if (some.length < 3) continue;
          mns++;
          finish(some);
          if (open() !== String(want)) mnFails.push(`${g.name}の${i + 1}章から始めた人に、${open()}番の章が開いた（正しくは${want}）`);
        }
        if (goalsOf(g).length !== 3) mnFails.push(`${g.name}の目安が${goalsOf(g).length}つ`);
      }
      // 1問だけ出すときの問題文に、番号や「もう1問」のような、レッスンの中だけの言い方が残らない
      for (const g of Object.values(GAMES)) for (const { lesson, step, i } of problemPool(g)) {
        mns++;
        const p = standalone(step, lesson.title).prompt;
        if (typeof p === 'string' && (/\d+\/\d+）|^もう1問|(^|。)今度は|手前からです|前の局面から|？。|^[。、]|^上の図/.test(p) || (step.prompt && !p.trim()))) mnFails.push(`${lesson.id} #${i}：1問だけ出すと意味の通らない問題文（${p}）`);
      }
    } catch (e) { mnFails.push(`例外：${e.message || e}`); }
    store.state = real;
    section('今日の1問・上達メニュー・レッスン一覧が、習ったところに合っている', !mnFails.length, mns, mnFails);

    prog.innerHTML = allFail
      ? `<strong>${allFail}件の要確認がありました。</strong>下の一覧を見てください。`
      : '<strong>すべて合格しました。</strong>問題の表示・詰みの検算・麻雀の計算と講評・囲碁の判定・保存まわり・今日の1問とメニューに異常はありません。';
    const back = el('button', 'btn btn--ghost btn--sm', 'アプリに戻る');
    // ?selftest を外して開き直す。href を変えた直後に reload すると移動が取り消され、診断がもう一度走っていた
    back.addEventListener('click', () => { location.replace(location.pathname + '#/'); });
    root.appendChild(back);
  }

  function render() {
    const [gameId = '', lessonId = '', mode = ''] = location.hash.replace(/^#\/?/, '').split('/');
    const main = $('#main');
    main.innerHTML = '';

    let view;
    if (gameId && GAMES[gameId] && lessonId) view = viewLesson(gameId, lessonId, mode);
    else if (gameId && GAMES[gameId]) view = viewGame(gameId);
    else view = viewHub();

    main.appendChild(view);
    window.scrollTo(0, 0);

    const btn = $('#syncBtn');
    const s = store.syncStatus();
    btn.dataset.state = s === 'on' ? 'on' : 'off';
    btn.textContent = s === 'on' ? '同期中' : s === 'ready' ? 'ログイン' : '保存';
  }

  window.addEventListener('hashchange', render);
  $('#syncBtn').addEventListener('click', openSync);

  $('#settingsBtn').addEventListener('click', openSettings);

  store.subscribe(() => {
    const btn = $('#syncBtn');
    const s = store.syncStatus();
    btn.dataset.state = s === 'on' ? 'on' : 'off';
    btn.textContent = s === 'on' ? '同期中' : s === 'ready' ? 'ログイン' : '保存';
  });

  store.onSaveError = () => toast('この端末に進捗を保存できませんでした（空き容量やブラウザの設定のため）。右上の「保存」から引き継ぎコードを控えておいてください。', 9000);
  await store.init();
  migrateReviewKeys();
  if (new URLSearchParams(location.search).has('selftest')) {
    const main = $('#main');
    main.innerHTML = '';
    const box = el('div');
    main.appendChild(box);
    runSelfTest(box);
  } else render();

  // 静的ファイルをオフラインでも読めるようにする。初回表示は妨げない。
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const registerOffline = () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* 未対応環境はオンラインで使う */ });
    };
    if (document.readyState === 'complete') registerOffline();
    else window.addEventListener('load', registerOffline, { once: true });
  }

  return {};
})();

