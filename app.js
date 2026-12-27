// 화면 동작: 카테고리(볼카르 홈 분류줄과 같은 전환), 검색, 밝기, 리스트창, 소제목 이동, 사진 크게 보기, 코드 복사
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, small = () => innerWidth <= 900;
  const norm = s => s.normalize('NFC').toLowerCase().trim();
  const hits = q => new Set((window.POSTS || []).filter(p => norm(p.x).includes(q)).map(p => p.id));
  const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const icon = n => `<svg class="i" aria-hidden="true"><use href="#${n}-i"/></svg>`;
  const mem = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (_) {} return null; };
  let tid;
  const toast = t => { const b = $('#toast'); b.textContent = t; b.classList.add('on'); clearTimeout(tid); tid = setTimeout(() => b.classList.remove('on'), 1800); };
  const copy = async (t, msg) => { try { await navigator.clipboard.writeText(t); toast(msg); } catch (_) {
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; body.append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); toast(ok ? msg : '복사하지 못했습니다'); } };
  const press = (bs, v) => bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === v));

  $$('.th').forEach(b => b.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  });

  // 홈: 카테고리와 검색을 함께 적용한다. 고른 카테고리는 주소에 남겨 뒤로 가기와 글 화면에서 돌아올 때 이어진다
  const q = $('#q');
  if (q) {
    const row = $('#tabs'), tabs = $$('#tabs button'), pill = $('#tabs .tp-p'), home = $('#home'), PAGE = 12; let tab = '', max = PAGE, swapT;
    // 고른 칸의 색 알약: 그 단추의 자리와 너비로 미끄러진다. 단추가 줄 밖이면 보이게 밀어 준다
    const slide = how => {
      const on = tabs.find(b => b.dataset.c === tab); if (!on || !on.offsetWidth) return;
      pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft}px)`;
      const l = on.offsetLeft - 8, r = on.offsetLeft + on.offsetWidth + 8 - row.clientWidth;
      if (l < row.scrollLeft) row.scrollTo({ left: l, behavior: how }); else if (r > row.scrollLeft) row.scrollTo({ left: r, behavior: how });
    };
    // 카드가 차례로 통통 올라온다
    const still = () => { clearTimeout(swapT); home.classList.remove('swap'); };
    const swap = () => {
      still(); let n = 0;
      $$('.feat,.card,.sh,.books,#none').forEach(e => { if (!e.hidden) e.style.setProperty('--d', Math.min(n++, 5) * .04 + 's'); });
      void home.offsetWidth; home.classList.add('swap'); swapT = setTimeout(still, 900);
    };
    const draw = () => {
      const w = norm(q.value), ok = hits(w), all = !tab && !w; let n = 0;
      press(tabs, tab);
      $$('[data-all]').forEach(e => e.hidden = !all);
      $$('.card').forEach(c => {
        const show = all ? !c.hasAttribute('data-first') : (!tab || c.dataset.c === tab) && (!w || ok.has(c.dataset.id));
        n += show; c.hidden = !show || n > max;
      });
      if ($('#more')) $('#more').hidden = n <= max;
      $('#none').hidden = all || n > 0;
      $('#none').textContent = w ? `"${q.value.trim()}"에 맞는 글이 없습니다.` : '이 카테고리에는 아직 글이 없습니다.';
    };
    const from = () => { const was = tab; let c = ''; try { c = decodeURIComponent((location.hash.match(/^#c=(.*)$/) || [])[1] || ''); } catch (_) {} tab = tabs.some(b => b.dataset.c === c) ? c : ''; max = PAGE; still(); draw(); if (tab !== was) swap(); slide(tab !== was ? smooth() : 'auto'); };
    $('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; history.replaceState(null, '', b.dataset.c ? '#c=' + encodeURIComponent(b.dataset.c) : location.pathname + location.search); from(); };
    if ($('#more')) $('#more').onclick = () => { max += PAGE; still(); draw(); };
    addEventListener('hashchange', from); addEventListener('pageshow', from);
    q.oninput = () => { max = PAGE; still(); draw(); }; from(); still();
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => slide('auto')); tabs.forEach(b => ro.observe(b, { box: 'border-box' })); }   // 글꼴이 늦게 오거나 화면 폭이 바뀔 때
    row.classList.add('has'); requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add('ready')));
  }

  // 글 화면: 리스트창
  const q2 = $('#q2');
  if (q2) {
    // 리스트창에는 지금 글의 카테고리만 있다. 검색도 그 안에서 한다
    const mn = $('.mn');
    const show = () => {
      const w = norm(q2.value), ok = hits(w); let n = 0;
      $$('#toc .row').forEach(r => { const s = !w || ok.has(r.dataset.id); r.hidden = !s; n += s;
        const sub = r.nextElementSibling; if (sub && sub.className === 'sub') sub.hidden = !s || r.querySelector('.d').getAttribute('aria-expanded') !== 'true'; });
      $('#none').hidden = n > 0;
    };
    q2.oninput = show;
    // 접고 펴기: 글마다 소제목
    $('#toc').addEventListener('click', e => {
      const d = e.target.closest('button.d');
      if (d) { const on = d.getAttribute('aria-expanded') !== 'true'; d.setAttribute('aria-expanded', on); d.closest('.row').nextElementSibling.hidden = !on; }
    });
    show();

    const shown = () => small() ? body.classList.contains('open') : !body.classList.contains('shut');
    const set = on => { if (small()) body.classList.toggle('open', on); else { body.classList.toggle('shut', !on); mem('lw', on ? '' : 'shut'); } mn.setAttribute('aria-expanded', shown()); };
    if (mem('lw') === 'shut') body.classList.add('shut');
    mn.onclick = () => set(!shown());
    $('.cl').onclick = () => { set(false); mn.focus({ preventScroll: true }); };
    $('#dim').onclick = () => set(false);
    // 밀어서 열고 닫기 (볼카르와 같은 방식): 글을 오른쪽으로 밀면 리스트창이 손가락을 따라 나오고, 열린 창을 왼쪽으로 밀면 닫힌다
    const lw = $('#lw'), dim = $('#dim'); let st = null;
    const wide = t => { for (let n = t; n && n !== body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true; return false; };
    addEventListener('touchstart', e => {
      st = null; const t = e.touches[0];
      if (e.touches.length !== 1 || document.querySelector('dialog[open]') || (window.visualViewport && visualViewport.scale > 1.01)) return;
      if (t.clientX < 22 || t.clientX > innerWidth - 22) return;      // 가장자리는 브라우저의 뒤로 가기 몫
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || wide(e.target) || String(getSelection())) return;
      const toc = $('#toc');
      st = { x: t.clientX, y: t.clientY, opened: shown(), side: !small(), drag: false, pos: 0, v: 0, lx: t.clientX, lt: Date.now(),
        still: small() && shown() && !(toc.contains(e.target) && toc.scrollHeight > toc.clientHeight + 1) };   // 열린 창 밖을 위아래로 밀어도 뒤의 글은 그대로
    }, { passive: true });
    addEventListener('touchmove', e => {
      if (!st) return;
      if (e.touches.length > 1 && !st.drag) { st = null; return; }
      const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y, hold = () => { if (e.cancelable) e.preventDefault(); };
      if (st.lock) { hold(); return; }
      if (!st.drag) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { if (st.still) { st.lock = true; hold(); } else st = null; return; }
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.4) { if (st.still) hold(); return; }
        if (st.opened ? dx > 0 : dx < 0) { st = null; return; }
        st.drag = true; st.x0 = st.lx = t.clientX; st.lt = Date.now(); if (!st.side) body.classList.add('drag');
      }
      hold();
      if (st.side) { st.lx = t.clientX; return; }
      const w = lw.offsetWidth, d = t.clientX - st.x0, now = Date.now();
      st.pos = st.opened ? Math.max(-w, Math.min(0, d)) : Math.min(0, -w + Math.max(0, d));
      lw.style.transform = `translateX(${st.pos}px)`; dim.style.opacity = 1 + st.pos / w;
      st.v = (t.clientX - st.lx) / Math.max(1, now - st.lt); st.lx = t.clientX; st.lt = now;
    }, { passive: false });
    const drop = e => {
      const s = st; st = null; if (!s || !s.drag) return;
      if (s.side) { const dx = s.lx - s.x; if (Math.abs(dx) > 60) set(dx > 0); return; }      // 넓은 화면: 다 밀면 열리고 닫힘
      if (Date.now() - s.lt > 120) s.v = 0;
      const on = e.type === 'touchcancel' ? s.opened : s.v > .35 ? true : s.v < -.35 ? false : s.pos > -lw.offsetWidth / 2;
      body.classList.remove('drag'); void lw.offsetWidth; set(on); lw.style.transform = dim.style.opacity = '';   // 손가락을 뗀 자리에서 부드럽게 이어짐
    };
    addEventListener('touchend', drop, { passive: true }); addEventListener('touchcancel', drop, { passive: true });
    // 본문을 누르면 리스트창이 들어간다 (누를 수 있는 것을 누르거나 글자를 고를 때는 그대로)
    $('#post').addEventListener('click', e => { if (shown() && !e.target.closest('a,button,input,.pic,pre,.tb,.mm') && !String(getSelection())) set(false); });
    addEventListener('resize', () => mn.setAttribute('aria-expanded', shown())); mn.setAttribute('aria-expanded', shown());
    addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { set(false); mn.focus({ preventScroll: true }); } });
    const on = $('.row.on'); if (on) $('#toc').scrollTop = Math.max(0, on.offsetTop - $('#toc').offsetTop - 80);

    // 소제목: 부드럽게 옮겨 가서 반짝이고, 읽는 곳을 리스트에 표시한다
    const heads = $$('.c h2[id]'), subs = $$('.sub a').filter(a => a.getAttribute('href')[0] === '#'); let hold = 0;
    const mark = id => subs.forEach(a => { const y = a.hash === '#' + id; a.classList.toggle('now', y); y ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
    const go = (id, how) => {
      const h = document.getElementById(id); if (!h) return;
      hold = Date.now() + 900; mark(id); h.scrollIntoView({ behavior: how, block: 'start' });
      h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash'); setTimeout(() => h.classList.remove('flash'), 2100);
    };
    subs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (small()) set(false); history.replaceState(null, '', a.hash); go(a.hash.slice(1), smooth()); }));
    const spy = () => { if (Date.now() < hold) return; let id = ''; heads.forEach(h => { if (h.getBoundingClientRect().top < 140) id = h.id; }); if (heads.length && innerHeight + scrollY >= root.scrollHeight - 4 && scrollY > 0) id = heads[heads.length - 1].getBoundingClientRect().top < innerHeight ? heads[heads.length - 1].id : id; mark(id); };
    addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
    if (/^#s\d+$/.test(location.hash)) addEventListener('load', () => go(location.hash.slice(1), 'auto')); else spy();

    const tp = $('.tp'), atTop = () => scrollY < 10;
    tp.onclick = () => { if (atTop()) location.href = $('.bar .hm').href; else scrollTo({ top: 0, behavior: smooth() }); };   // 이미 맨 위면 홈으로
    // 위쪽 버튼: 좁은 화면에서 글을 내리면 위로 올라가 숨고, 올리면 다시 내려온다
    const bar = $('.bar'); let was = Math.max(0, scrollY);
    const roll = () => {
      const y = Math.min(Math.max(0, scrollY), Math.max(0, root.scrollHeight - innerHeight)), by = y - was;   // 끝에서 튕기는 것은 세지 않음
      tp.setAttribute('aria-label', atTop() ? '홈으로' : '맨 위로');
      if (!small() || y < 60 || body.classList.contains('open')) bar.classList.remove('away');
      else if (Math.abs(by) < 8) return;
      else bar.classList.toggle('away', by > 0);
      was = y;
    };
    addEventListener('scroll', () => requestAnimationFrame(roll), { passive: true }); addEventListener('resize', roll); roll();
    bar.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) bar.classList.remove('away'); });
    $('.sr').onclick = () => {
      const url = location.href.split('#')[0];
      if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title: document.title, url }).catch(() => {}); else copy(url, '글 주소를 복사했습니다');
    };
  }

  // 끊김 없이 넘어가기: 다음에 열 만한 화면을 미리 받아 둔다 (화면이 겹치며 바뀌는 것은 style.css). 글꼴까지 미리 받으면 사파리에서 오히려 느려져서 뺌
  const got = new Set(), ready = a => {
    const u = a && a.href.split('#')[0];
    if (!u || got.has(u) || a.origin !== location.origin || !/(\/|\.html)$/.test(a.pathname) || u === location.href.split('#')[0]) return;
    got.add(u); fetch(u).catch(() => got.delete(u));
  };
  ['pointerover', 'touchstart', 'focusin'].forEach(n => addEventListener(n, e => ready(e.target.closest && e.target.closest('a[href]')), { passive: true }));
  if (!(navigator.connection && navigator.connection.saveData)) addEventListener('load', () => setTimeout(() => {
    $$('.feat,.card,.bar .hm,.nx a,.back').filter(a => !a.hidden).slice(0, 6).forEach(ready);
  }, 400));

  // 사진 크게 보기
  const pics = $$('.c .pic img');
  if (pics.length) {
    const box = document.createElement('dialog'); box.id = 'big'; box.setAttribute('aria-label', '사진 크게 보기');
    box.innerHTML = '<img alt=""><button class="b" type="button" aria-label="닫기">×</button>'; body.append(box);
    box.autofocus = true; box.onclick = () => box.close();
    // 사진을 보는 동안 뒤의 글은 움직이지 않고, 닫으면 읽던 자리 그대로
    let keep = null; const big = box.firstChild;
    box.addEventListener('touchmove', e => { if (e.touches.length === 1 && e.cancelable && !(window.visualViewport && visualViewport.scale > 1.01)) e.preventDefault(); }, { passive: false });
    box.addEventListener('wheel', e => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
    box.addEventListener('close', () => {
      const k = keep; keep = null; if (!k) return;
      if (k.touch) k.pic.blur();
      if (innerWidth === k.w && Math.abs(scrollY - k.y) > 1) scrollTo({ top: k.y, behavior: 'instant' });
    });
    pics.forEach(i => {
      const open = touch => {
        if (keep) return; keep = { y: scrollY, w: innerWidth, pic: i, touch };
        big.src = i.currentSrc || i.src; big.alt = i.alt;
        const show = () => { if (!box.open && keep) { keep.y = scrollY; box.showModal(); } };
        if (big.decode) { big.decode().then(show, show); setTimeout(show, 300); } else show();      // 사진이 그려질 준비가 된 뒤에 연다
      };
      i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', (i.alt || '사진') + ', 크게 보기'); i.onclick = () => open(true);
      i.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(false); } };
    });
  }

  // 코드 복사
  $$('.c pre:not(.mermaid-src)').forEach(p => {
    const w = document.createElement('div'), b = document.createElement('button'); w.className = 'cb'; b.type = 'button'; b.className = 'b'; b.setAttribute('aria-label', '코드 복사'); b.innerHTML = icon('copy');
    p.before(w); w.append(p, b); b.onclick = () => copy(p.innerText, '코드를 복사했습니다');
  });

  // 다이어그램: 볼카르와 같은 그림 도구. 그런 글에서만 받아 오고, 못 받으면 코드 그대로 둔다
  const dia = $$('pre.mermaid-src');
  if (dia.length) {
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js';
    s.onload = async () => {
      const src = dia.map(p => p.innerText); let n = 0;
      const paint = async () => {
        window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: root.dataset.theme === 'dark' ? 'dark' : 'neutral', fontFamily: 'inherit' });
        for (let i = 0; i < dia.length; i++) try { const r = await window.mermaid.render('dia' + n++, src[i]); const d = document.createElement('div'); d.className = 'dia'; d.innerHTML = r.svg; dia[i].replaceWith(d); dia[i] = d; } catch (_) {}
      };
      await paint(); $$('.th').forEach(b => b.addEventListener('click', paint));
    };
    document.head.append(s);
  }
})();
