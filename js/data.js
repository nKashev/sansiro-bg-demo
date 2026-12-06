/* Demo data. Product names, codes, notes and photos are from e-sansiro.com (manufacturer).
   Prices in EUR are EXAMPLE prices for the prototype only. */
const IMG = 'https://static.ticimax.cloud/12860/uploads/urunresimleri/buyuk/';

const COLLECTIONS = {
  classic: { name: 'Classic', text: 'Класическата линия на Sansiro - 50 ml EDP за всеки ден.' },
  premium: { name: 'Premium', text: 'Наситени аромати в 75-100 ml за повече характер.' },
  niche: { name: 'Niche Atelier', text: 'Нишови унисекс композиции в 30 и 100 ml.' }
};

const GENDERS = { women: 'Дамски', men: 'Мъжки', unisex: 'Унисекс' };

const PRODUCTS = [
  { id: 'k-1', name: 'Sansiro K-1', collection: 'classic', gender: 'women', family: 'Цветен',
    images: ['sansiro-k-1-kadin-parfum-50ml-edp-a7be68.jpg', 'sansiro-k-1-kadin-parfum-50ml-edp--a871-.jpg', 'sansiro-k-1-kadin-parfum-50ml-edp-354c1f.jpg'],
    sizes: [{ ml: 50, price: 12.90 }], bestseller: true,
    notes: { top: 'Праскова, кайсия, круша, касис, зелена ябълка', mid: 'Сандалово дърво, жасмин, мъх', base: 'Ванилия, кедър, мускус' },
    desc: 'Плодово-цветен дамски парфюм с дървесна база. Подходящ за всеки ден.' },
  { id: 'k-8', name: 'Sansiro K-8', collection: 'classic', gender: 'women', family: 'Цветен',
    images: ['sansiro-k-8-kadin-parfum-50ml-edp-9bc9-e.jpg'], sizes: [{ ml: 50, price: 12.90 }] },
  { id: 'k-12', name: 'Sansiro K-12', collection: 'classic', gender: 'women', family: 'Плодов',
    images: ['sansiro-k-12-kadin-parfum-50ml-edp-6-877d.jpg'], sizes: [{ ml: 50, price: 12.90 }], isNew: true },
  { id: 'k-16', name: 'Sansiro K-16', collection: 'classic', gender: 'women', family: 'Ориенталски',
    images: ['sansiro-k-16-kadin-parfum-50ml-edp-8-ebf9.jpg'], sizes: [{ ml: 50, price: 10.90 }], oldPrice: 12.90 },
  { id: 'k-21', name: 'Sansiro K-21', collection: 'classic', gender: 'women', family: 'Гурме',
    images: ['sansiro-k-21-kadin-parfum-50ml-edp-d-b891.jpg'], sizes: [{ ml: 50, price: 12.90 }] },
  { id: 'k-31', name: 'Sansiro K-31', collection: 'classic', gender: 'women', family: 'Свеж',
    images: ['sansiro-k-31-kadin-parfum-50ml-edp--42d8-.jpg'], sizes: [{ ml: 50, price: 10.90 }], oldPrice: 12.90 },
  { id: 'e-1', name: 'Sansiro E-1', collection: 'classic', gender: 'men', family: 'Свеж шипър',
    images: ['sansiro-e-1-erkek-parfum-50ml-edp-6ac-d4.jpg', 'sansiro-e-1-erkek-parfum-50ml-edp--41d3-.jpg', 'sansiro-e-1-erkek-parfum-50ml-edp-b-d8a9.jpg'],
    sizes: [{ ml: 50, price: 12.90 }], bestseller: true,
    notes: { top: 'Лимон, розов пипер', mid: 'Хаитянски ветивер', base: 'Сандалово дърво' },
    desc: 'Свеж озонов мъжки парфюм, вдъхновен от океана. За всеки ден.' },
  { id: 'e-6', name: 'Sansiro E-6', collection: 'classic', gender: 'men', family: 'Дървесен',
    images: ['sansiro-e-6-erkek-parfum-50ml-edp--8af1-.jpg'], sizes: [{ ml: 50, price: 12.90 }] },
  { id: 'e-7', name: 'Sansiro E-7', collection: 'classic', gender: 'men', family: 'Ароматен',
    images: ['sansiro-e-7-erkek-parfum-50ml-edp-cd4328.jpg'], sizes: [{ ml: 50, price: 12.90 }], isNew: true },
  { id: 'e-8', name: 'Sansiro E-8', collection: 'classic', gender: 'men', family: 'Свеж',
    images: ['sansiro-e-8-erkek-parfum-50ml-edp--040d-.jpg'], sizes: [{ ml: 50, price: 12.90 }] },
  { id: 'e-13', name: 'Sansiro E-13', collection: 'classic', gender: 'men', family: 'Дървесен',
    images: ['sansiro-e-13-erkek-parfum-50ml-edp-60b12f.jpg'], sizes: [{ ml: 50, price: 12.90 }], bestseller: true },
  { id: 'e-14', name: 'Sansiro E-14', collection: 'classic', gender: 'men', family: 'Ориенталски',
    images: ['sansiro-e-14-erkek-parfum-50ml-edp-e85696.jpg'], sizes: [{ ml: 50, price: 12.90 }] },
  { id: 'noble-legacy', name: 'Noble Legacy', collection: 'premium', gender: 'men', family: 'Дървесен',
    images: ['sansiro-noble-legacy-erkek-parfum-100m-ae3a1d.jpg', 'sansiro-noble-legacy-erkek-parfum-100m-ef9-a7.jpg', 'sansiro-noble-legacy-erkek-parfum-100m-c0-32f.jpg'],
    sizes: [{ ml: 100, price: 29.90 }], bestseller: true,
    notes: { top: 'Градински чай, мандарина', mid: 'Карамел, боб тонка', base: 'Ветивер' },
    desc: 'Дървесен мъжки парфюм от линията Premium, с топла сладка сърцевина.' },
  { id: 'under-legend', name: 'Under Legend', collection: 'premium', gender: 'men', family: 'Дървесен',
    images: ['sansiro-under-legend-erkek-parfum-100m-f6-b7d.jpg'], sizes: [{ ml: 100, price: 29.90 }] },
  { id: 'midnight-enigma', name: 'Midnight Enigma', collection: 'premium', gender: 'men', family: 'Свеж шипър',
    images: ['sansiro-midnight-enigma-erkek-parfum-1--8e94-.jpg', 'sansiro-midnight-enigma-erkek-parfum-1--43cb-.jpg', 'sansiro-midnight-enigma-erkek-parfum-1--657ce.jpg'],
    sizes: [{ ml: 100, price: 29.90 }], isNew: true,
    notes: { top: 'Грейпфрут, лимон, мента, розов пипер', mid: 'Джинджифил, кокос, жасмин, Iso E Super', base: 'Тамян, ветивер, кедър, сандалово дърво, пачули, лабданум, бял мускус' },
    desc: 'Свеж шипър с дълготраен ефект, за ежедневие и вечер.' },
  { id: 'adrent-edge', name: 'Adrent Edge', collection: 'premium', gender: 'men', family: 'Ароматен',
    images: ['sansiro-adrent-edge-erkek-parfum-100ml-4722c5.jpg'], sizes: [{ ml: 100, price: 29.90 }] },
  { id: 'burning-love', name: 'Burning Love', collection: 'premium', gender: 'women', family: 'Ориенталски',
    images: ['sansiro-burning-love-kadin-parfum-100m-9f-4dc.jpg', 'sansiro-burning-love-kadin-parfum-100m-6ef-7a.jpg', 'sansiro-burning-love-kadin-parfum-100m-a10455.jpg'],
    sizes: [{ ml: 100, price: 27.90 }], bestseller: true,
    notes: { top: 'Воден жасмин, цвят от джинджифил, зелена мандарина', mid: 'Ванилия, сол', base: 'Амбра, кашмирено дърво, сандалово дърво' },
    desc: 'Ориенталски дамски парфюм с ванилия и сол. Дълготраен, за всеки ден.' },
  { id: 'burning-night', name: 'Burning Night', collection: 'premium', gender: 'women', family: 'Ориенталски',
    images: ['sansiro-burning-night-kadin-parfum-100-357a1d.jpg'], sizes: [{ ml: 100, price: 27.90 }] },
  { id: 'ventoris', name: 'Niche Atelier Ventoris', collection: 'niche', gender: 'unisex', family: 'Свеж шипър',
    images: ['sansiro-niche-atelier-ventoris-unisex--388233.jpg', 'sansiro-niche-atelier-ventoris-unisex--a-b244.jpg', 'sansiro-niche-atelier-ventoris-unisex--333-46.jpg'],
    sizes: [{ ml: 30, price: 19.90 }, { ml: 100, price: 44.90 }], isNew: true,
    notes: { top: 'Ананас, бергамот, касис, ябълка', mid: 'Бреза, пачули, марокански жасмин, роза', base: 'Мускус, дъбов мъх, амбра, ванилия' },
    desc: 'Свеж шипър от линията Niche Atelier. Унисекс, дълготраен.' },
  { id: 'great-oud', name: 'Niche Atelier Great Oud', collection: 'niche', gender: 'unisex', family: 'Ориенталски',
    images: ['sansiro-niche-atelier-great-oud-unisex--bd745.jpg', 'sansiro-niche-atelier-great-oud-unisex-b-2f06.jpg', 'sansiro-niche-atelier-great-oud-unisex--a60b-.jpg'],
    sizes: [{ ml: 30, price: 19.90 }, { ml: 100, price: 44.90 }], bestseller: true,
    notes: { top: 'Шафран, индийско орехче, лавандула', mid: 'Уд (агарово дърво)', base: 'Пачули, мускус' },
    desc: 'Унисекс аромат, изграден около уд. Подходящ и за всеки ден.' },
  { id: 'amber-wood', name: 'Niche Atelier Amber Wood', collection: 'niche', gender: 'unisex', family: 'Дървесен',
    images: ['sansiro-niche-atelier-amber-wood-unise-88ff-f.jpg'], sizes: [{ ml: 30, price: 19.90 }, { ml: 100, price: 44.90 }] },
  { id: 'prime', name: 'Niche Atelier Prime', collection: 'niche', gender: 'unisex', family: 'Ароматен',
    images: ['sansiro-niche-atelier-prime-unisex-30m-b1c1-b.jpg'], sizes: [{ ml: 30, price: 19.90 }, { ml: 100, price: 44.90 }] }
];
PRODUCTS.forEach(p => { p.images = p.images.map(f => IMG + f); });

