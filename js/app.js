/* Sansiro BG - clickable prototype. Vanilla JS, hash routing, localStorage state. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const KEY = 'sansiro-demo-v1';
  const RETURN_DAYS = 14;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const byId = id => PRODUCTS.find(p => p.id === id);
  const daysAgo = d => { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().slice(0, 10); };
  const fmtDate = s => s.split('-').reverse().join('.');
  const PH = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F0EBE3"/><g fill="none" stroke="#8A7A62" stroke-width="3"><rect x="85" y="30" width="30" height="26" rx="2"/><rect x="92" y="56" width="16" height="14"/><rect x="55" y="70" width="90" height="105" rx="10"/></g></svg>');
  const img = (src, alt, cls = '') => `<img src="${src}" alt="${esc(alt)}" loading="lazy" class="${cls}" onerror="this.onerror=null;this.src='${PH}'">`;
  const icon = {
    heart: f => `<svg width="20" height="20" viewBox="0 0 24 24" fill="${f ? '#141414' : 'none'}" stroke="#141414" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>`,
    check: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#8A6A38" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>'
  };

  /* ---------- state ---------- */
  function fresh() {
    const ages = [6, 37, 2];
    const orders = DEMO_ORDERS.map((o, i) => ({ ...o, date: daysAgo(ages[i]), deliveredDays: o.status === 'Доставена' ? ages[i] - 2 : null, mine: true }));
    return { cart: [], wish: ['great-oud', 'burning-love'], user: null, orders, returns: [], nextOrder: 10302, nextRet: 1 };
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} badges(); };

  function badges() {
    const n = S.cart.reduce((a, l) => a + l.qty, 0);
    document.querySelectorAll('[data-cart]').forEach(b => { b.textContent = n || ''; b.style.display = n ? '' : 'none'; });
    document.querySelectorAll('[data-wish]').forEach(b => { b.textContent = S.wish.length || ''; b.style.display = S.wish.length ? '' : 'none'; });
  }
  const sizeOf = (p, ml) => p.sizes.find(s => s.ml === ml) || p.sizes[0];
  const cartTotals = () => {
    const sub = S.cart.reduce((a, l) => a + sizeOf(byId(l.id), l.ml).price * l.qty, 0);
    return { sub, count: S.cart.reduce((a, l) => a + l.qty, 0) };
  };
  const shipCost = (method, sub) => sub >= SHIPPING.freeOver ? 0 : SHIPPING[method];

  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* go to a hash; re-render even if we are already there */
  const go = h => { if (location.hash === h) route(); else location.hash = h; };

  /* ---------- actions ---------- */
  const A = {
    add(id, ml, qty = 1) {
      const p = byId(id); ml = ml || p.sizes[0].ml;
      const l = S.cart.find(x => x.id === id && x.ml === ml);
      l ? l.qty += qty : S.cart.push({ id, ml, qty });
      save(); toast(`Добавено: <b>${esc(p.name)} ${ml} ml</b> <a href="#/cart">Към кошницата</a>`);
    },
    qty(i, d) { const l = S.cart[i]; l.qty += d; if (l.qty < 1) S.cart.splice(i, 1); save(); route(); },
    remove(i) { S.cart.splice(i, 1); save(); route(); },
    wish(id) {
      const i = S.wish.indexOf(id); i > -1 ? S.wish.splice(i, 1) : S.wish.push(id);
      save(); route(true); if (i < 0) toast('Добавено в любими. <a href="#/wishlist">Виж любими</a>');
    },
    menu(o) { $('#mmenu').classList.toggle('open', o); document.body.classList.toggle('menu-open', o); },
    search() { const r = $('#searchrow'); r.classList.toggle('open'); if (r.classList.contains('open')) $('#q').focus(); },
    reset() { localStorage.removeItem(KEY); S = fresh(); save(); location.hash = '#/'; route(); toast('Демото е нулирано.'); },
    login(e) {
      e.preventDefault(); const f = e.target; const val = n => { const el = f.querySelector('[name=' + n + ']'); return el ? el.value.trim() : ''; };
      S.user = { name: val('name') || 'Мария Иванова', email: val('email') || 'maria@example.com', phone: '0888 123 456', city: 'Пловдив', office: ECONT_OFFICES['Пловдив'][0] };
      save(); go(A.next || '#/account'); A.next = null;
    },
    logout() { S.user = null; save(); go('#/'); }
  };
  window.App = A;

  /* ---------- components ---------- */
  function card(p) {
    const s = p.sizes[0]; const on = S.wish.includes(p.id);
    return `<div class="card">
      <a class="ph" href="#/p/${p.id}">${img(p.images[0], p.name)}</a>
      <div class="tags">${p.oldPrice ? '<span class="tag sale">ПРОМО</span>' : ''}${p.isNew ? '<span class="tag new">НОВО</span>' : ''}${p.bestseller ? '<span class="tag">ХИТ</span>' : ''}</div>
      <button class="icon-btn fav" aria-label="${on ? 'Премахни от любими' : 'Добави в любими'}" onclick="App.wish('${p.id}')">${icon.heart(on)}</button>
      <div class="body">
        <div class="meta">${GENDERS[p.gender]} · ${COLLECTIONS[p.collection].name} · ${p.family}</div>
        <a class="nm" href="#/p/${p.id}">${esc(p.name)}</a>
        <div class="meta">EDP ${p.sizes.map(x => x.ml + ' ml').join(' / ')}</div>
        <div class="row">
          <span class="price">${p.sizes.length > 1 ? 'от ' : ''}${eur(s.price)}${p.oldPrice ? `<span class="old">${eur(p.oldPrice)}</span>` : ''}</span>
          <button class="btn sm" onclick="App.add('${p.id}')">Купи</button>
        </div>
      </div>
    </div>`;
  }
  const grid = list => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="empty"><h2>Няма намерени продукти</h2><p class="muted">Опитай с други филтри.</p><a class="btn" href="#/shop">Всички парфюми</a></div>';

  /* ---------- pages ---------- */
  function home() {
    const best = PRODUCTS.filter(p => p.bestseller).slice(0, 8);
    const news = PRODUCTS.filter(p => p.isNew).slice(0, 4);
    const fams = [...new Set(PRODUCTS.map(p => p.family))];
    return `
    <section class="dark hero"><div class="wrap">
      <div>
        <div class="eyebrow">Официален представител за България</div>
        <h1>Ароматът, който остава след теб</h1>
        <p>Парфюми от Sansiro - турска парфюмна къща с история от 1998 г. Classic, Premium и Niche Atelier, с доставка с Еконт и плащане при получаване.</p>
        <div class="btn-row"><a class="btn gold" href="#/shop">Разгледай парфюмите</a><a class="btn ghost" href="#/shop?c=niche">Niche Atelier</a></div>
      </div>
      <div class="hero-imgs">${img(byId('great-oud').images[0], 'Niche Atelier Great Oud')}${img(byId('burning-love').images[0], 'Burning Love')}${img(byId('noble-legacy').images[0], 'Noble Legacy')}</div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="sec-head"><h2>Пазарувай по категория</h2></div>
      <div class="cats">
        <a class="cat" href="#/shop?g=women">${img(byId('k-1').images[0], '')}<b>Дамски</b><span>Цветни, ориенталски, гурме</span></a>
        <a class="cat" href="#/shop?g=men">${img(byId('e-1').images[0], '')}<b>Мъжки</b><span>Дървесни, свежи, ароматни</span></a>
        <a class="cat" href="#/shop?g=unisex">${img(byId('ventoris').images[0], '')}<b>Унисекс</b><span>Niche Atelier</span></a>
        <a class="cat" href="#/shop?sale=1">${img(byId('k-16').images[0], '')}<b>Промоции</b><span>Намалени аромати</span></a>
      </div>
    </div></section>

    <section class="section dark"><div class="wrap">
      <div class="eyebrow">Колекции</div>
      <div class="sec-head" style="margin-top:10px"><h2>Три линии, три характера</h2></div>
      <div class="cols">${['classic', 'premium', 'niche'].map(c => {
        const p = PRODUCTS.find(x => x.collection === c && x.notes);
        return `<a class="col-card" href="#/shop?c=${c}">${img(p.images[0], COLLECTIONS[c].name)}<div class="in"><h3>${COLLECTIONS[c].name}</h3><p>${COLLECTIONS[c].text}</p><span class="go">Виж колекцията →</span></div></a>`;
      }).join('')}</div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="sec-head"><h2>Най-продавани</h2><a class="link" href="#/shop?sort=best">Всички</a></div>
      ${grid(best)}
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="finder">
        <div><h2 style="font-size:40px;margin-bottom:8px">Намери своя аромат</h2><p class="muted" style="margin:0">Избери ароматно семейство и ще ти покажем подходящите парфюми.</p></div>
        <div class="chips">${fams.map(f => `<a class="chip" href="#/shop?f=${encodeURIComponent(f)}">${f}</a>`).join('')}</div>
      </div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><h2>Нови аромати</h2><a class="link" href="#/shop?sort=new">Всички нови</a></div>
      ${grid(news)}
    </div></section>

    <section class="section dark"><div class="wrap stats">
      <div><b>1998</b><span>година на създаване</span></div>
      <div><b>71+</b><span>държави</span></div>
      <div><b>4 500+</b><span>точки на продажба</span></div>
      <div><b>100+</b><span>магазина</span></div>
    </div></section>

    <section class="section"><div class="wrap trust">
      <div>${icon.check}<div><b>Оригинални продукти</b><span class="muted small">Директен внос от производителя</span></div></div>
      <div>${icon.check}<div><b>Доставка с Еконт</b><span class="muted small">До офис или до адрес за 1-2 дни</span></div></div>
      <div>${icon.check}<div><b>Наложен платеж</b><span class="muted small">Плащаш при получаване</span></div></div>
      <div>${icon.check}<div><b>Отказ до 14 дни</b><span class="muted small">За цялата поръчка или част от нея</span></div></div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="finder finder-store">
        <div><div class="eyebrow">Ела на място</div><h2 style="font-size:40px;margin:8px 0 10px">Магазин SANSIRO PERFUME в Пловдив</h2>
          <p style="margin:0 0 6px"><b>${STORE.address}</b><br><span class="muted">${STORE.note}</span></p>
          <p class="muted" style="margin:0 0 18px">${STORE.hours}<br>Тел.: <a class="link" href="tel:+359878434388">${STORE.phone}</a></p>
          <div class="btn-row"><a class="btn" href="${STORE.map}" target="_blank" rel="noopener">Виж на картата</a><a class="btn ghost" href="#/page/store">Повече за магазина</a></div></div>
        <div class="box" style="text-align:center"><div style="font-family:var(--serif);font-size:56px;color:var(--gold-d)">5,0 / 5</div><div class="muted small">Оценка в Google от 12 отзива</div>
          <p class="small" style="margin:14px 0 0">Помиришѝ ароматите на място и вземи поръчката си от магазина безплатно.</p></div>
      </div>
    </div></section>

    <section style="border-top:1px solid var(--line)"><div class="wrap" style="padding-top:48px;padding-bottom:48px;display:flex;gap:24px;justify-content:space-between;align-items:center;flex-wrap:wrap">
      <div><h2 style="font-size:34px">-10% за първата поръчка</h2><p class="muted" style="margin:4px 0 0">Абонирай се за нови аромати и промоции.</p></div>
      <form class="newsletter" onsubmit="event.preventDefault();this.reset();App.toast('Благодарим! Кодът ти е DEMO10.')"><label for="nl" style="position:absolute;left:-9999px">Имейл</label><input id="nl" type="email" required placeholder="Твоят имейл"><button class="btn">Абонирай се</button></form>
    </div></section>`;
  }
  A.toast = toast;

  function shop(q) {
    let list = PRODUCTS.slice();
    const g = q.get('g'), c = q.get('c'), f = q.get('f'), s = q.get('q'), sale = q.get('sale'), sort = q.get('sort') || 'best';
    if (g) list = list.filter(p => p.gender === g);
    if (c) list = list.filter(p => p.collection === c);
    if (f) list = list.filter(p => f.split(',').includes(p.family));
    if (sale) list = list.filter(p => p.oldPrice);
    if (s) { const t = s.toLowerCase().replace(/[\s-]/g, ''); list = list.filter(p => (p.name + p.family + (p.notes ? Object.values(p.notes).join(' ') : '')).toLowerCase().replace(/[\s-]/g, '').includes(t)); }
    const ps = p => p.sizes[0].price;
    if (sort === 'asc') list.sort((a, b) => ps(a) - ps(b));
    if (sort === 'desc') list.sort((a, b) => ps(b) - ps(a));
    if (sort === 'new') list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    if (sort === 'best') list.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));

    const title = s ? `Търсене: „${esc(s)}“` : g ? GENDERS[g] + ' парфюми' : c ? COLLECTIONS[c].name : sale ? 'Промоции' : f ? f : 'Всички парфюми';
    const link = (k, v) => { const n = new URLSearchParams(q); n.get(k) === v ? n.delete(k) : n.set(k, v); return '#/shop?' + n.toString(); };
    const famLink = v => { const n = new URLSearchParams(q); let a = (n.get('f') || '').split(',').filter(Boolean); a = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; a.length ? n.set('f', a.join(',')) : n.delete('f'); return '#/shop?' + n.toString(); };
    const cb = (on, href, label, count) => `<label onclick="location.hash='${href}';return false;"><input type="checkbox" ${on ? 'checked' : ''}> ${label} <span class="muted small">(${count})</span></label>`;
    const fams = [...new Set(PRODUCTS.map(p => p.family))];
    return `<div class="wrap">
      <div class="crumbs"><a href="#/">Начало</a> / ${title}</div>
      <h1 class="page-title" style="padding-top:0">${title}</h1>
      <div class="shop">
        <aside class="filters" id="filters">
          <h4>Пол</h4>${Object.entries(GENDERS).map(([k, v]) => cb(g === k, link('g', k), v, PRODUCTS.filter(p => p.gender === k).length)).join('')}
          <h4>Колекция</h4>${Object.entries(COLLECTIONS).map(([k, v]) => cb(c === k, link('c', k), v.name, PRODUCTS.filter(p => p.collection === k).length)).join('')}
          <h4>Ароматно семейство</h4>${fams.map(v => cb((f || '').split(',').includes(v), famLink(v), v, PRODUCTS.filter(p => p.family === v).length)).join('')}
          <h4>Оферти</h4>${cb(!!sale, link('sale', '1'), 'Само промоции', PRODUCTS.filter(p => p.oldPrice).length)}
          <p><a class="link" href="#/shop">Изчисти филтрите</a></p>
        </aside>
        <div>
          <div class="shop-top">
            <button class="btn ghost sm filter-toggle" onclick="document.getElementById('filters').classList.toggle('open')">Филтри</button>
            <span class="muted">${list.length} продукта</span>
            <label class="small">Подреди: <select onchange="const n=new URLSearchParams('${q.toString()}');n.set('sort',this.value);location.hash='#/shop?'+n">
              ${[['best', 'Най-продавани'], ['new', 'Най-нови'], ['asc', 'Цена: ниска към висока'], ['desc', 'Цена: висока към ниска']].map(([v, l]) => `<option value="${v}" ${sort === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select></label>
          </div>
          ${grid(list)}
        </div>
      </div></div>`;
  }

  function product(id) {
    const p = byId(id); if (!p) return notFound();
    const st = product.st && product.st.id === id ? product.st : (product.st = { id, ml: p.sizes[0].ml, qty: 1, img: 0 });
    const s = sizeOf(p, st.ml); const on = S.wish.includes(p.id);
    const similar = PRODUCTS.filter(x => x.id !== p.id && (x.family === p.family || x.collection === p.collection)).slice(0, 4);
    const set = (k, v) => `App.pset('${k}',${typeof v === 'string' ? `'${v}'` : v})`;
    return `<div class="wrap">
      <div class="crumbs"><a href="#/">Начало</a> / <a href="#/shop?g=${p.gender}">${GENDERS[p.gender]}</a> / <a href="#/shop?c=${p.collection}">${COLLECTIONS[p.collection].name}</a> / ${esc(p.name)}</div>
      <div class="pdp">
        <div class="gallery">
          <div class="main">${img(p.images[st.img] || p.images[0], p.name)}</div>
          ${p.images.length > 1 ? `<div class="thumbs">${p.images.map((u, i) => `<button class="${i === st.img ? 'on' : ''}" aria-label="Снимка ${i + 1}" onclick="${set('img', i)}">${img(u, '')}</button>`).join('')}</div>` : ''}
        </div>
        <div>
          <div class="eyebrow">${COLLECTIONS[p.collection].name} · ${GENDERS[p.gender]} · EDP</div>
          <h1>${esc(p.name)}</h1>
          <div class="muted small">Код: ${p.id.toUpperCase()} · ${p.family}</div>
          <div style="margin:20px 0 4px"><span class="price">${eur(s.price)}</span>${p.oldPrice ? `<span class="old">${eur(p.oldPrice)}</span>` : ''}</div>
          <div class="muted small">С включен ДДС. Безплатна доставка над ${eur(SHIPPING.freeOver)}.</div>
          <div style="margin-top:22px;font-weight:700;font-size:14px">Обем</div>
          <div class="opts">${p.sizes.map(x => `<button class="opt ${x.ml === st.ml ? 'on' : ''}" onclick="${set('ml', x.ml)}">${x.ml} ml</button>`).join('')}</div>
          <div class="buy-row">
            <div class="qty"><button aria-label="Намали" onclick="${set('qty', Math.max(1, st.qty - 1))}">−</button><span>${st.qty}</span><button aria-label="Увеличи" onclick="${set('qty', st.qty + 1)}">+</button></div>
            <button class="btn" onclick="App.add('${p.id}',${st.ml},${st.qty})">Добави в кошницата</button>
            <button class="icon-btn" style="border:1px solid #141414;width:56px;height:56px" aria-label="Любими" onclick="App.wish('${p.id}')">${icon.heart(on)}</button>
          </div>
          <div class="perks"><div><b>Еконт</b><br>до офис или адрес, 1-2 дни</div><div><b>Наложен платеж</b><br>с преглед преди плащане</div><div><b>Оригинален продукт</b><br>от официален вносител</div><div><b>Връщане 14 дни</b><br>за неразпечатани продукти</div></div>
          ${p.notes ? `<div class="pyramid"><h3>Ароматна пирамида</h3>
            <div class="lv"><b>ГОРНИ</b><span>${p.notes.top}</span></div>
            <div class="lv"><b>СРЕДНИ</b><span>${p.notes.mid}</span></div>
            <div class="lv"><b>БАЗОВИ</b><span>${p.notes.base}</span></div></div>`
          : `<div class="notice" style="margin-top:24px">Ароматната пирамида ще бъде добавена от данните на производителя.</div>`}
          <div class="acc">
            <details name="acc" open><summary>Описание</summary><div class="in">${p.desc || 'Дамски/мъжки/унисекс парфюм от Sansiro. [Описанието ще бъде преведено от данните на производителя.]'} Нанася се върху чиста кожа или дрехи.</div></details>
            <details name="acc"><summary>Съставки (INCI)</summary><div class="in">[Пълният списък със съставки от етикета на продукта.]</div></details>
            <details name="acc"><summary>Доставка и плащане</summary><div class="in">Доставка с Еконт до офис (${eur(SHIPPING.office)}) или до адрес (${eur(SHIPPING.address)}). Безплатна над ${eur(SHIPPING.freeOver)}. Плащане с наложен платеж при получаване. <a class="link" href="#/page/delivery">Повече</a></div></details>
            <details name="acc"><summary>Връщане и отказ</summary><div class="in">Можеш да се откажеш от цялата поръчка или от част от нея до ${RETURN_DAYS} дни след получаване. <a class="link" href="#/return">Отказ от договора тук</a></div></details>
          </div>
        </div>
      </div></div>
      <section class="section dark"><div class="wrap"><div class="sec-head"><h2>Подобни аромати</h2></div>${grid(similar)}</div></section>`;
  }
  A.pset = (k, v) => { product.st[k] = v; route(true); };

  function cart() {
    if (!S.cart.length) return `<div class="wrap empty"><h1 class="page-title">Кошницата е празна</h1><p class="muted">Разгледай нашите аромати.</p><a class="btn" href="#/shop">Към магазина</a></div>`;
    const { sub } = cartTotals(); const left = SHIPPING.freeOver - sub;
    return `<div class="wrap"><h1 class="page-title">Кошница</h1><div class="two">
      <div class="box">${S.cart.map((l, i) => { const p = byId(l.id); const pr = sizeOf(p, l.ml).price; return `
        <div class="line">${img(p.images[0], p.name)}
          <div><a href="#/p/${p.id}" style="font-weight:600">${esc(p.name)}</a><div class="muted small">EDP ${l.ml} ml · ${eur(pr)}</div>
            <div style="display:flex;gap:12px;align-items:center;margin-top:8px"><div class="qty" style="height:40px"><button aria-label="Намали" onclick="App.qty(${i},-1)">−</button><span>${l.qty}</span><button aria-label="Увеличи" onclick="App.qty(${i},1)">+</button></div><button class="link small" onclick="App.remove(${i})">Премахни</button></div></div>
          <b>${eur(pr * l.qty)}</b></div>`; }).join('')}
        <p><a class="link" href="#/shop">← Продължи пазаруването</a></p>
      </div>
      <div class="box">
        <h3>Обобщение</h3>
        ${left > 0 ? `<div class="small">Още <b>${eur(left)}</b> до безплатна доставка</div><div class="progress"><i style="width:${Math.min(100, sub / SHIPPING.freeOver * 100)}%"></i></div>` : '<div class="notice ok small">Имаш безплатна доставка!</div>'}
        <div class="sum-row" style="margin-top:12px"><span>Продукти</span><span>${eur(sub)}</span></div>
        <div class="sum-row"><span>Доставка</span><span class="muted">от ${left > 0 ? eur(SHIPPING.office) : eur(0)}</span></div>
        <div class="sum-row total"><span>Общо</span><span>${eur(sub + (left > 0 ? SHIPPING.office : 0))}</span></div>
        <a class="btn block gold" style="margin-top:16px" href="#/checkout">Към поръчката</a>
        <p class="small muted" style="text-align:center">Плащане с наложен платеж при получаване</p>
      </div></div></div>`;
  }

  /* checkout state */
  const CO = { delivery: 'office', city: '', office: '', inspect: true, errors: {} };
  function checkout() {
    if (!S.cart.length) return cart();
    const u = S.user || {}; const v = CO.v || (CO.v = { name: u.name || '', phone: u.phone || '', email: u.email || '', street: '', note: '' });
    if (!CO.city && u.city) { CO.city = u.city; CO.office = u.office || ''; }
    const { sub } = cartTotals(); const ship = shipCost(CO.delivery, sub);
    const err = k => CO.errors[k] ? `<div class="msg">${CO.errors[k]}</div>` : '';
    const fld = (k, label, type = 'text', full = false, ph = '') => `<div class="field ${CO.errors[k] ? 'err' : ''} ${full ? 'full' : ''}"><label for="co-${k}">${label}</label><input id="co-${k}" type="${type}" value="${esc(v[k])}" placeholder="${ph}" oninput="App.cov('${k}',this.value)">${err(k)}</div>`;
    return `<div class="wrap"><div class="crumbs"><a href="#/cart">Кошница</a> / Поръчка</div><h1 class="page-title" style="padding-top:0">Поръчка</h1>
      ${S.user ? '' : `<div class="notice" style="margin-bottom:8px">Имаш профил? <a class="link" href="#/login?next=checkout">Влез</a> и данните ще се попълнят автоматично. Можеш да поръчаш и без регистрация.</div>`}
      <div class="two"><div>
        <div class="step"><b>1</b><h3>Данни за получател</h3></div>
        <div class="form-grid">${fld('name', 'Име и фамилия', 'text', true)}${fld('phone', 'Телефон', 'tel', false, '08XX XXX XXX')}${fld('email', 'Имейл', 'email')}</div>

        <div class="step"><b>2</b><h3>Доставка</h3></div>
        <label class="radio-card ${CO.delivery === 'office' ? 'on' : ''}"><input type="radio" name="dl" ${CO.delivery === 'office' ? 'checked' : ''} onchange="App.cod('delivery','office')"><div><b>До офис на Еконт</b><div class="muted small">1-2 работни дни</div></div><span class="r">${shipCost('office', sub) ? eur(SHIPPING.office) : 'Безплатно'}</span></label>
        <label class="radio-card ${CO.delivery === 'address' ? 'on' : ''}"><input type="radio" name="dl" ${CO.delivery === 'address' ? 'checked' : ''} onchange="App.cod('delivery','address')"><div><b>До адрес с Еконт</b><div class="muted small">1-2 работни дни</div></div><span class="r">${shipCost('address', sub) ? eur(SHIPPING.address) : 'Безплатно'}</span></label>
        <label class="radio-card ${CO.delivery === 'store' ? 'on' : ''}"><input type="radio" name="dl" ${CO.delivery === 'store' ? 'checked' : ''} onchange="App.cod('delivery','store')"><div><b>Вземане от магазина в Пловдив</b><div class="muted small">${STORE.address}. Готово до 1 работен ден, ще ти се обадим.</div></div><span class="r">Безплатно</span></label>
        ${CO.delivery === 'store' ? `<div class="notice small">${STORE.hours}. Плащаш на място в брой или с карта.</div>` : `<div class="form-grid" style="margin-top:6px">
          <div class="field ${CO.errors.city ? 'err' : ''}"><label for="co-city">Град</label><select id="co-city" onchange="App.cod('city',this.value)"><option value="">Избери град</option>${Object.keys(ECONT_OFFICES).map(c => `<option ${CO.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select>${err('city')}</div>
          ${CO.delivery === 'office'
            ? `<div class="field ${CO.errors.office ? 'err' : ''}"><label for="co-office">Офис на Еконт</label><select id="co-office" onchange="App.cod('office',this.value)" ${CO.city ? '' : 'disabled'}><option value="">${CO.city ? 'Избери офис' : 'Първо избери град'}</option>${(ECONT_OFFICES[CO.city] || []).map(o => `<option ${CO.office === o ? 'selected' : ''}>${o}</option>`).join('')}</select>${err('office')}</div>`
            : fld('street', 'Улица, номер, блок, вход, етаж', 'text', false)}
        </div>
        <p class="small muted">В реалния сайт списъкът с офиси идва директно от Еконт.</p>`}

        <div class="step"><b>3</b><h3>Плащане</h3></div>
        <label class="radio-card on"><input type="radio" checked><div><b>${CO.delivery === 'store' ? 'Плащане в магазина' : 'Наложен платеж'}</b><div class="muted small">${CO.delivery === 'store' ? 'В брой или с карта при вземане.' : 'Плащаш на куриера при получаване, в брой или с карта (ако офисът поддържа).'}</div></div></label>
        <label class="check"><input type="checkbox" ${CO.inspect ? 'checked' : ''} onchange="App.cod('inspect',this.checked)"> <span>Преглед на пратката преди плащане</span></label>
        <div class="field full" style="margin-top:12px"><label for="co-note">Бележка към поръчката (по желание)</label><textarea id="co-note" oninput="App.cov('note',this.value)">${esc(v.note)}</textarea></div>
        ${S.user ? '' : `<label class="check"><input type="checkbox" id="co-acc"> <span>Създай профил с тези данни (за следене на поръчки и лесно връщане)</span></label>`}
        <label class="check ${CO.errors.terms ? 'err' : ''}"><input type="checkbox" id="co-terms" ${CO.terms ? 'checked' : ''} onchange="App.cod('terms',this.checked,true)"> <span>Съгласен съм с <a class="link" href="#/page/terms" target="_blank">общите условия</a> и <a class="link" href="#/page/privacy" target="_blank">политиката за поверителност</a></span></label>
        ${CO.errors.terms ? `<div class="msg" style="color:var(--err);font-size:13px">${CO.errors.terms}</div>` : ''}
      </div>
      <div class="box" style="position:sticky;top:90px">
        <h3>Твоята поръчка</h3>
        ${S.cart.map(l => { const p = byId(l.id); return `<div class="line" style="grid-template-columns:56px 1fr auto">${img(p.images[0], p.name)}<div><b class="small">${esc(p.name)}</b><div class="muted small">${l.ml} ml × ${l.qty}</div></div><span class="small">${eur(sizeOf(p, l.ml).price * l.qty)}</span></div>`; }).join('')}
        <div class="sum-row" style="margin-top:10px"><span>Продукти</span><span>${eur(sub)}</span></div>
        <div class="sum-row"><span>Доставка (${{ office: 'офис Еконт', address: 'адрес', store: 'магазин' }[CO.delivery]})</span><span>${ship ? eur(ship) : 'Безплатно'}</span></div>
        <div class="sum-row"><span>Наложен платеж</span><span>${SHIPPING.cod ? eur(SHIPPING.cod) : 'Без такса'}</span></div>
        <div class="sum-row total"><span>За плащане</span><span>${eur(sub + ship)}</span></div>
        <button class="btn block gold" style="margin-top:16px;min-height:56px" onclick="App.place()">Завърши поръчката</button>
        <p class="small muted" style="text-align:center">Ще получиш потвърждение по имейл и SMS.</p>
      </div></div></div>`;
  }
  A.cov = (k, val) => { CO.v[k] = val; if (CO.errors[k]) { delete CO.errors[k]; } };
  A.cod = (k, val, quiet) => { CO[k] = val; if (k === 'city') CO.office = ''; delete CO.errors[k]; if (!quiet) route(true); };
  A.place = () => {
    const v = CO.v, e = {};
    if (!CO.terms) CO.terms = $('#co-terms') && $('#co-terms').checked;
    if (v.name.trim().split(/\s+/).length < 2) e.name = 'Въведи име и фамилия';
    if (!/^(\+359|0)8[789]\d{7}$/.test(v.phone.replace(/\s/g, ''))) e.phone = 'Въведи валиден мобилен номер';
    if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Въведи валиден имейл';
    if (CO.delivery !== 'store' && !CO.city) e.city = 'Избери град';
    if (CO.delivery === 'office' && !CO.office) e.office = 'Избери офис';
    if (CO.delivery === 'address' && v.street.trim().length < 5) e.street = 'Въведи адрес';
    if (!CO.terms) e.terms = 'Трябва да приемеш общите условия';
    CO.errors = e;
    if (Object.keys(e).length) { route(true); toast('Моля, попълни отбелязаните полета.'); const f = document.querySelector('.err'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const makeAcc = $('#co-acc') && $('#co-acc').checked;
    if (makeAcc && !S.user) S.user = { name: v.name, email: v.email, phone: v.phone, city: CO.city, office: CO.office };
    const id = String(S.nextOrder++);
    S.orders.unshift({ id, date: daysAgo(0), status: 'Нова', delivery: CO.delivery, office: CO.office, address: CO.city + ', ' + v.street, mine: !!S.user,
      customer: { name: v.name, phone: v.phone, email: v.email }, inspect: CO.inspect,
      items: S.cart.map(l => ({ id: l.id, ml: l.ml, qty: l.qty, price: sizeOf(byId(l.id), l.ml).price })), ship: shipCost(CO.delivery, cartTotals().sub) });
    S.cart = []; CO.errors = {}; CO.terms = false; CO.v = null; save();
    go('#/thanks/' + id);
  };

  const dlText = o => o.delivery === 'store' ? 'вземане от магазина: ' + STORE.address : 'Еконт, ' + (o.delivery === 'office' ? 'до офис: ' + esc(o.office) : 'до адрес: ' + esc(o.address));
  const orderSum = o => o.items.reduce((a, i) => a + i.price * i.qty, 0);
  function thanks(id) {
    const o = S.orders.find(x => x.id === id); if (!o) return notFound();
    return `<div class="wrap" style="max-width:760px;padding-bottom:64px">
      <div style="text-align:center;padding:24px 0">${icon.check.replace('26', '56').replace('26', '56')}<h1 class="page-title">Благодарим за поръчката!</h1>
      <p>Поръчка <b>№ ${o.id}</b> е приета. Ще ти се обадим, ако има нужда от уточнение.</p></div>
      <div class="box">
        <div class="sum-row"><span class="muted">Доставка</span><span>${dlText(o)}</span></div>
        <div class="sum-row"><span class="muted">Плащане</span><span>${o.delivery === 'store' ? 'В магазина' : 'Наложен платеж' + (o.inspect ? ', с преглед' : '')}</span></div>
        <div class="sum-row total"><span>За плащане ${o.delivery === 'store' ? 'в магазина' : 'при получаване'}</span><span>${eur(orderSum(o) + (o.ship || 0))}</span></div>
      </div>
      <div class="btn-row" style="justify-content:center;margin-top:24px">${S.user ? `<a class="btn" href="#/account/order/${o.id}">Виж поръчката</a>` : `<a class="btn" href="#/login">Създай профил</a>`}<a class="btn ghost" href="#/shop">Продължи пазаруването</a></div>
      <p class="small muted" style="text-align:center;margin-top:16px">Демо: в профила можеш да маркираш поръчката като доставена и да пробваш отказ от договора.</p>
    </div>`;
  }

  /* ---------- account ---------- */
  function login(q) {
    const next = q.get('next');
    return `<div class="wrap" style="max-width:900px;padding-bottom:64px"><h1 class="page-title">Моят профил</h1>
      <div class="two two-eq">
        <form class="box" onsubmit="${next ? `App.next='#/${next}';` : ''}App.login(event)"><h3>Вход</h3>
          <div class="field"><label for="l-email">Имейл</label><input id="l-email" name="email" type="email" placeholder="maria@example.com"></div>
          <div class="field" style="margin-top:12px"><label for="l-pass">Парола</label><input id="l-pass" type="password" placeholder="демо - може празно"></div>
          <button class="btn block" style="margin-top:16px">Вход</button>
          <p class="small muted">Демо: влиза с примерен профил с 3 поръчки.</p></form>
        <form class="box" onsubmit="App.login(event)"><h3>Регистрация</h3>
          <div class="field"><label for="r-name">Име и фамилия</label><input id="r-name" name="name" required></div>
          <div class="field" style="margin-top:12px"><label for="r-email">Имейл</label><input id="r-email" name="email" type="email" required></div>
          <div class="field" style="margin-top:12px"><label for="r-pass">Парола</label><input id="r-pass" type="password"></div>
          <button class="btn block ghost" style="margin-top:16px">Създай профил</button></form>
      </div></div>`;
  }

  const acctNav = cur => `<nav class="acct-nav">${[['account', 'Поръчки'], ['account/returns', 'Откази'], ['wishlist', 'Любими'], ['account/profile', 'Данни и адреси']].map(([h, l]) => `<a href="#/${h}" class="${cur === h ? 'on' : ''}">${l}</a>`).join('')}<a href="#/" onclick="App.logout();return false;">Изход</a></nav>`;
  const stCls = s => s === 'Доставена' || s === 'Получена стока' || s === 'Възстановена сума' ? 'ok' : s === 'Изпратена' || s === 'Заявен отказ' || s === 'Нова' ? 'warn' : '';
  const daysLeft = o => (o.status === 'Доставена' || o.status === 'Заявен отказ') && o.deliveredDays != null ? RETURN_DAYS - o.deliveredDays : null;

  function account() {
    if (!S.user) return login(new URLSearchParams());
    const orders = S.orders.filter(o => o.mine);
    return `<div class="wrap"><h1 class="page-title">Здравей, ${esc(S.user.name.split(' ')[0])}</h1><div class="acct">${acctNav('account')}
      <div><table class="table"><thead><tr><th>Поръчка</th><th>Дата</th><th>Статус</th><th>Сума</th><th></th></tr></thead><tbody>
      ${orders.map(o => `<tr><td data-l="Поръчка"><b>№ ${o.id}</b></td><td data-l="Дата">${fmtDate(o.date)}</td><td data-l="Статус"><span class="status ${stCls(o.status)}">${o.status}</span></td><td data-l="Сума">${eur(orderSum(o) + (o.ship || 0))}</td><td><a class="btn sm ghost" href="#/account/order/${o.id}">Детайли</a></td></tr>`).join('')}
      </tbody></table></div></div></div>`;
  }

  function order(id) {
    if (!S.user) return login(new URLSearchParams());
    const o = S.orders.find(x => x.id === id); if (!o) return notFound();
    const dl = daysLeft(o); const rets = S.returns.filter(r => r.order === id);
    const returned = (pid, ml) => rets.reduce((a, r) => a + r.items.filter(i => i.id === pid && i.ml === ml).reduce((b, i) => b + i.qty, 0), 0);
    return `<div class="wrap"><div class="crumbs"><a href="#/account">Поръчки</a> / № ${o.id}</div><div class="acct">${acctNav('account')}
      <div>
        <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center"><h1 class="page-title" style="padding:0">Поръчка № ${o.id}</h1><span class="status ${stCls(o.status)}">${o.status}</span></div>
        <p class="muted">от ${fmtDate(o.date)} · ${dlText(o)}</p>
        <div class="box">${o.items.map(i => { const p = byId(i.id); const r = returned(i.id, i.ml); return `<div class="line">${img(p.images[0], p.name)}<div><a href="#/p/${p.id}"><b>${esc(p.name)}</b></a><div class="muted small">${i.ml} ml × ${i.qty} · ${eur(i.price)}</div>${r ? `<div class="small" style="color:var(--gold-d)">Заявени за отказ: ${r} бр.</div>` : ''}</div><b>${eur(i.price * i.qty)}</b></div>`; }).join('')}
          <div class="sum-row" style="margin-top:8px"><span>Доставка</span><span>${o.ship ? eur(o.ship) : 'Безплатно'}</span></div>
          <div class="sum-row total"><span>Общо</span><span>${eur(orderSum(o) + (o.ship || 0))}</span></div></div>
        <div style="margin-top:20px">
          ${dl != null
            ? (dl > 0 ? `<div class="notice">Можеш да се откажеш от цялата поръчка или от част от нея още <b>${dl} дни</b>.</div><div class="btn-row" style="margin-top:14px"><a class="btn" href="#/account/return/${o.id}">Отказ от договора</a></div>`
              : `<div class="notice">Срокът за отказ (${RETURN_DAYS} дни) е изтекъл. За рекламация на повреден продукт се свържи с нас.</div>`)
            : `<div class="notice">Отказ от договора е възможен след като поръчката бъде доставена.</div><button class="btn ghost sm" style="margin-top:12px" onclick="App.deliver('${o.id}')">Демо: маркирай като доставена</button>`}
          ${rets.length ? `<h3 style="font-size:26px;margin:28px 0 10px">Заявки за отказ</h3>${rets.map(retRow).join('')}` : ''}
        </div>
      </div></div></div>`;
  }
  A.deliver = id => { const o = S.orders.find(x => x.id === id); o.status = 'Доставена'; o.deliveredDays = 0; save(); route(true); toast('Поръчката е маркирана като доставена.'); };

  /* ---------- withdrawal (отказ от договора), same flow as the LH Withdrawal plugin ---------- */
  const RT = { errors: {} };
  const digits = s => String(s || '').replace(/\D/g, '').slice(-9);
  const contactOf = o => o.customer || { email: 'maria@example.com', phone: '0888 123 456' };
  const returnedQty = (oid, k) => S.returns.filter(r => r.order === oid).reduce((a, r) => a + r.items.filter(i => i.k === k).reduce((b, i) => b + i.qty, 0), 0);
  const ibanOk = v => { const s = v.replace(/\s/g, '').toUpperCase(); if (!/^BG\d{2}[A-Z]{4}\d{6}[A-Z0-9]{8}$/.test(s)) return false;
    const r = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => c.charCodeAt(0) - 55); let m = 0; for (const ch of r) m = (m * 10 + +ch) % 97; return m === 1; };
  const maskIban = v => { const s = v.replace(/\s/g, '').toUpperCase(); return s.slice(0, 4) + ' **** **** ' + s.slice(-4); };
  const stepHead = n => `<div class="steps">${['Артикули', 'Банкови данни', 'Готово'].map((l, i) => `<span class="${i + 1 === n ? 'on' : i + 1 < n ? 'done' : ''}">${i + 1}. ${l}</span>`).join('')}</div>`;

  function returnForm(id) {
    const o = S.orders.find(x => x.id === id); if (!o) return notFound();
    if (!S.user && RT.guest !== id) return returnLookup();
    if (!(daysLeft(o) > 0)) return `<div class="wrap empty"><h1 class="page-title">Срокът за отказ е изтекъл</h1><p class="muted">Отказ от договора може да се заяви до ${RETURN_DAYS} дни след доставката.</p><a class="btn" href="#/">Към началото</a></div>`;
    if (RT.id !== id) Object.assign(RT, { id, step: 1, sel: {}, reason: '', iban: '', holder: S.user ? S.user.name : contactOf(o).name || '', errors: {} });
    const left = k => o.items[k].qty - returnedQty(o.id, k);
    const er = k => RT.errors[k] ? `<div class="msg" style="color:var(--err);font-size:13px;margin-top:6px">${RT.errors[k]}</div>` : '';
    const chosen = o.items.map((i, k) => ({ ...i, k, qty: RT.sel[k] || 0 })).filter(i => i.qty);
    const total = chosen.reduce((a, i) => a + i.price * i.qty, 0);
    const full = o.items.every((i, k) => (RT.sel[k] || 0) + returnedQty(o.id, k) === i.qty) && !S.returns.some(r => r.order === o.id);
    const ship = full ? (o.ship || 0) : 0;
    const head = `<div class="crumbs">${S.user ? `<a href="#/account">Поръчки</a> / <a href="#/account/order/${o.id}">№ ${o.id}</a> / ` : ''}Отказ от договора</div>
      <h1 class="page-title" style="padding-top:0">Отказ от поръчка № ${o.id}</h1>${stepHead(RT.step)}`;
    if (RT.step === 1) return `<div class="wrap" style="max-width:820px;padding-bottom:64px">${head}
      <div class="box">
        <p class="muted small" style="margin-top:0">Избери артикулите, от които се отказваш. Можеш да избереш всички или само някои.</p>
        ${o.items.map((i, k) => { const p = byId(i.id); const l = left(k); return `<div class="ret-line" style="${l ? '' : 'opacity:.45'}">
          <input type="checkbox" aria-label="Избери ${esc(p.name)}" ${RT.sel[k] ? 'checked' : ''} ${l ? '' : 'disabled'} onchange="App.rsel(${k},this.checked?${l}:0)" style="width:20px;height:20px;accent-color:#141414">
          ${img(p.images[0], p.name)}
          <div><b>${esc(p.name)}</b><div class="muted small">${i.ml} ml · ${eur(i.price)}${l ? '' : ' · вече заявен за отказ'}</div></div>
          ${i.qty > 1 && l ? `<label class="small">Брой <select onchange="App.rsel(${k},+this.value)">${Array.from({ length: l + 1 }, (_, n) => `<option ${(RT.sel[k] || 0) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : '<span></span>'}</div>`; }).join('')}
        ${er('items')}
        <div class="field" style="margin-top:18px"><label for="rt-reason">Причина (по желание)</label><select id="rt-reason" onchange="App.rset('reason',this.value,1)"><option value="">Не искам да посочвам</option>${RETURN_REASONS.map(r => `<option ${RT.reason === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;flex-wrap:wrap"><b>Избрани: ${chosen.reduce((a, i) => a + i.qty, 0)} бр. · ${eur(total)}</b><button class="btn" onclick="App.rnext()">Продължи</button></div>
      </div></div>`;
    return `<div class="wrap" style="max-width:820px;padding-bottom:64px">${head}
      <div class="box">
        <h3>Банкови данни за възстановяване</h3>
        <p class="muted small" style="margin-top:0">Поръчката е платена с наложен платеж, затова връщаме сумата по банков път.</p>
        <div class="form-grid">
          <div class="field ${RT.errors.holder ? 'err' : ''}"><label for="rt-h">Титуляр на сметката</label><input id="rt-h" value="${esc(RT.holder)}" oninput="RT_h(this.value)">${er('holder')}</div>
          <div class="field ${RT.errors.iban ? 'err' : ''}"><label for="rt-iban">IBAN</label><input id="rt-iban" value="${esc(RT.iban)}" placeholder="BG80 BNBG 9661 1020 3456 78" oninput="RT_iban(this.value)" autocomplete="off"><div class="small" id="iban-hint" style="margin-top:6px"></div>${er('iban')}</div>
        </div>
      </div>
      <div class="box" style="margin-top:16px">
        <h3>Обобщение</h3>
        ${chosen.map(i => `<div class="sum-row"><span>${esc(byId(i.id).name)} ${i.ml} ml × ${i.qty}</span><span>${eur(i.price * i.qty)}</span></div>`).join('')}
        ${full && ship ? `<div class="sum-row"><span>Доставка (връщаме я при отказ от цялата поръчка)</span><span>${eur(ship)}</span></div>` : ''}
        <div class="sum-row total"><span>За възстановяване</span><span>${eur(total + ship)}</span></div>
        <div class="btn-row" style="margin-top:18px;justify-content:space-between"><button class="btn ghost" onclick="App.rset('step',1)">← Назад</button><button class="btn gold" onclick="App.rsubmit()">Потвърждавам отказа</button></div>
      </div></div>`;
  }
  window.RT_h = v => RT.holder = v;
  window.RT_iban = v => { RT.iban = v; const h = document.getElementById('iban-hint'); if (!h) return; const len = v.replace(/\s/g, '').length;
    h.textContent = !len ? '' : ibanOk(v) ? '✓ Валиден IBAN' : len < 22 ? 'Български IBAN е 22 знака' : 'Невалиден IBAN, провери цифрите'; h.style.color = ibanOk(v) ? 'var(--ok)' : 'var(--muted)'; };
  A.rsel = (k, n) => { RT.sel[k] = n; delete RT.errors.items; route(true); };
  A.rset = (k, v, quiet) => { RT[k] = v; delete RT.errors[k]; if (!quiet) route(true); };
  A.rnext = () => { if (!Object.values(RT.sel).some(Boolean)) { RT.errors.items = 'Избери поне един артикул'; route(true); return; } RT.step = 2; RT.errors = {}; route(); };
  A.rsubmit = () => {
    const o = S.orders.find(x => x.id === RT.id); const e = {};
    if (RT.holder.trim().split(/\s+/).length < 2) e.holder = 'Въведи име и фамилия на титуляра';
    if (!ibanOk(RT.iban)) e.iban = 'Невалиден IBAN';
    RT.errors = e; if (Object.keys(e).length) { route(true); return; }
    const items = o.items.map((i, k) => ({ id: i.id, ml: i.ml, k, qty: RT.sel[k] || 0, price: i.price })).filter(i => i.qty);
    const full = o.items.every((i, k) => (RT.sel[k] || 0) === i.qty) && !S.returns.some(r => r.order === o.id);
    const n = S.nextRet++;
    const r = { id: 'WD-' + new Date().getFullYear() + '-' + String(n).padStart(5, '0'), order: o.id, at: new Date().toLocaleString('bg-BG'), date: daysAgo(0), items, full,
      total: items.reduce((a, i) => a + i.price * i.qty, 0) + (full ? o.ship || 0 : 0), reason: RT.reason, iban: maskIban(RT.iban), status: 'Заявен отказ', pickup: o.delivery === 'store' };
    S.returns.unshift(r); o.status = 'Заявен отказ'; RT.id = null; RT.guest = null; save();
    go('#/return-done/' + r.id);
  };
  function retRow(r) {
    return `<div class="box" style="margin-bottom:10px;display:flex;gap:16px;justify-content:space-between;flex-wrap:wrap;align-items:center">
      <div><b>${r.id}</b> · поръчка № ${r.order} · ${fmtDate(r.date)}<div class="muted small">${r.full ? 'Цялата поръчка' : 'Част от поръчката'}: ${r.items.map(i => esc(byId(i.id).name) + ' ' + i.ml + ' ml × ' + i.qty).join(', ')}</div>${r.reason ? `<div class="muted small">Причина: ${esc(r.reason)}</div>` : ''}</div>
      <div style="text-align:right"><span class="status ${stCls(r.status)}">${r.status}</span><div style="font-weight:700;margin-top:6px">${eur(r.total)}</div>
      ${r.status !== 'Възстановена сума' ? `<button class="link small" style="margin-top:6px" onclick="App.radv('${r.id}')">Демо: следващ статус</button>` : ''}</div></div>`;
  }
  A.radv = id => { const r = S.returns.find(x => x.id === id); const flow = ['Заявен отказ', 'Получена стока', 'Възстановена сума']; r.status = flow[Math.min(flow.length - 1, flow.indexOf(r.status) + 1)]; save(); route(true); };

  function returnDone(id) {
    const r = S.returns.find(x => x.id === id); if (!r) return notFound();
    return `<div class="wrap" style="max-width:760px;padding-bottom:64px">${stepHead(3)}
      <div style="text-align:center;padding:12px 0">${icon.check}<h1 class="page-title" style="padding-bottom:8px">Получихме твоя отказ</h1>
      <p>Номер на заявката: <b>${r.id}</b><br><span class="muted small">${r.at} · потвърждение е изпратено на имейла ти</span></p></div>
      <div class="box">
        ${r.items.map(i => `<div class="sum-row"><span>${esc(byId(i.id).name)} ${i.ml} ml × ${i.qty}</span><span>${eur(i.price * i.qty)}</span></div>`).join('')}
        <div class="sum-row total"><span>За възстановяване</span><span>${eur(r.total)}</span></div>
        <p class="muted small">Сумата се връща по сметка ${r.iban} до 14 дни от получаване на отказа. Можем да задържим плащането, докато получим стоката.</p>
      </div>
      <div class="box" style="margin-top:16px"><h3>Как да върнеш стоката</h3>
        <p>Изпрати продуктите с Еконт до:<br><b>${STORE.name}</b>, ${STORE.address}<br>тел. ${STORE.phone}</p>
        <p>или ги донеси в магазина (${STORE.hours.toLowerCase()}).</p>
        <p class="muted small">Опаковай продуктите добре и напиши номера на поръчката върху пратката. [Кой плаща доставката при връщане - за уточнение с клиента.]</p>
      </div>
      <div class="btn-row" style="justify-content:center;margin-top:20px">${S.user ? '<a class="btn" href="#/account/returns">Моите откази</a>' : ''}<a class="btn ghost" href="#/">Към началото</a></div></div>`;
  }
  function returns() {
    if (!S.user) return login(new URLSearchParams());
    return `<div class="wrap"><h1 class="page-title">Откази</h1><div class="acct">${acctNav('account/returns')}
      <div>${S.returns.length ? S.returns.map(retRow).join('') : `<div class="box"><p>Нямаш заявки за отказ.</p><p class="muted small">Отвори доставена поръчка и натисни „Отказ от договора“.</p><a class="btn sm" href="#/account/order/10248">Пробвай с поръчка № 10248</a></div>`}</div></div></div>`;
  }
  function returnLookup() {
    return `<div class="wrap" style="max-width:560px;padding-bottom:64px"><h1 class="page-title">Отказ от договора</h1>
      <p class="muted">Можеш да се откажеш от поръчката или от част от нея до ${RETURN_DAYS} дни след доставката. Не е нужна регистрация.</p>
      <form class="box" onsubmit="event.preventDefault();App.rlookup(this)">
        <div class="field"><label for="lk-o">Номер на поръчката</label><input id="lk-o" name="o" inputmode="numeric" placeholder="напр. 10248" required></div>
        <div class="field" style="margin-top:12px"><label for="lk-p">Имейл или телефон от поръчката</label><input id="lk-p" name="p" placeholder="имейл или 08XX XXX XXX" required></div>
        ${RT.lookupErr ? `<div class="notice" style="margin-top:12px;color:var(--err)">${RT.lookupErr}</div>` : ''}
        <button class="btn block" style="margin-top:16px">Намери поръчката</button>
        <p class="small muted">Демо: поръчка 10248 и телефон 0888 123 456 (или maria@example.com).</p></form></div>`;
  }
  A.rlookup = f => {
    const fv = n => f.querySelector('[name=' + n + ']').value.trim(); const o = S.orders.find(x => x.id === fv('o').replace('#', '')); const c = fv('p'); const ct = o && contactOf(o);
    const ok = o && (c.includes('@') ? c.toLowerCase() === String(ct.email).toLowerCase() : digits(c).length === 9 && digits(c) === digits(ct.phone));
    if (!ok) { RT.lookupErr = 'Не намираме поръчка с тези данни. Провери номера и имейла или телефона.'; route(true); return; }
    RT.lookupErr = null; RT.guest = o.id; go('#/account/return/' + o.id);
  };

  function profile() {
    if (!S.user) return login(new URLSearchParams());
    const u = S.user;
    return `<div class="wrap"><h1 class="page-title">Данни и адреси</h1><div class="acct">${acctNav('account/profile')}
      <div class="two two-eq">
        <form class="box" onsubmit="event.preventDefault();App.toast('Данните са запазени.')"><h3>Лични данни</h3>
          <div class="field"><label for="p-n">Име и фамилия</label><input id="p-n" value="${esc(u.name)}"></div>
          <div class="field" style="margin-top:12px"><label for="p-e">Имейл</label><input id="p-e" value="${esc(u.email)}"></div>
          <div class="field" style="margin-top:12px"><label for="p-p">Телефон</label><input id="p-p" value="${esc(u.phone)}"></div>
          <label class="check"><input type="checkbox" checked> <span>Искам да получавам бюлетин</span></label>
          <button class="btn" style="margin-top:8px">Запази</button></form>
        <div class="box"><h3>Адреси за доставка</h3>
          <div class="radio-card on"><div><b>Офис на Еконт (основен)</b><div class="muted small">${esc(u.office || '-')}</div></div></div>
          <div class="radio-card"><div><b>Адрес</b><div class="muted small">${esc(u.city || 'Пловдив')}, ул. Примерна 14</div></div></div>
          <button class="btn ghost sm" onclick="App.toast('Демо: тук се добавя нов адрес.')">+ Добави адрес</button></div>
      </div></div></div>`;
  }
  function wishlist() {
    const list = S.wish.map(byId).filter(Boolean);
    return `<div class="wrap" style="padding-bottom:64px"><h1 class="page-title">Любими</h1>${list.length ? grid(list) : '<div class="empty"><p class="muted">Нямаш любими продукти. Натисни сърцето на продукт, за да го запазиш.</p><a class="btn" href="#/shop">Към магазина</a></div>'}</div>`;
  }

  /* ---------- info pages ---------- */
  const PAGES = {
    about: ['За Sansiro', `<p>Sansiro е турска марка за парфюми и козметика, основана през 1998 г. в Бурса. Продуктите се продават в над 71 държави, в повече от 4 500 точки на продажба и над 100 магазина.</p>
      <p>[ИМЕ НА ФИРМАТА] е официален представител и вносител на Sansiro за България. Всички продукти в този магазин са оригинални и идват директно от производителя.</p>
      <p>Освен онлайн, ни намираш и в магазин SANSIRO PERFUME в Пловдив, ${STORE.address}. <a class="link" href="#/page/store">Виж магазина</a></p>
      <h2>Колекции</h2><ul><li><b>Classic</b> - 50 ml EDP за всеки ден.</li><li><b>Premium</b> - 75-100 ml, по-наситени аромати.</li><li><b>Niche Atelier</b> - нишови унисекс композиции.</li></ul>
      <h2>Производство и качество</h2><p>[Текст от производителя за производството и контрола на качеството.]</p>`],
    delivery: ['Доставка и плащане', `<h2>Доставка</h2><p>Доставяме с <b>Еконт</b> в цялата страна, обикновено за 1-2 работни дни.</p>
      <ul><li>До офис на Еконт: ${eur(SHIPPING.office)}</li><li>До адрес: ${eur(SHIPPING.address)}</li><li>Безплатна доставка за поръчки над ${eur(SHIPPING.freeOver)}</li></ul>
      <h2>Плащане</h2><p>Плащането е с <b>наложен платеж</b> - плащаш на куриера при получаване. Можеш да прегледаш пратката преди да платиш.</p>
      <p class="muted">[Цените за доставка са примерни и ще се уточнят по договора с Еконт.]</p>`],
    returns: ['Връщане и отказ от договора', `<p>Можеш да се откажеш от поръчката в срок от <b>14 дни</b> от получаването ѝ, без да посочваш причина.</p>
      <p><a class="btn" href="#/return">Отказ от договора тук</a></p>
      <h2>Как става</h2><ol><li>Въвеждаш номера на поръчката и имейла или телефона от нея. Не е нужна регистрация. Ако имаш профил, бутонът „Отказ от договора“ е и до всяка поръчка.</li><li>Избираш цялата поръчка или само някои артикули.</li><li>Въвеждаш IBAN за възстановяване на сумата и потвърждаваш.</li><li>Получаваш имейл с номер на заявката и инструкции за връщане.</li></ol>
      <h2>Връщане на стоката</h2><p>Изпрати продуктите с Еконт до магазина ни в Пловдив (${STORE.address}) или ги донеси на място. [Кой плаща доставката при връщане - за уточнение.]</p>
      <h2>Възстановяване на сумата</h2><p>Връщаме сумата по банков път до 14 дни от получаване на отказа. Можем да задържим плащането, докато получим стоката обратно. При отказ от цялата поръчка връщаме и доставката.</p>
      <p>Ако продуктът е използван повече от необходимото, за да се провери, можем да удържим сума, равна на намалената му стойност.</p>
      <p class="muted small">[Текстът е примерен и трябва да се прегледа от юрист.]</p>`],
    faq: ['Въпроси и отговори', `<div class="faq">
      <details name="acc"><summary>Оригинални ли са продуктите?</summary><p>Да. Ние сме официалният представител на Sansiro за България и внасяме директно от производителя.</p></details>
      <details name="acc"><summary>Колко време отнема доставката?</summary><p>Обикновено 1-2 работни дни с Еконт.</p></details>
      <details name="acc"><summary>Мога ли да платя с карта онлайн?</summary><p>В момента приемаме само наложен платеж. [Плащане с карта може да се добави по-късно.]</p></details>
      <details name="acc"><summary>Колко трае ароматът?</summary><p>Зависи от аромата и кожата. Трайността е посочена в страницата на всеки продукт.</p></details>
      <details name="acc"><summary>Мога ли да върна само един продукт от поръчката?</summary><p>Да, отказът може да е и за част от поръчката. Виж <a class="link" href="#/page/returns">Връщане и отказ от договора</a>.</p></details></div>`],
    store: ['Магазин в Пловдив', `<p>Магазин <b>SANSIRO PERFUME</b> е на <b>${STORE.address}</b> (${STORE.note}).</p>
      <p>${STORE.hours}.<br>Телефон: <a class="link" href="tel:+359878434388">${STORE.phone}</a></p>
      <p>На място можеш да помиришеш всички аромати, да получиш съвет и да вземеш онлайн поръчка без такса за доставка.</p>
      <p class="btn-row"><a class="btn" href="${STORE.map}" target="_blank" rel="noopener">Отвори в Google Maps</a><a class="btn ghost" href="${STORE.fb}" target="_blank" rel="noopener">Facebook</a><a class="btn ghost" href="${STORE.ig}" target="_blank" rel="noopener">Instagram</a></p>
      <div class="map"><iframe src="${STORE.embed}" title="Карта: ${STORE.name}, ${STORE.address}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
      <div class="notice">[Снимки на магазина от Facebook страницата.]</div>`],
    contacts: ['Контакти', `<p><b>[ИМЕ НА ФИРМАТА]</b>, ЕИК [ЕИК]<br>Официален представител на Sansiro за България</p><p><b>Магазин SANSIRO PERFUME</b><br>${STORE.address} (${STORE.note})<br>${STORE.hours}</p><p>Телефон: <a class="link" href="tel:+359878434388">087 843 4388</a><br>Имейл: [ИМЕЙЛ]<br><a class="link" href="${STORE.fb}" target="_blank" rel="noopener">Facebook</a> · <a class="link" href="${STORE.ig}" target="_blank" rel="noopener">Instagram</a></p>
      <form class="box" onsubmit="event.preventDefault();this.reset();App.toast('Съобщението е изпратено (демо).')" style="margin-top:8px"><h3>Пиши ни</h3><div class="form-grid">
      <div class="field"><label for="c-n">Име</label><input id="c-n" required></div><div class="field"><label for="c-e">Имейл</label><input id="c-e" type="email" required></div>
      <div class="field full"><label for="c-m">Съобщение</label><textarea id="c-m" required></textarea></div></div><button class="btn" style="margin-top:12px">Изпрати</button></form>
      <div class="map"><iframe src="${STORE.embed}" title="Карта: ${STORE.name}, ${STORE.address}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>`],
    wholesale: ['Търговия на едро', `<p>Търсим магазини, салони и дистрибутори в цяла България. Предлагаме цени на едро, маркетингови материали и обучение за продуктите.</p>
      <form class="box" onsubmit="event.preventDefault();this.reset();App.toast('Запитването е изпратено (демо).')" style="margin-top:20px"><h3>Запитване</h3><div class="form-grid">
      <div class="field"><label for="w-f">Фирма</label><input id="w-f" required></div><div class="field"><label for="w-e">ЕИК</label><input id="w-e"></div>
      <div class="field"><label for="w-n">Лице за контакт</label><input id="w-n" required></div><div class="field"><label for="w-p">Телефон</label><input id="w-p" type="tel" required></div>
      <div class="field full"><label for="w-m">Какво ви интересува?</label><textarea id="w-m"></textarea></div></div><button class="btn" style="margin-top:12px">Изпрати</button></form>`],
    terms: ['Общи условия', `<p class="muted">[Примерен текст. Финалните общи условия се изготвят от юрист.]</p><h2>1. Данни за търговеца</h2><p>[ИМЕ НА ФИРМАТА], ЕИК [ЕИК], седалище и адрес [АДРЕС].</p><h2>2. Поръчка и договор</h2><p>[...]</p><h2>3. Цени и плащане</h2><p>Цените са в евро с включен ДДС. Плащането е с наложен платеж.</p><h2>4. Доставка</h2><p>[...]</p><h2>5. Право на отказ и връщане</h2><p>[...]</p><h2>6. Решаване на спорове</h2><p>Комисия за защита на потребителите [...]</p>`],
    privacy: ['Политика за поверителност', `<p class="muted">[Примерен текст. Финалната политика се изготвя от юрист.]</p><h2>Какви данни събираме</h2><p>Име, телефон, имейл и адрес за доставка, за да изпълним поръчката.</p><h2>С кого ги споделяме</h2><p>С Еконт за доставката и [...]</p><h2>Твоите права</h2><p>[...]</p>`],
    cookies: ['Бисквитки', `<p class="muted">[Примерен текст.]</p><p>Използваме необходими бисквитки за работата на кошницата и, с твое съгласие, аналитични и маркетингови бисквитки.</p>`]
  };
  const info = slug => { const p = PAGES[slug]; if (!p) return notFound(); return `<div class="wrap info"><div class="crumbs"><a href="#/">Начало</a> / ${p[0]}</div><h1 class="page-title" style="padding-top:0">${p[0]}</h1>${p[1]}</div>`; };
  const notFound = () => `<div class="wrap empty"><h1 class="page-title">Страницата не е намерена</h1><a class="btn" href="#/">Към началото</a></div>`;

  /* ---------- router ---------- */
  function route(keepScroll) {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?'); const q = new URLSearchParams(qs || ''); const parts = path.split('/');
    let html;
    switch (parts[0]) {
      case '': html = home(); break;
      case 'shop': html = shop(q); break;
      case 'p': html = product(parts[1]); break;
      case 'cart': html = cart(); break;
      case 'checkout': html = checkout(); break;
      case 'thanks': html = thanks(parts[1]); break;
      case 'login': html = S.user ? account() : login(q); break;
      case 'wishlist': html = wishlist(); break;
      case 'page': html = info(parts[1]); break;
      case 'return': html = returnLookup(); break;
      case 'return-done': html = returnDone(parts[1]); break;
      case 'account':
        html = !parts[1] ? account() : parts[1] === 'order' ? order(parts[2]) : parts[1] === 'return' ? returnForm(parts[2]) : parts[1] === 'returns' ? returns() : parts[1] === 'profile' ? profile() : notFound(); break;
      default: html = notFound();
    }
    const y = window.scrollY;
    app.innerHTML = html;
    window.scrollTo(0, keepScroll === true ? y : 0);
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', location.hash === a.getAttribute('href')));
    $('#searchrow').classList.remove('open');
  }

  $('#topbar').textContent = `Безплатна доставка с Еконт за поръчки над ${eur(SHIPPING.freeOver)} · Плащане при получаване`;
  window.addEventListener('hashchange', () => route());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#mmenu').classList.contains('open')) A.menu(false); });
  document.addEventListener('toggle', e => { const d = e.target; if (d.tagName !== 'DETAILS' || !d.open || !d.getAttribute('name')) return;
    document.querySelectorAll('details[name="' + d.getAttribute('name') + '"][open]').forEach(x => { if (x !== d) x.open = false; }); }, true);

  /* smart header: hides on scroll down, shows on scroll up or when scrolling stops */
  (function () {
    const h = $('.site-header'); let last = window.scrollY, idle;
    const show = () => h.classList.remove('hide');
    window.addEventListener('scroll', () => {
      const y = window.scrollY, d = y - last;
      const busy = $('#mmenu').classList.contains('open') || $('#searchrow').classList.contains('open');
      if (busy || y < 200) show();
      else if (d > 6) h.classList.add('hide');
      else if (d < -6) show();
      if (Math.abs(d) > 6) last = y;
      clearTimeout(idle); idle = setTimeout(show, 450);
    }, { passive: true });
  })();
  badges(); route();
})();