/* Example Econt offices (demo, not real data) */
const ECONT_OFFICES = {
  'София': ['София - Лозенец, ул. Примерна 1', 'София - Младост 1, бл. 10', 'София - Център, бул. Демо 25'],
  'Пловдив': ['Пловдив - Център, ул. Примерна 5', 'Пловдив - Тракия, бл. 120', 'Пловдив - Кършияка, бул. Демо 8'],
  'Варна': ['Варна - Център, ул. Примерна 3', 'Варна - Чайка, бл. 15'],
  'Бургас': ['Бургас - Център, ул. Примерна 7', 'Бургас - Лазур, бл. 40'],
  'Стара Загора': ['Стара Загора - Център, ул. Примерна 2']
};

const SHIPPING = { office: 3.50, address: 5.50, store: 0, freeOver: 50, cod: 0 };
const STORE = { name: 'SANSIRO PERFUME', address: 'Пловдив, жк Тракия бл. 190, вх. А', note: 'бул. Освобождение, срещу кметство Тракия', phone: '087 843 4388', hours: 'Понеделник - събота: 09:00 - 19:00, неделя: почивен ден', embed: 'https://www.google.com/maps?q=42.1308658,24.7795977&z=16&hl=bg&output=embed', map: 'https://www.google.com/maps/search/?api=1&query=SANSIRO+PERFUME+%D0%B6%D0%BA+%D0%A2%D1%80%D0%B0%D0%BA%D0%B8%D1%8F+190+%D0%9F%D0%BB%D0%BE%D0%B2%D0%B4%D0%B8%D0%B2', fb: 'https://www.facebook.com/sansirobulgaria', ig: 'https://www.instagram.com/sansirobulgaria' };

const RETURN_REASONS = ['Не ми хареса ароматът', 'Поръчах грешен продукт', 'Получих повреден продукт', 'Получих различен продукт', 'Друго'];

const DEMO_ORDERS = [
  { id: '10248', date: '2026-11-18', status: 'Доставена', delivery: 'office', office: 'Пловдив - Център, ул. Примерна 5',
    items: [{ id: 'burning-love', ml: 100, qty: 1, price: 27.90 }, { id: 'k-1', ml: 50, qty: 2, price: 12.90 }, { id: 'great-oud', ml: 30, qty: 1, price: 19.90 }] },
  { id: '10197', date: '2026-10-29', status: 'Доставена', delivery: 'address', address: 'Пловдив, ул. Примерна 14',
    items: [{ id: 'noble-legacy', ml: 100, qty: 1, price: 29.90 }] },
  { id: '10301', date: '2026-12-03', status: 'Изпратена', delivery: 'office', office: 'Пловдив - Тракия, бл. 120',
    items: [{ id: 'e-1', ml: 50, qty: 1, price: 12.90 }, { id: 'ventoris', ml: 100, qty: 1, price: 44.90 }] }
];
