// 101matras — інтернет-магазин. Увесь сервер і сайт в одному файлі.
// Потрібні лише два файли: server.js і package.json.
'use strict';
const __m = {};
function __req(n) { return __m[n]; }

// ===== settings.js =====
__m['settings'] = (function () { const module = { exports: {} }; const exports = module.exports;
// Усі налаштування магазину. Секретні ключі задаються НЕ тут, а у змінних середовища
// (на Railway: вкладка Variables / «Змінні»). Тут — значення за замовчуванням.

const env = (k, d = '') => (process.env[k] !== undefined && process.env[k] !== '' ? process.env[k] : d);

// Запасний варіант для токена monobank: файл mono-token.txt поруч із server.js (у приватному репозиторії GitHub)
function tokenFromFile() {
  const fs = require('fs');
  const path = require('path');
  for (const name of ['mono-token.txt', 'mono_token.txt', 'MONO_TOKEN.txt', 'mono-token', 'MONO_TOKEN']) {
    try {
      const t = fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/^\s*MONO_TOKEN\s*=\s*/i, '').trim().replace(/^["']|["']$/g, '');
      if (t) return t;
    } catch {}
  }
  return '';
}

module.exports = {
  port: +env('PORT', 3000),
  // Адреса вигрузки Хорошопа (YML/XML)
  feedUrl: env('FEED_URL', 'https://101matras.ua/content/export/bf5ada79a4036e96ecc39bc3173ff7a2.xml'),
  // Додаткові вигрузки інших фабрик: змінні FEED_URL_2, FEED_URL_3, … (назва для /admin — FEED_NAME_2, …)
  // Вигрузка 2 (Come-for та інші) вписана тут; змінна FEED_URL_2 її замінює, FEED_URL_2=off — вимикає
  extraFeeds: Object.entries({ FEED_URL_2: 'https://101matras.ua/content/export/e31c2a8e8bc3d2d2a0d043b786c15d6a.xml', ...process.env })
    .map(([k, v]) => ({ m: k.trim().match(/^FEED_URL_?(\d+)$/i), url: String(v || '').trim().replace(/^["']|["']$/g, '') }))
    .filter((x) => x.m && /^https?:\/\//i.test(x.url))
    .map((x) => ({ n: +x.m[1], url: x.url, name: env(`FEED_NAME_${x.m[1]}`, '').trim() || (x.m[1] === '2' && !process.env.FEED_URL_2 ? 'Come-for' : `Фабрика ${x.m[1]}`) }))
    .sort((a, b) => a.n - b.n),
  // Магазин закритий від пошуковиків, щоб не конкурувати з основним сайтом 101matras.ua. SEO_INDEX=1 — відкрити
  seoIndex: env('SEO_INDEX', '0') === '1',
  // Як часто оновлювати каталог, хвилин
  feedRefreshMin: +env('FEED_REFRESH_MIN', 180),
  // Публічна адреса магазину (потрібна для повернення з оплати). Якщо не задана — визначається автоматично.
  publicUrl: env('PUBLIC_URL', '').replace(/\/$/, ''),

  // Ціна курʼєрської доставки Новою поштою до дверей, грн (відділення/поштомат — безкоштовно)
  courierPrice: +env('COURIER_PRICE', 700),

  shopName: env('SHOP_NAME', '101matras'),
  shopPhone: env('SHOP_PHONE', '097 502 73 45'),
  // Кнопки «Допомога»: Telegram-консультант (імʼя бота без @), Viber, Instagram. Порожнє значення — кнопку не показуємо
  tgConsultBot: env('TG_CONSULT_BOT', 'matras101_consult_bot').replace(/^@|^https?:\/\/t\.me\//g, ''),
  viberPhone: env('VIBER_PHONE', '+380677481134'),
  instagramUrl: env('INSTAGRAM_URL', 'https://www.instagram.com/101matras.com.ua/'),
  // Пароль для сторінки перевірки /admin
  adminKey: env('ADMIN_KEY', 'matras2026'),

  // ---- KeyCRM ----
  keycrmToken: env('KEYCRM_API_KEY', ''),
  keycrmSourceId: env('KEYCRM_SOURCE_ID', ''),
  keycrmPaymentMethodId: env('KEYCRM_PAYMENT_METHOD_ID', ''),

  // ---- monobank (plata by mono) ----
  // Токен monobank. Приймаємо і інші написання імені (MONOBANK_TOKEN, mono_token, X-Token тощо)
  monoToken: (env('MONO_TOKEN', '').trim() || tokenFromFile() || (Object.entries(process.env).find(([k, v]) => /mono|plata|x.?token/i.test(k) && !/_URL$/i.test(k) && v && v.trim()) || [])[1] || '').trim().replace(/^["']|["']$/g, ''),

  // ---- monobank «Покупка частинами» (окремий договір з банком, окремі ключі) ----
  partsStoreId: env('PARTS_STORE_ID', '').trim(),
  partsSecret: env('PARTS_SECRET', '').trim(),
  // Адреса API: бойова за замовчуванням. Для тестів: https://u2-demo-ext.mono.st4g3.com
  partsBaseUrl: env('PARTS_BASE_URL', 'https://u2.monobank.com.ua').replace(/\/$/, ''),
  // Кількість платежів на вибір клієнта (як погоджено з банком)
  partsCounts: env('PARTS_COUNTS', '3,4,5,6,7,8').split(/[,; ]+/).map((x) => parseInt(x, 10)).filter((x) => x >= 2).sort((a, b) => a - b),
  // Мінімальна сума замовлення для покупки частинами, грн
  partsMinSum: +env('PARTS_MIN_SUM', 500),
  // 1 — підтверджувати видачу товару банку автоматично одразу після згоди клієнта (гроші надходять магазину);
  // 0 — підтверджувати вручну на сторінці /admin
  partsAutoConfirm: env('PARTS_AUTO_CONFIRM', '1') !== '0',

  // ---- Нова пошта ----
  npApiKey: env('NP_API_KEY', ''),

  // ---- Telegram (запасне сповіщення про кожне замовлення, необовʼязково) ----
  tgBotToken: env('TG_BOT_TOKEN', ''),
  tgChatId: env('TG_CHAT_ID', ''),

  // Магазини для самовивозу. Можна перевизначити змінною STORES: назви через «;»
  stores: env('STORES', 'Харків, ТЦ «Маршал»;Харків, ТЦ «Феромон»;Люботин;Львів;Івано-Франківськ')
    .split(';').map((s) => s.trim()).filter(Boolean),
};

return module.exports; })();

// ===== feed.js =====
__m['feed'] = (function () { const module = { exports: {} }; const exports = module.exports;
// Розбір XML-вигрузки Хорошопа (YML) у каталог магазину.
const crypto = require('crypto');
// Кожен <offer> — це окремий розмір; offer-и з однаковим group_id — одна модель.

const TYPE_NAMES = {
  mattresses: 'Матраци',
  toppers: 'Топери',
  kids: 'Дитячі матраци',
  protectors: 'Наматрацники',
  pillows: 'Подушки',
  blankets: 'Ковдри',
  other: 'Інше',
};
const TYPE_ORDER = ['mattresses', 'toppers', 'kids', 'protectors', 'pillows', 'blankets', 'other'];

// Позиції «розмір під замовлення / за м²» не продаємо онлайн — у них ціна за м², а не за штуку.
const CUSTOM_RE = /(під|под)\s*замов|на\s*замовлення|под\s*заказ|(розмір|размер)\s*(під|под)|м2\b|м²/i;
const SIZE_RE = /(\d{2,3})\s*[хХxX×*]\s*(\d{2,3})(\s*(см|cm)\.?)?/;

function decodeEntities(s) {
  if (!s) return '';
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function attrs(str) {
  const out = {};
  const re = /([\w:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(str))) out[m[1]] = decodeEntities(m[2]);
  return out;
}

function tagText(body, tag) {
  const m = body.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  return m ? decodeEntities(m[1]).trim() : '';
}
function tagAll(body, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'g');
  const out = [];
  let m;
  while ((m = re.exec(body))) out.push(decodeEntities(m[1]).trim());
  return out;
}

// ---------- безпечний HTML для опису ----------
const ALLOWED = new Set(['p', 'br', 'b', 'strong', 'i', 'em', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'td', 'th', 'img', 'span', 'div', 'sup', 'sub']);
function sanitizeHtml(html) {
  if (!html) return '';
  let s = html
    .replace(/<(script|style|iframe|object|embed|form|noscript|svg|video|audio)[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, tag, rest) => {
    const t = tag.toLowerCase();
    const closing = full.startsWith('</');
    if (!ALLOWED.has(t)) return '';
    if (t === 'h2') return closing ? '</h3>' : '<h3>';
    if (closing) return `</${t}>`;
    if (t === 'img') {
      const a = attrs(rest);
      if (!a.src || !/^https:\/\//i.test(a.src)) return '';
      return `<img src="${a.src.replace(/"/g, '')}" alt="" loading="lazy">`;
    }
    return `<${t}>`;
  });
  s = s
    .replace(/<p>(\s|&nbsp;|<br>)*<\/p>/gi, '')
    .replace(/(<br>\s*){3,}/gi, '<br><br>')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return s;
}

function plainText(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' '))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n');
}

// ---------- характеристики з тексту опису ----------
function extractAttrs(text, type) {
  const a = {};
  const t = text.replace(/\n/g, ' ');
  if (type === 'mattresses' || type === 'kids' || type === 'toppers') {
    if (/безпружин|беспружин/i.test(t)) a.spring = 'Безпружинний';
    else if (/пружинн|пружин(ний|ному)\s*бло|pocket|покет|bonnel|боннел|незалежн\S*\s+пружин/i.test(t)) a.spring = 'Пружинний';
    if (type === 'toppers') delete a.spring;
  }
  const th = t.replace(/\((?:допуск)?\s*\+\s*\/?\s*-?\s*\d+\s*(?:мм|см)\)/gi, ' ').replace(/\+\s*\/\s*-\s*\d+\s*(?:мм|см)/gi, ' ');
  let m = th.match(/висот\S*[^\d]{0,45}?(\d{1,2}(?:[.,]\d)?)\s*см/i);
  if (m && type !== 'protectors' && type !== 'blankets') {
    const h = parseFloat(m[1].replace(',', '.'));
    if (h >= 2 && h <= 45) a.height = h;
  }
  m = t.match(/жорсткіст\S*\s*:\s*([^;.\n]{3,50})/i);
  if (m) {
    const f = m[1].replace(/^[\s:–-]+/, '').trim();
    if (f && /м[’'`]?я?к|середн|жорстк|комфорт|тверд/i.test(f)) {
      a.firmness = f.charAt(0).toUpperCase() + f.slice(1);
      const tags = [];
      const g = f.replace(/жорсткост\S*/gi, '');
      if (/м[’'`]?я?кий|м[’'`]?як|м'кий/i.test(g)) tags.push("М'яка");
      if (/середн|комфорт/i.test(g)) tags.push('Середня');
      if (/жорстк|тверд/i.test(g)) tags.push('Жорстка');
      if (tags.length) a.firmTags = tags;
    }
  }
  m = t.match(/навантаження\S*[^\d]{0,30}?(\d{2,3})\s*кг/i);
  if (m) a.load = +m[1];
  else if (/навантаження\S*\s*:?\s*без\s+обмеж/i.test(t)) a.load = 'без обмеження';
  if (/вакуумн|у\s+рулон|в\s+рулон|скрутк/i.test(t)) a.roll = true;
  return a;
}

function detectType(name, categoryId) {
  const n = name.toLowerCase();
  if (/^(топп?ер|міні[\s-]*матра|мини[\s-]*матра)/.test(n)) return 'toppers';
  if (/^(наматра|чохол)/.test(n)) return 'protectors';
  if (/подушк/.test(n) && !/^матра/.test(n)) return 'pillows';
  if (/ковдр|одеял|плед/.test(n)) return 'blankets';
  if (categoryId === '1068' || /дитяч|детск/.test(n)) return 'kids';
  if (/^матра/.test(n)) return 'mattresses';
  return { '1062': 'protectors', '1063': 'blankets', '1064': 'pillows', '1061': 'mattresses' }[categoryId] || 'other';
}

function cleanName(name, sizeMatch) {
  let s = name;
  if (sizeMatch) s = s.replace(sizeMatch[0], ' ');
  return s.replace(/\(\s*\)/g, '').replace(/\s+[-–,]\s*$/, '').replace(/\s{2,}/g, ' ').trim();
}

function num(v) {
  const n = parseFloat(String(v || '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n) : 0;
}

// prefix — для додаткових вигрузок: додаємо до id, щоб товари різних фабрик не плуталися між собою.
// Такі вигрузки бувають без group_id, артикула чи розміру в назві — тут це враховуємо.
function parseFeed(xml, prefix = '') {
  const offers = [];
  const catNames = {};
  if (prefix) {
    for (const c of xml.matchAll(/<category\b([^>]*)>([\s\S]*?)<\/category>/g)) catNames[attrs(c[1]).id] = decodeEntities(c[2]).trim();
  }
  const re = /<offer\b([^>]*)>([\s\S]*?)<\/offer>/g;
  let m;
  while ((m = re.exec(xml))) {
    const at = attrs(m[1]);
    const body = m[2];
    offers.push({
      id: at.id,
      group: at.group_id || at.id,
      available: at.available === 'true',
      url: tagText(body, 'url'),
      price: num(tagText(body, 'price')),
      oldprice: num(tagText(body, 'oldprice')),
      categoryId: tagText(body, 'categoryId'),
      pictures: tagAll(body, 'picture'),
      sku: tagText(body, 'vendorCode'),
      vendor: tagText(body, 'vendor').replace(/\s+/g, ' ').trim(),
      name: tagText(body, 'name').replace(/\s+/g, ' ').trim(),
      description: tagText(body, 'description'),
      warranty: (body.match(/<param[^>]*name="Гарантия"[^>]*>([^<]*)<\/param>/) || [])[1] || '',
    });
    if (prefix) {
      const o = offers[offers.length - 1];
      const rawId = o.id;
      o.available = at.available !== 'false';
      o.name = tagText(body, 'name_ua').replace(/\s+/g, ' ').trim() || o.name;
      o.description = tagText(body, 'description_ua') || o.description;
      o.sku = o.sku || tagText(body, 'article') || rawId;
      if (!SIZE_RE.test(o.name)) {
        const ps = [...body.matchAll(/<param\b[^>]*name="([^"]*)"[^>]*>([\s\S]*?)<\/param>/g)];
        const sz = ps.find((x) => /розмір|размер/i.test(x[1]) && SIZE_RE.test(x[2]));
        if (sz) { const z = sz[2].match(SIZE_RE); o.name += ` ${z[1]}×${z[2]}`; }
      }
      // категорії в іншої фабрики мають свої номери — орієнтуємось на назву категорії
      o.catName = catNames[o.categoryId] || '';
      // (вигрузки з нашого ж Хорошопа мають ті самі номери — їх лишаємо)
      if (!/^https?:\/\/(www\.)?101matras\.ua\//.test(o.url)) o.categoryId = '';
      o.id = rawId && prefix + rawId;
      o.group = prefix + (at.group_id
        || crypto.createHash('sha1').update(`${o.vendor}|${cleanName(o.name, o.name.match(SIZE_RE))}`.toLowerCase()).digest('hex').slice(0, 12));
    }
  }

  const groups = new Map();
  let skippedCustom = 0;
  for (const o of offers) {
    if (!o.id || !o.price) continue;
    if (CUSTOM_RE.test(o.name)) { skippedCustom++; continue; }
    if (!groups.has(o.group)) groups.set(o.group, []);
    groups.get(o.group).push(o);
  }

  const products = [];
  const badSizes = [];
  const descriptions = {};
  const variantIndex = {};
  for (const [gid, list] of groups) {
    const first = list[0];
    const desc = list.find((o) => o.description)?.description || '';
    let type = detectType(first.name, first.categoryId);
    if (type === 'other' && first.catName) type = detectType(first.catName, '');
    const sm = first.name.match(SIZE_RE);
    const name = cleanName(first.name, sm);
    const groupPics = first.pictures;

    let variants = list.map((o) => {
      const s = o.name.match(SIZE_RE);
      const v = {
        id: o.id,
        label: s ? `${s[1]}×${s[2]}` : '',
        w: s ? +s[1] : 0,
        l: s ? +s[2] : 0,
        price: o.price,
        old: o.oldprice > o.price ? o.oldprice : 0,
        av: o.available,
        sku: o.sku,
      };
      if (o.pictures.length && o.pictures.join() !== groupPics.join()) v.pics = o.pictures;
      return v;
    });
    // однакові підписи (або без розміру) — беремо відмінну частину назви
    const counts = {};
    variants.forEach((v) => (counts[v.label] = (counts[v.label] || 0) + 1));
    const words = list.map((o) => o.name.split(' '));
    let common = 0;
    while (words.every((w) => w[common] !== undefined && w[common] === words[0][common])) common++;
    variants.forEach((v, i) => {
      if (!v.label || counts[v.label] > 1) {
        // відмінна частина назви без розміру — це «варіант» (тканина, тип кріплення, вага ковдри…)
        const rest = words[i].slice(common).join(' ').replace(SIZE_RE, ' ').replace(/\s+см\b/g, ' ').replace(/\s{2,}/g, ' ').trim();
        if (v.label) v.opt = rest || 'Стандарт';
        else v.label = rest || 'Стандарт';
      }
    });
    // явно помилкові розміри (наприклад «14×190» замість «140×190») не показуємо — їх треба виправити в Хорошопі
    const bad = variants.filter((v) => v.w && v.l >= 150 && v.w < 40);
    if (bad.length && bad.length < variants.length) {
      for (const v of bad) badSizes.push(`${name} ${v.label} (артикул ${v.sku || v.id})`);
      variants = variants.filter((v) => !bad.includes(v));
    }
    variants.sort((a, b) => a.w - b.w || a.l - b.l || a.price - b.price);
    const hasOpts = variants.some((v) => v.opt) || (variants.length > 1 && variants.every((v) => !v.w));

    const text = plainText(desc);
    const prices = variants.map((v) => v.price);
    const minPrice = Math.min(...prices);
    const cheapest = variants.find((v) => v.price === minPrice);
    const maxDisc = Math.max(0, ...variants.map((v) => (v.old ? Math.round((1 - v.price / v.old) * 100) : 0)));

    const p = {
      id: gid,
      name: hasOpts && common >= 2 ? words[0].slice(0, common).join(' ') : name,
      brand: first.vendor,
      type,
      pics: groupPics.length ? groupPics : (variants.find((v) => v.pics)?.pics || []),
      minPrice,
      maxPrice: Math.max(...prices),
      oldMin: cheapest.old || 0,
      disc: maxDisc,
      inStock: variants.some((v) => v.av),
      warranty: first.warranty,
      siteUrl: first.url,
      attrs: extractAttrs(text, type),
      variants,
    };
    if (type === 'toppers' && /кокос|kokos|coco/i.test(first.name + ' ' + text)) p.attrs.coco = true;
    products.push(p);
    descriptions[gid] = sanitizeHtml(desc);
    for (const v of variants) variantIndex[v.id] = { product: p, variant: v };
  }

  products.sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || (b.inStock - a.inStock) || b.disc - a.disc);

  const categories = TYPE_ORDER.map((id) => ({ id, name: TYPE_NAMES[id], count: products.filter((p) => p.type === id).length }))
    .filter((c) => c.count);

  if (badSizes.length) console.warn('[feed] помилкові розміри у вигрузці:', badSizes.join('; '));
  return {
    badSizes,
    products,
    descriptions,
    variantIndex,
    categories,
    stats: { offers: offers.length, models: products.length, variants: Object.keys(variantIndex).length, skippedCustom },
  };
}

// Обʼєднати кілька каталогів. Якщо артикул уже є в попередній вигрузці — другий раз його не показуємо.
function mergeCatalogs(list) {
  if (list.length === 1) return list[0];
  const out = { badSizes: [], products: [], descriptions: {}, variantIndex: {}, categories: [], duplicates: 0, stats: { offers: 0, models: 0, variants: 0, skippedCustom: 0 } };
  const seen = new Set();
  for (const c of list) {
    const own = [];
    out.badSizes.push(...c.badSizes);
    out.stats.offers += c.stats.offers;
    out.stats.skippedCustom += c.stats.skippedCustom;
    for (const p of c.products) {
      const dup = p.variants.some((v) => v.sku && seen.has(v.sku));
      if (dup) { out.duplicates++; continue; }
      out.products.push(p);
      out.descriptions[p.id] = c.descriptions[p.id];
      for (const v of p.variants) { out.variantIndex[v.id] = c.variantIndex[v.id]; if (v.sku) own.push(v.sku); }
    }
    own.forEach((x) => seen.add(x));
  }
  out.products.sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || (b.inStock - a.inStock) || b.disc - a.disc);
  out.categories = TYPE_ORDER.map((id) => ({ id, name: TYPE_NAMES[id], count: out.products.filter((p) => p.type === id).length })).filter((c) => c.count);
  out.stats.models = out.products.length;
  out.stats.variants = Object.keys(out.variantIndex).length;
  return out;
}

module.exports = { parseFeed, mergeCatalogs, sanitizeHtml, extractAttrs, TYPE_NAMES };

return module.exports; })();

// ===== keycrm.js =====
__m['keycrm'] = (function () { const module = { exports: {} }; const exports = module.exports;
// Мінімальний клієнт KeyCRM OpenAPI (https://openapi.keycrm.app/v1)
const S = __req('settings');

const BASE = process.env.KEYCRM_BASE_URL || 'https://openapi.keycrm.app/v1';

async function request(method, path, body) {
  if (!S.keycrmToken) throw new Error('KEYCRM_API_KEY не задано');
  const res = await fetch(BASE + path, {
    method,
    headers: {
      Authorization: `Bearer ${S.keycrmToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) {
    const err = new Error(`KeyCRM ${method} ${path} → ${res.status}: ${text.slice(0, 500)}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

const list = async (path) => {
  const d = await request('GET', `${path}${path.includes('?') ? '&' : '?'}limit=50`);
  return Array.isArray(d) ? d : d.data || [];
};

let cachedSourceId = null;
async function resolveSourceId() {
  if (S.keycrmSourceId) return +S.keycrmSourceId;
  if (cachedSourceId) return cachedSourceId;
  // Якщо ID не задано — шукаємо джерело з назвою «сайт / магазин / site / shop»
  const sources = await list('/order/source');
  const found = sources.find((s) => /сайт|site|магазин|shop|web/i.test(`${s.name} ${s.alias || ''}`)) || sources[0];
  cachedSourceId = found ? found.id : null;
  return cachedSourceId;
}

let lastError = null; // остання помилка KeyCRM — показуємо на сторінці /admin

async function createOrder(payload) {
  let source_id = null;
  try { source_id = await resolveSourceId(); } catch (e) { console.error('[keycrm] джерела:', e.message); }
  const body = { ...payload };
  if (source_id) body.source_id = source_id;
  try {
    const r = await request('POST', '/order', body);
    lastError = null;
    return r;
  } catch (e) {
    lastError = { at: new Date().toISOString(), message: e.message };
    // ключ невірний — повторювати немає сенсу
    if (e.status === 401 || e.status === 403) throw e;
    console.error('[keycrm] повне замовлення відхилено, пробую спрощене:', e.message);
    // Спрощене замовлення: лише покупець і товари, усе інше — в коментар менеджеру
    const sh = payload.shipping || {};
    const simple = {
      ...(source_id ? { source_id } : {}),
      source_uuid: payload.source_uuid,
      buyer: payload.buyer,
      manager_comment: [
        payload.manager_comment,
        `Отримувач: ${sh.recipient_full_name || ''} ${sh.recipient_phone || ''}`,
        sh.shipping_address_city ? `Місто: ${sh.shipping_address_city}` : '',
        sh.shipping_receive_point ? `Відділення / магазин: ${sh.shipping_receive_point}` : '',
        sh.shipping_secondary_line ? `Адреса: ${sh.shipping_secondary_line}` : '',
        payload.buyer_comment ? `Коментар покупця: ${payload.buyer_comment}` : '',
      ].filter(Boolean).join('\n'),
      products: (payload.products || []).map((p) => ({ sku: p.sku, name: p.name, price: p.price, quantity: p.quantity })),
    };
    try {
      const r = await request('POST', '/order', simple);
      lastError = { ...lastError, note: 'повне замовлення не пройшло, спрощене — пройшло' };
      return r;
    } catch (e2) {
      lastError = { at: new Date().toISOString(), message: e2.message, first: e.message };
      throw e2;
    }
  }
}

// Позначити замовлення оплаченим
async function addPayment(orderId, { amount, description }) {
  const body = {
    amount,
    status: 'paid',
    description: description || 'Оплата карткою (monobank)',
    payment_date: new Date().toISOString().replace('T', ' ').slice(0, 19),
  };
  if (S.keycrmPaymentMethodId) body.payment_method_id = +S.keycrmPaymentMethodId;
  else body.payment_method = 'monobank';
  return request('POST', `/order/${orderId}/payment`, body);
}

async function getOrder(orderId) {
  return request('GET', `/order/${orderId}?include=payments`);
}

async function appendManagerComment(orderId, line) {
  try {
    const o = await request('GET', `/order/${orderId}`);
    const prev = o.manager_comment || '';
    return request('PUT', `/order/${orderId}`, { manager_comment: `${prev}${prev ? '\n' : ''}${line}` });
  } catch (e) {
    console.error('[keycrm] comment', e.message);
  }
}

module.exports = {
  lastError: () => lastError,
  request,
  createOrder,
  addPayment,
  getOrder,
  appendManagerComment,
  listSources: () => list('/order/source'),
  listPaymentMethods: () => list('/order/payment-method'),
  listDeliveryServices: () => list('/order/delivery-service'),
};

return module.exports; })();

// ===== monobank.js =====
__m['monobank'] = (function () { const module = { exports: {} }; const exports = module.exports;
// Еквайринг monobank (plata by mono): створення рахунку та перевірка статусу.
const S = __req('settings');

const BASE = process.env.MONO_BASE_URL || 'https://api.monobank.ua';

async function call(method, path, body) {
  if (!S.monoToken) throw new Error('MONO_TOKEN не задано');
  const res = await fetch(BASE + path, {
    method,
    headers: { 'X-Token': S.monoToken, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(`monobank ${path} → ${res.status}: ${text.slice(0, 300)}`);
  return data;
}

// amount — у гривнях; monobank приймає копійки
async function createInvoice({ amount, reference, destination, redirectUrl, webHookUrl }) {
  return call('POST', '/api/merchant/invoice/create', {
    amount: Math.round(amount * 100),
    ccy: 980,
    merchantPaymInfo: { reference: String(reference), destination: destination.slice(0, 280) },
    redirectUrl,
    webHookUrl,
    validity: 60 * 60 * 24,
    paymentType: 'debit',
  });
}

// Статус перевіряємо прямо в банку — тому вебхуку не треба вірити на слово
async function invoiceStatus(invoiceId) {
  return call('GET', `/api/merchant/invoice/status?invoiceId=${encodeURIComponent(invoiceId)}`);
}

async function merchantDetails() {
  return call('GET', '/api/merchant/details');
}

module.exports = { createInvoice, invoiceStatus, merchantDetails, enabled: () => !!S.monoToken };

return module.exports; })();

// ===== monoparts.js =====
__m['monoparts'] = (function () { const module = { exports: {} }; const exports = module.exports;
// monobank «Покупка частинами» (API u2.monobank.com.ua).
// Підпис: Base64(HMAC-SHA256(тіло запиту, секрет магазину)), заголовки store-id і signature.
const S = __req('settings');
const crypto = require('crypto');

const enabled = () => !!(S.partsStoreId && S.partsSecret);
const sign = (raw) => crypto.createHmac('sha256', S.partsSecret).update(raw).digest('base64');

async function call(path, bodyObj) {
  if (!enabled()) throw new Error('PARTS_STORE_ID / PARTS_SECRET не задано');
  const raw = JSON.stringify(bodyObj);
  const res = await fetch(S.partsBaseUrl + path, {
    method: 'POST',
    headers: { 'store-id': S.partsStoreId, signature: sign(raw), 'Content-Type': 'application/json', Accept: 'application/json' },
    body: raw,
    signal: AbortSignal.timeout(25000),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const e = new Error(`Покупка частинами ${path} → ${res.status}: ${text.slice(0, 300)}`);
    e.status = res.status;
    e.data = data;
    e.traceId = res.headers.get('trace-id');
    throw e;
  }
  return data;
}

const money2 = (n) => Math.round(n * 100) / 100;

// Чи є клієнт у monobank (якщо банк не відповів — null, не заважаємо оформленню)
async function clientFound(phone) {
  try {
    const r = await call('/api/v2/client/validate', { phone });
    return typeof r.found === 'boolean' ? r.found : null;
  } catch (e) {
    console.error('[parts] validate:', e.message);
    return null;
  }
}

// products: [{name, count, price}] — price за одиницю
async function createOrder({ storeOrderId, phone, total, invoiceNumber, products, callbackUrl }) {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' }); // РРРР-ММ-ДД
  const body = {
    store_order_id: String(storeOrderId).slice(0, 64),
    client_phone: phone,
    total_sum: money2(total),
    invoice: { date: today, number: String(invoiceNumber), source: 'INTERNET' },
    available_programs: [{ available_parts_count: S.partsCounts, type: 'payment_installments' }],
    products: products.map((p) => ({ name: String(p.name).slice(0, 250), count: p.count, sum: money2(p.price) })),
  };
  if (callbackUrl) body.result_callback = callbackUrl;
  const r = await call('/api/order/create', body);
  const id = r.order_id || r.orderId || r.id;
  if (!id) throw new Error('Банк не повернув order_id: ' + JSON.stringify(r).slice(0, 200));
  return String(id);
}

const state = (orderId) => call('/api/order/state', { order_id: orderId });
const confirm = (orderId) => call('/api/order/confirm', { order_id: orderId });
const reject = (orderId) => call('/api/order/reject', { order_id: orderId });

// Перевірка підпису callback від банку (по «сирому» тілу запиту)
function verifyCallback(rawBody, signature) {
  if (!enabled() || !rawBody || !signature) return false;
  const a = Buffer.from(sign(rawBody));
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const FAIL_TEXT = {
  CLIENT_NOT_FOUND: 'Цей номер телефону не знайдено в monobank. Покупка частинами доступна лише клієнтам monobank.',
  EXCEEDED_SUM_LIMIT: 'Сума замовлення перевищує ваш ліміт Покупки частинами в monobank.',
  EXISTS_OTHER_OPEN_ORDER: 'У вас уже є інша незавершена заявка на Покупку частинами. Завершіть або скасуйте її в застосунку monobank.',
  NOT_ENOUGH_MONEY_FOR_INIT_DEBIT: 'На картці недостатньо коштів для першого платежу.',
  REJECTED_BY_CLIENT: 'Заявку відхилено в застосунку monobank.',
  PAY_PARTS_ARE_NOT_ACCEPTABLE: 'Банк не схвалив Покупку частинами для цього замовлення.',
  FRAUD_REJECTED: 'Банк не схвалив Покупку частинами для цього замовлення.',
  RESTRICTED_BY_RISKS: 'Банк не схвалив Покупку частинами для цього замовлення.',
  CLIENT_PUSH_TIMEOUT: 'Час на підтвердження в застосунку monobank минув.',
  REJECTED_BY_STORE: 'Заявку скасовано магазином.',
};
const failText = (sub) => FAIL_TEXT[sub] || 'Покупку частинами не оформлено.';

module.exports = { enabled, clientFound, createOrder, state, confirm, reject, verifyCallback, failText };

return module.exports; })();

// ===== novaposhta.js =====
__m['novaposhta'] = (function () { const module = { exports: {} }; const exports = module.exports;
// Пошук міст і відділень Нової пошти (для форми оформлення)
const S = __req('settings');

const URL = 'https://api.novaposhta.ua/v2.0/json/';
const cache = new Map();

// Пошук міст і відділень у Нової пошти працює і без ключа.
// Якщо ключ задано, але він прострочений або невірний — повторюємо запит без ключа.
let keyBroken = false;
async function call(apiKey, modelName, calledMethod, methodProperties) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey, modelName, calledMethod, methodProperties }),
    signal: AbortSignal.timeout(15000),
  });
  return res.json();
}

async function np(modelName, calledMethod, methodProperties) {
  const key = JSON.stringify([modelName, calledMethod, methodProperties]);
  const hit = cache.get(key);
  if (hit && hit.t > Date.now() - 6 * 3600e3) return hit.v;
  const useKey = S.npApiKey && !keyBroken ? S.npApiKey : '';
  let d = await call(useKey, modelName, calledMethod, methodProperties);
  if (!d.success && useKey && (d.errors || []).some((e) => /api key/i.test(e))) {
    keyBroken = true;
    console.error('[НП] ключ не працює (' + d.errors.join('; ') + ') — шукаю без ключа');
    d = await call('', modelName, calledMethod, methodProperties);
  }
  if (!d.success) throw new Error(`НП ${calledMethod}: ${(d.errors || []).join('; ')}`);
  if (cache.size > 2000) cache.clear();
  cache.set(key, { t: Date.now(), v: d.data });
  return d.data;
}

async function searchCities(q) {
  const data = await np('Address', 'searchSettlements', { CityName: q, Limit: '20', Page: '1' });
  const list = (data[0] && data[0].Addresses) || [];
  return list
    .filter((a) => a.Warehouses > 0 && a.DeliveryCity)
    .map((a) => ({ ref: a.DeliveryCity, name: a.Present }));
}

async function warehouses(cityRef, q = '') {
  const data = await np('Address', 'getWarehouses', { CityRef: cityRef, FindByString: q, Limit: '60', Page: '1', Language: 'UA' });
  return data.map((w) => ({
    ref: w.Ref,
    name: w.Description,
    postomat: /поштомат/i.test(w.CategoryOfWarehouse === 'Postomat' ? 'поштомат' : w.Description),
    maxKg: +w.PlaceMaxWeightAllowed || +w.TotalMaxWeightAllowed || 0,
  }));
}

module.exports = { searchCities, warehouses, enabled: () => process.env.NP_SEARCH !== 'off', keyBroken: () => keyBroken };

return module.exports; })();

// ===== файли сайту =====
const __ASSETS = {"index.html":"<!doctype html>\n<html lang=\"uk\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>101matras</title>\n<!--META-->\n<meta name=\"theme-color\" content=\"#573D79\">\n<link rel=\"icon\" href=\"/favicon.svg\" type=\"image/svg+xml\">\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Onest:wght@400;500;600&display=swap\" rel=\"stylesheet\">\n<link rel=\"stylesheet\" href=\"/styles.css?v=20261218\">\n</head>\n<body>\n<a class=\"skip\" href=\"#app\">Перейти до вмісту</a>\n<header class=\"top\">\n  <div class=\"top-in wrap\">\n    <a href=\"/\" class=\"logo\" data-link aria-label=\"101matras — на головну\"><span class=\"logo-num\">101</span>matras</a>\n    <form class=\"search\" role=\"search\" data-search>\n      <label class=\"sr\" for=\"q\">Пошук товарів</label>\n      <input id=\"q\" name=\"q\" type=\"search\" placeholder=\"Пошук: матрац, топер, бренд…\" autocomplete=\"off\">\n      <button type=\"submit\" aria-label=\"Шукати\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"m20 20-4.2-4.2\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg></button>\n    </form>\n    <a class=\"top-phone\" data-top-phone hidden>\n      <svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z\"/></svg>\n      <span class=\"top-phone-txt\"><b data-top-phone-num></b><small>щодня 10:00–20:00</small></span>\n    </a>\n    <a href=\"/cart\" class=\"cart-btn\" data-link aria-label=\"Кошик\">\n      <svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-hidden=\"true\"><path d=\"M3 4h2l2.2 11h11l2-8H7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"9\" cy=\"19.5\" r=\"1.5\" fill=\"currentColor\"/><circle cx=\"17\" cy=\"19.5\" r=\"1.5\" fill=\"currentColor\"/></svg>\n      <span class=\"cart-label\">Кошик</span>\n      <span class=\"cart-count\" data-cart-count hidden>0</span>\n    </a>\n  </div>\n  <nav class=\"cats wrap\" aria-label=\"Категорії\" data-cats></nav>\n</header>\n<main id=\"app\" tabindex=\"-1\"><div class=\"loading wrap\">Завантажуємо каталог…</div></main>\n<footer class=\"foot\">\n  <div class=\"wrap foot-in\" data-footer></div>\n</footer>\n<div class=\"toast\" role=\"status\" aria-live=\"polite\" data-toast></div>\n<script src=\"/app.js?v=20261218\"></script>\n</body>\n</html>\n","app.js":"/* 101matras — вітрина: каталог, товар, кошик, оформлення замовлення. Без збірки, чистий JS. */\n(() => {\n  'use strict';\n\n  const DEMO = !!window.__DEMO__; // режим попереднього перегляду (без сервера)\n  const $ = (s, el = document) => el.querySelector(s);\n  const $$ = (s, el = document) => [...el.querySelectorAll(s)];\n  let app = $('#app');\n  function resetApp() { const n = app.cloneNode(false); app.replaceWith(n); app = n; }\n  const esc = (s) => String(s ?? '').replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const money = (n) => `${Math.round(n).toLocaleString('uk-UA').replace(/,/g, ' ')} грн`;\n  // Фото через сервер: стиснений WebP потрібної ширини. Якщо щось піде не так — показуємо оригінал.\n  const pic = (u, w = 480) => (!u || DEMO || !/^https?:\\/\\//.test(u) ? u : `/img?w=${w}&u=${encodeURIComponent(u)}`);\n  const imgTag = (u, w, alt = '', lazy = true) => (u ? `<img src=\"${esc(pic(u, w))}\" data-orig=\"${esc(u)}\" alt=\"${esc(alt)}\"${lazy ? ' loading=\"lazy\"' : ''} decoding=\"async\">` : '');\n  document.addEventListener('error', (e) => {\n    const t = e.target;\n    if (t && t.tagName === 'IMG' && t.dataset.orig && t.src.indexOf('/img?') !== -1) t.src = t.dataset.orig;\n  }, true);\n  document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG') t.classList.add('ok'); }, true);\n  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };\n\n  const state = { config: { stores: [], payOnline: false, npSearch: false, phone: '' }, products: [], byId: {}, variants: {}, categories: [], brands: [], descCache: {} };\n\n  // ------------------------------------------------------------------ API\n  async function api(path, opts = {}) {\n    if (DEMO) return demoApi(path, opts);\n    const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });\n    const data = await res.json().catch(() => ({}));\n    if (!res.ok) throw Object.assign(new Error(data.error || 'Помилка зʼєднання'), { data, status: res.status });\n    return data;\n  }\n  function demoApi(path, opts) {\n    const D = window.__DEMO__;\n    if (path === '/api/config') return Promise.resolve(D.config);\n    if (path === '/api/catalog') return Promise.resolve(D.catalog);\n    if (path.startsWith('/api/product/')) {\n      const id = path.split('/').pop();\n      const p = D.catalog.products.find((x) => x.id === id);\n      return Promise.resolve({ ...p, description: D.desc[id] || '' });\n    }\n    if (path === '/api/order') {\n      return new Promise((r) => setTimeout(() => r({ ok: true, ref: 'DEMO1', number: 'ДЕМО', total: JSON.parse(opts.body).items.reduce((s, it) => s + state.variants[it.id].v.price * it.qty, 0), payUrl: null }), 600));\n    }\n    if (path.startsWith('/api/order/')) return Promise.resolve({ found: true, number: 'ДЕМО', paid: false, pay: 'cod' });\n    if (path.startsWith('/api/np/cities')) {\n      const q = decodeURIComponent(path.split('q=')[1] || '').toLowerCase();\n      return Promise.resolve(['Київ', 'Харків', 'Львів', 'Івано-Франківськ', 'Одеса', 'Дніпро'].filter((c) => c.toLowerCase().startsWith(q)).map((c, i) => ({ ref: 'c' + i, name: `м. ${c}` })));\n    }\n    if (path.startsWith('/api/np/warehouses')) return Promise.resolve([1, 2, 3, 4, 5].map((n) => ({ ref: 'w' + n, name: `Відділення №${n}: вул. Центральна, ${n * 7}` })));\n    return Promise.reject(new Error('demo'));\n  }\n\n  // ------------------------------------------------------------------ Кошик\n  const CART_KEY = 'cart101';\n  const store = {\n    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },\n    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },\n  };\n  let cart = store.get(CART_KEY, []);\n  let memCart = null;\n  const getCart = () => memCart || cart;\n  function saveCart(c) { cart = c; memCart = c; store.set(CART_KEY, c); updateCartBadge(); }\n  function addToCart(id, qty = 1) {\n    const c = getCart().slice();\n    const line = c.find((l) => l.id === id);\n    if (line) line.qty = Math.min(20, line.qty + qty); else c.push({ id, qty });\n    saveCart(c);\n  }\n  function cartLines() {\n    return getCart().map((l) => ({ ...l, ...state.variants[l.id] })).filter((l) => l.v);\n  }\n  function updateCartBadge() {\n    const n = cartLines().reduce((s, l) => s + l.qty, 0);\n    const b = $('[data-cart-count]');\n    b.textContent = n;\n    b.hidden = !n;\n  }\n\n  // ------------------------------------------------------------------ Схема ліжка\n  function bedSvg(w, l, size = 34) {\n    if (!w || !l) return '';\n    const max = 220;\n    const bw = Math.max(9, (w / max) * size * 0.95);\n    const bh = Math.max(14, (l / max) * size);\n    const x = (size - bw) / 2;\n    const y = (size - bh) / 2;\n    const pills = w >= 120 ? 2 : 1;\n    const pw = pills === 2 ? (bw - 6) / 2 : Math.min(bw - 4, 12);\n    let p = '';\n    for (let i = 0; i < pills; i++) {\n      const px = pills === 2 ? x + 2 + i * (pw + 2) : x + (bw - pw) / 2;\n      p += `<rect class=\"pillow\" x=\"${px.toFixed(1)}\" y=\"${(y + 2).toFixed(1)}\" width=\"${pw.toFixed(1)}\" height=\"${Math.max(2.5, bh * 0.12).toFixed(1)}\" rx=\"1\"/>`;\n    }\n    return `<svg class=\"bed\" width=\"${size}\" height=\"${size}\" viewBox=\"0 0 ${size} ${size}\" aria-hidden=\"true\"><rect class=\"frame\" x=\"${x.toFixed(1)}\" y=\"${y.toFixed(1)}\" width=\"${bw.toFixed(1)}\" height=\"${bh.toFixed(1)}\" rx=\"2\"/>${p}</svg>`;\n  }\n\n  // ------------------------------------------------------------------ Роутер\n  const routes = [];\n  const route = (re, fn) => routes.push([re, fn]);\n  function currentPath() {\n    if (DEMO) { const h = location.hash.slice(1) || '/'; return h; }\n    return location.pathname + location.search;\n  }\n  function navigate(url, replace = false) {\n    if (DEMO) { if (replace) history.replaceState(null, '', '#' + url); else location.hash = url; if (replace) render(); return; }\n    if (replace) history.replaceState(null, '', url); else history.pushState(null, '', url);\n    render();\n  }\n  function render() {\n    const full = currentPath();\n    const [path, qs] = full.split('?');\n    const params = new URLSearchParams(qs || '');\n    resetApp();\n    syncFab(path);\n    for (const [re, fn] of routes) {\n      const m = path.match(re);\n      if (m) { fn(m, params); break; }\n    }\n    $$('.cats a').forEach((a) => {\n      const href = a.getAttribute('href').replace(/^#/, '');\n      a.toggleAttribute('aria-current', href === path || (href !== '/' && path.startsWith(href + '/')));\n      if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');\n    });\n  }\n  const href = (u) => (DEMO ? '#' + u : u);\n  document.addEventListener('click', (e) => {\n    const a = e.target.closest('a[data-link]');\n    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;\n    e.preventDefault();\n    navigate(a.getAttribute('href').replace(/^#/, ''));\n    window.scrollTo(0, 0);\n  });\n  window.addEventListener(DEMO ? 'hashchange' : 'popstate', render);\n\n  function setTitle(t) { document.title = t ? `${t} — 101matras` : '101matras — матраци, топери, подушки, ковдри'; }\n  function toast(html) {\n    const t = $('[data-toast]');\n    t.innerHTML = html;\n    t.classList.add('show');\n    clearTimeout(toast.t);\n    toast.t = setTimeout(() => t.classList.remove('show'), 3800);\n  }\n\n  // ------------------------------------------------------------------ Картка товару\n  const FREE_SHIP = true; // доставка Новою поштою у відділення / поштомат — безкоштовна\n  // Коротка жорсткість для картки: «Середня», «Вище середньої», «Різна з боків»…\n  function firmShort(p) {\n    const t = p.attrs.firmTags || [];\n    if (!t.length) return '';\n    const m = t.includes(\"М'яка\"), s = t.includes('Середня'), h = t.includes('Жорстка');\n    if (m && h) return 'Різна з боків';\n    if (s && h) return 'Вище середньої';\n    if (m && s) return 'Нижче середньої';\n    return h ? 'Жорстка' : m ? \"М'яка\" : 'Середня';\n  }\n  function cardSpecs(p) {\n    if (!['mattresses', 'kids', 'toppers'].includes(p.type)) return '';\n    const sp = [];\n    if (p.attrs.height) sp.push(['Висота', `${String(p.attrs.height).replace('.', ',')} см`]);\n    const f = firmShort(p);\n    if (f) sp.push(['Жорсткість', f]);\n    const wm = String(p.warranty || '').match(/\\d+/);\n    if (wm) sp.push(['Гарантія', `${wm[0]} міс.`]);\n    else if (p.attrs.spring && sp.length < 3) sp.push(['Тип', p.attrs.spring === 'Безпружинний' ? 'Без пружин' : 'Пружинний']);\n    if (!sp.length) return '';\n    return `<span class=\"card-specs\">${sp.slice(0, 3).map(([k, v]) => `<span><small>${k}</small>${esc(v)}</span>`).join('')}</span>`;\n  }\n  function cardHtml(p, sizeSet) {\n    let vs = p.variants;\n    if (sizeSet && sizeSet.size) vs = vs.filter((v) => sizeSet.has(v.label));\n    const min = Math.min(...vs.map((v) => v.price));\n    const cheapest = vs.find((v) => v.price === min);\n    const old = cheapest.old;\n    const inStock = vs.some((v) => v.av);\n    const one = sizeSet && sizeSet.size === 1;\n    const sizeCount = new Set(p.variants.map((v) => v.label)).size;\n    const meta = one ? `Розмір ${esc(cheapest.label)}` : sizeCount > 1 ? `${sizeCount} ${plural(sizeCount, 'розмір', 'розміри', 'розмірів')}` : '';\n    const url = `/p/${p.id}${one ? '?v=' + cheapest.id : ''}`;\n    const disc = old ? Math.round((1 - min / old) * 100) : 0;\n    return `<a class=\"card\" href=\"${href(url)}\" data-link>\n      <div class=\"card-img\">${imgTag(p.pics[0], 480, p.name)}${disc >= 5 ? `<span class=\"badge\">−${disc}%</span>` : ''}</div>\n      <div class=\"card-body\">\n        <span class=\"card-brand\">${esc(p.brand)}</span>\n        <span class=\"card-name\">${esc(p.name)}</span>\n        <span class=\"card-meta\">${meta}${meta ? ' · ' : ''}<span class=\"stock${inStock ? ' in' : ''}\">${inStock ? 'В наявності' : 'Під замовлення'}</span></span>\n        ${cardSpecs(p)}\n        <span class=\"price${old ? ' sale' : ''}\"><b>${one || vs.length === 1 ? '' : 'від '}${money(min)}</b>${old ? `<s>${money(old)}</s>` : ''}</span>\n        ${FREE_SHIP ? '<span class=\"card-ship\"><svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"M2 6h12v10H2zM14 10h4l3 3v3h-7\"/><circle cx=\"6\" cy=\"17.5\" r=\"1.8\" fill=\"#fff\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"17\" cy=\"17.5\" r=\"1.8\" fill=\"#fff\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>Безкоштовна доставка</span>' : ''}\n      </div></a>`;\n  }\n\n  // ------------------------------------------------------------------ Головна\n  const POPULAR_SIZES = ['70×190', '80×190', '80×200', '90×190', '90×200', '120×200', '140×190', '140×200', '160×190', '160×200', '180×200', '200×200'];\n  function sizeStats(type) {\n    const m = {};\n    for (const p of state.products) {\n      if (type && p.type !== type) continue;\n      for (const v of p.variants) if (v.w) { (m[v.label] ||= { label: v.label, w: v.w, l: v.l, min: Infinity, n: 0 }); m[v.label].min = Math.min(m[v.label].min, v.price); m[v.label].n++; }\n    }\n    return m;\n  }\n\n  route(/^\\/$/, () => {\n    setTitle('');\n    const cats = state.categories;\n    const sale = state.products.filter((p) => p.disc >= 10).sort((a, b) => b.disc - a.disc).slice(0, 8);\n    const stock = state.products.filter((p) => p.inStock && p.type === 'mattresses').slice(0, 8);\n    let heroType = 'mattresses';\n    app.innerHTML = `\n      <section class=\"hero\"><div class=\"wrap hero-in\">\n        <div>\n          <h1>Матрац під розмір вашого ліжка</h1>\n          <p>${state.products.length} ${plural(state.products.length, 'модель', 'моделі', 'моделей')} матраців, топерів і постільного від українських та європейських виробників. Доставка Новою поштою по всій Україні.</p>\n        </div>\n        <div class=\"hero-pick\">\n          <h2>Який розмір вашого ліжка?</h2>\n          <p class=\"hint\">Оберіть — покажемо все, що підходить, з ціною саме за цей розмір</p>\n          <div class=\"hero-types\" role=\"group\" aria-label=\"Що шукаєте\">\n            ${['mattresses', 'toppers', 'protectors'].filter((t) => cats.some((c) => c.id === t)).map((t) => `<button class=\"chip\" data-ht=\"${t}\" aria-pressed=\"${t === heroType}\">${esc(cats.find((c) => c.id === t).name)}</button>`).join('')}\n          </div>\n          <div class=\"hero-beds\" data-hero-beds></div>\n        </div>\n      </div></section>\n      <div class=\"wrap\">\n        ${helpHomeHtml()}\n        <section class=\"section\">\n          <div class=\"section-head\"><h2>Категорії</h2></div>\n          <div class=\"tiles\">${cats.map((c) => {\n            const p = state.products.find((x) => x.type === c.id && x.pics[0]);\n            return `<a class=\"tile\" href=\"${href('/c/' + c.id)}\" data-link>${p ? imgTag(p.pics[0], 320) : ''}<b>${esc(c.name)}</b><span>${c.count} ${plural(c.count, 'модель', 'моделі', 'моделей')}</span></a>`;\n          }).join('')}</div>\n        </section>\n        ${sale.length ? `<section class=\"section\"><div class=\"section-head\"><h2>Зі знижкою</h2><a href=\"${href('/sale')}\" data-link>Усі знижки</a></div><div class=\"grid wide\">${sale.map((p) => cardHtml(p)).join('')}</div></section>` : ''}\n        ${stock.length ? `<section class=\"section\"><div class=\"section-head\"><h2>Матраци в наявності</h2><a href=\"${href('/c/mattresses?stock=1')}\" data-link>Дивитись усі</a></div><div class=\"grid wide\">${stock.map((p) => cardHtml(p)).join('')}</div></section>` : ''}\n        ${factsHtml()}\n      </div>`;\n    const drawBeds = () => {\n      const st = sizeStats(heroType);\n      const list = POPULAR_SIZES.filter((s) => st[s]).map((s) => st[s]);\n      $('[data-hero-beds]').innerHTML = list.map((s) => `<a class=\"size\" href=\"${href(`/c/${heroType}?size=${encodeURIComponent(s.label)}`)}\" data-link>${bedSvg(s.w, s.l, 40)}<span>${s.label}</span><span class=\"sz-price\">від ${money(s.min)}</span></a>`).join('');\n    };\n    drawBeds();\n    $$('[data-ht]').forEach((b) => b.addEventListener('click', () => {\n      heroType = b.dataset.ht;\n      $$('[data-ht]').forEach((x) => x.setAttribute('aria-pressed', x === b));\n      drawBeds();\n    }));\n  });\n\n  function factsHtml() {\n    const st = state.config.stores;\n    return `<section class=\"facts\">\n      <div><h3>Безкоштовна доставка по Україні</h3><p>Новою поштою у відділення або поштомат — безкоштовно. Курʼєром до дверей — ${money(state.config.courierPrice || 700)}. Матраци в рулоні вміщаються навіть у ліфт.</p></div>\n      <div><h3>Оплата</h3><p>${state.config.payParts ? `Покупка частинами monobank — до ${state.config.partsMax || 8} платежів без переплат. ` : ''}${state.config.payOnline ? 'Карткою онлайн, Apple Pay / Google Pay, ' : ''}${state.config.payOnline ? 'або' : 'Оплата'} при отриманні на пошті. У магазині — готівкою чи карткою.</p></div>\n      <div><h3>Можна полежати перед покупкою</h3><p>${st.length} ${plural(st.length, 'магазин', 'магазини', 'магазинів')}: ${esc(st.join('; '))}. Самовивіз — безкоштовно.</p></div>\n    </section>`;\n  }\n\n  // ------------------------------------------------------------------ Каталог\n  const SORTS = { pop: 'Спочатку популярні', cheap: 'Спочатку дешевші', exp: 'Спочатку дорожчі', disc: 'Найбільша знижка' };\n  const HEIGHTS = [['low', 'до 10 см', (h) => h < 10], ['mid', '10–20 см', (h) => h >= 10 && h <= 20], ['high', 'понад 20 см', (h) => h > 20]];\n\n  function readFilters(params) {\n    const set = (k) => new Set(params.getAll(k).flatMap((x) => x.split(',')).filter(Boolean));\n    return {\n      size: set('size'), brand: set('brand'), spring: set('spring'), firm: set('firm'), height: set('height'),\n      stock: params.get('stock') === '1', min: +params.get('min') || 0, max: +params.get('max') || 0,\n      sort: SORTS[params.get('sort')] ? params.get('sort') : 'pop', q: (params.get('q') || '').trim(),\n    };\n  }\n  function filtersToQs(f) {\n    const p = new URLSearchParams();\n    if (f.q) p.set('q', f.q);\n    for (const k of ['size', 'brand', 'spring', 'firm', 'height']) if (f[k].size) p.set(k, [...f[k]].join(','));\n    if (f.stock) p.set('stock', '1');\n    if (f.min) p.set('min', f.min);\n    if (f.max) p.set('max', f.max);\n    if (f.sort !== 'pop') p.set('sort', f.sort);\n    const s = p.toString();\n    return s ? '?' + s : '';\n  }\n  function matchProduct(p, f, skip) {\n    let vs = p.variants;\n    if (f.size.size && skip !== 'size') { vs = vs.filter((v) => f.size.has(v.label)); if (!vs.length) return null; }\n    if (f.stock) { vs = vs.filter((v) => v.av); if (!vs.length) return null; }\n    if (f.brand.size && skip !== 'brand' && !f.brand.has(p.brand)) return null;\n    if (f.spring.size && skip !== 'spring' && !f.spring.has(p.attrs.spring)) return null;\n    if (f.firm.size && skip !== 'firm' && !(p.attrs.firmTags || []).some((t) => f.firm.has(t))) return null;\n    if (f.height.size && skip !== 'height' && !HEIGHTS.some(([k, , fn]) => f.height.has(k) && p.attrs.height && fn(p.attrs.height))) return null;\n    const price = Math.min(...vs.map((v) => v.price));\n    if (f.min && price < f.min) return null;\n    if (f.max && price > f.max) return null;\n    if (f.q) {\n      const hay = `${p.name} ${p.brand}`.toLowerCase();\n      if (!f.q.toLowerCase().split(/\\s+/).every((w) => hay.includes(w))) return null;\n    }\n    return { p, price, disc: Math.max(0, ...vs.map((v) => (v.old ? 1 - v.price / v.old : 0))) };\n  }\n\n  function catalogPage(base, params, opts) {\n    const f = readFilters(params);\n    const pool = opts.pool;\n    const results = pool.map((p) => matchProduct(p, f)).filter(Boolean);\n    if (f.sort === 'cheap') results.sort((a, b) => a.price - b.price);\n    else if (f.sort === 'exp') results.sort((a, b) => b.price - a.price);\n    else if (f.sort === 'disc') results.sort((a, b) => b.disc - a.disc);\n    setTitle(opts.title);\n\n    const count = (key, val, test) => pool.filter((p) => matchProduct(p, f, key) && test(p)).length;\n    const sizeSt = {};\n    pool.forEach((p) => p.variants.forEach((v) => { if (v.w) sizeSt[v.label] ||= v; }));\n    const sizeList = Object.values(sizeSt).sort((a, b) => a.w - b.w || a.l - b.l);\n    const brands = [...new Set(pool.map((p) => p.brand))].sort((a, b) => a.localeCompare(b));\n    const springs = [...new Set(pool.map((p) => p.attrs.spring).filter(Boolean))];\n    const firms = [\"М'яка\", 'Середня', 'Жорстка'].filter((t) => pool.some((p) => (p.attrs.firmTags || []).includes(t)));\n    const heights = HEIGHTS.filter(([, , fn]) => pool.some((p) => p.attrs.height && fn(p.attrs.height)));\n\n    const checks = (key, items, label = (x) => x, val = (x) => x, test) => items.map((it) => {\n      const v = val(it);\n      const n = count(key, v, (p) => test(p, v));\n      return `<label class=\"check\"><input type=\"checkbox\" data-f=\"${key}\" value=\"${esc(v)}\" ${f[key].has(v) ? 'checked' : ''}>${esc(label(it))}<small>${n}</small></label>`;\n    }).join('');\n\n    const filtersHtml = `\n      ${sizeList.length > 1 ? `<div class=\"fgroup\"><h3>Розмір</h3><div class=\"sizes\">${sizeList.map((v) => `<button type=\"button\" class=\"size\" data-size=\"${esc(v.label)}\" aria-pressed=\"${f.size.has(v.label)}\">${bedSvg(v.w, v.l, 28)}<span>${esc(v.label)}</span></button>`).join('')}</div></div>` : ''}\n      <div class=\"fgroup\"><h3>Ціна, грн</h3><div class=\"range\"><input type=\"number\" inputmode=\"numeric\" placeholder=\"від\" data-min value=\"${f.min || ''}\" aria-label=\"Ціна від\"><span>–</span><input type=\"number\" inputmode=\"numeric\" placeholder=\"до\" data-max value=\"${f.max || ''}\" aria-label=\"Ціна до\"></div></div>\n      <div class=\"fgroup\"><label class=\"check\"><input type=\"checkbox\" data-stock ${f.stock ? 'checked' : ''}>Тільки в наявності</label></div>\n      ${springs.length > 1 ? `<div class=\"fgroup\"><h3>Тип</h3>${checks('spring', springs, (x) => x, (x) => x, (p, v) => p.attrs.spring === v)}</div>` : ''}\n      ${firms.length > 1 ? `<div class=\"fgroup\"><h3>Жорсткість</h3>${checks('firm', firms, (x) => x, (x) => x, (p, v) => (p.attrs.firmTags || []).includes(v))}</div>` : ''}\n      ${heights.length > 1 ? `<div class=\"fgroup\"><h3>Висота</h3>${checks('height', heights, (x) => x[1], (x) => x[0], (p, v) => { const h = HEIGHTS.find((x) => x[0] === v); return p.attrs.height && h[2](p.attrs.height); })}</div>` : ''}\n      ${brands.length > 1 ? `<div class=\"fgroup\"><h3>Бренд</h3>${checks('brand', brands, (x) => x, (x) => x, (p, v) => p.brand === v)}</div>` : ''}`;\n\n    const pills = [];\n    f.size.forEach((v) => pills.push(['size', v, v]));\n    f.brand.forEach((v) => pills.push(['brand', v, v]));\n    f.spring.forEach((v) => pills.push(['spring', v, v]));\n    f.firm.forEach((v) => pills.push(['firm', v, `Жорсткість: ${v.toLowerCase()}`]));\n    f.height.forEach((v) => pills.push(['height', v, `Висота ${HEIGHTS.find((h) => h[0] === v)?.[1] || v}`]));\n    if (f.stock) pills.push(['stock', '1', 'В наявності']);\n    if (f.min || f.max) pills.push(['price', '', `Ціна ${f.min || 0}–${f.max || '…'} грн`]);\n    if (f.q && opts.showQuery) pills.push(['q', f.q, `«${f.q}»`]);\n\n    const LIMIT_STEP = 24;\n    let limit = LIMIT_STEP;\n    app.innerHTML = `<div class=\"wrap\">\n      <div class=\"page-head\"><div class=\"crumbs\"><a href=\"${href('/')}\" data-link>Головна</a> / ${esc(opts.title)}</div><h1>${esc(opts.heading || opts.title)}</h1></div>\n      <div class=\"catalog\">\n        <aside class=\"filters\" aria-label=\"Фільтри\">${filtersHtml}</aside>\n        <div>\n          <div class=\"toolbar\">\n            <span class=\"count\">${results.length} ${plural(results.length, 'товар', 'товари', 'товарів')}</span>\n            <button class=\"btn btn-ghost filters-open\" type=\"button\" data-open-filters>Фільтри${pills.length ? ` (${pills.length})` : ''}</button>\n            <label class=\"sr\" for=\"sort\">Сортування</label>\n            <select id=\"sort\" data-sort>${Object.entries(SORTS).map(([k, v]) => `<option value=\"${k}\" ${f.sort === k ? 'selected' : ''}>${v}</option>`).join('')}</select>\n          </div>\n          ${pills.length ? `<div class=\"active-filters\">${pills.map(([k, v, t]) => `<button class=\"pill\" data-rm=\"${k}\" data-v=\"${esc(v)}\">${esc(t)}</button>`).join('')}${pills.length > 1 ? '<button class=\"link-btn\" data-clear>Скинути все</button>' : ''}</div>` : ''}\n          <div class=\"grid\" data-grid></div>\n          <div style=\"text-align:center;margin-top:28px\" data-more-wrap></div>\n          ${results.length ? '' : `<div class=\"empty\"><h2>Нічого не знайшли</h2><p class=\"muted\">Приберіть частину фільтрів або спробуйте інший розмір.</p>${pills.length ? '<button class=\"btn btn-ghost\" data-clear>Скинути фільтри</button>' : ''}</div>`}\n        </div>\n      </div></div>\n      <dialog class=\"sheet\" data-sheet><div class=\"sheet-in\"><div class=\"sheet-head\"><h2>Фільтри</h2><button class=\"x-btn\" data-close aria-label=\"Закрити\">✕</button></div><div class=\"sheet-body\">${filtersHtml}</div><div class=\"sheet-foot\"><button class=\"btn btn-primary btn-block\" data-close>Показати ${results.length} ${plural(results.length, 'товар', 'товари', 'товарів')}</button></div></div></dialog>`;\n\n    const grid = $('[data-grid]');\n    const drawGrid = () => {\n      grid.innerHTML = results.slice(0, limit).map((r) => cardHtml(r.p, f.size)).join('');\n      const left = results.length - limit;\n      $('[data-more-wrap]').innerHTML = left > 0 ? `<button class=\"btn btn-ghost\" data-more>Показати ще ${Math.min(left, LIMIT_STEP)}</button>` : '';\n    };\n    drawGrid();\n\n    const go = (nf) => navigate(base + filtersToQs(nf), true);\n    const clone = () => ({ ...f, size: new Set(f.size), brand: new Set(f.brand), spring: new Set(f.spring), firm: new Set(f.firm), height: new Set(f.height) });\n    const sheet = $('[data-sheet]');\n    const reopen = sheet.open;\n    app.addEventListener('click', function onClick(e) {\n      const t = e.target;\n      if (t.closest('[data-more]')) { limit += LIMIT_STEP; drawGrid(); return; }\n      const sz = t.closest('[data-size]');\n      if (sz) { const nf = clone(); nf.size.has(sz.dataset.size) ? nf.size.delete(sz.dataset.size) : nf.size.add(sz.dataset.size); keepSheet(); return go(nf); }\n      const rm = t.closest('[data-rm]');\n      if (rm) {\n        const nf = clone(); const k = rm.dataset.rm;\n        if (k === 'stock') nf.stock = false; else if (k === 'price') { nf.min = 0; nf.max = 0; } else if (k === 'q') nf.q = ''; else nf[k].delete(rm.dataset.v);\n        return go(nf);\n      }\n      if (t.closest('[data-clear]')) return go({ ...readFilters(new URLSearchParams()), sort: f.sort, q: opts.showQuery ? '' : f.q });\n      if (t.closest('[data-open-filters]')) { sheet.showModal(); return; }\n      if (t.closest('[data-close]')) { sheet.close(); return; }\n    }, { once: false });\n    app.addEventListener('change', (e) => {\n      const t = e.target;\n      const nf = clone();\n      if (t.dataset.f) { t.checked ? nf[t.dataset.f].add(t.value) : nf[t.dataset.f].delete(t.value); keepSheet(); return go(nf); }\n      if (t.matches('[data-stock]')) { nf.stock = t.checked; keepSheet(); return go(nf); }\n      if (t.matches('[data-sort]')) { nf.sort = t.value; return go(nf); }\n      if (t.matches('[data-min],[data-max]')) {\n        const box = t.closest('.range');\n        nf.min = Math.max(0, +$('[data-min]', box).value || 0);\n        nf.max = Math.max(0, +$('[data-max]', box).value || 0);\n        keepSheet();\n        return go(nf);\n      }\n    });\n    if (window.__keepSheet && window.matchMedia('(max-width: 959px)').matches) { sheet.showModal(); }\n    window.__keepSheet = false;\n    function keepSheet() { window.__keepSheet = sheet.open; }\n    void reopen;\n  }\n\n  route(/^\\/c\\/([a-z]+)$/, (m, params) => {\n    const cat = state.categories.find((c) => c.id === m[1]);\n    if (!cat) return notFound();\n    catalogPage(`/c/${cat.id}`, params, { title: cat.name, pool: state.products.filter((p) => p.type === cat.id) });\n    const promo = promoHtml(cat.id === 'kids' ? 'mattresses' : cat.id);\n    if (promo) $('.page-head')?.insertAdjacentHTML('beforeend', promo);\n  });\n  route(/^\\/sale$/, (m, params) => {\n    catalogPage('/sale', params, { title: 'Знижки', pool: state.products.filter((p) => p.disc > 0) });\n  });\n  route(/^\\/search$/, (m, params) => {\n    const q = (params.get('q') || '').trim();\n    $('#q').value = q;\n    catalogPage('/search', params, { title: 'Пошук', heading: q ? `Пошук: «${q}»` : 'Пошук', pool: state.products, showQuery: true });\n  });\n\n  // ------------------------------------------------------------------ Товар\n  route(/^\\/p\\/([\\w-]+)$/, async (m, params) => {\n    const p = state.byId[m[1]];\n    if (!p) return notFound();\n    setTitle(p.name);\n    const opts = [...new Set(p.variants.map((v) => v.opt).filter(Boolean))];\n    let v = p.variants.find((x) => x.id === params.get('v')) || p.variants.find((x) => x.av) || p.variants[0];\n    let qty = 1;\n    const catName = state.categories.find((c) => c.id === p.type)?.name || 'Каталог';\n\n    const specs = [];\n    if (p.attrs.spring) specs.push(['Тип', p.attrs.spring]);\n    if (p.attrs.firmness) specs.push(['Жорсткість', p.attrs.firmness]);\n    if (p.attrs.height) specs.push(['Висота', `${String(p.attrs.height).replace('.', ',')} см`]);\n    if (p.attrs.load) specs.push(['Навантаження на спальне місце', typeof p.attrs.load === 'number' ? `до ${p.attrs.load} кг` : p.attrs.load]);\n    if (p.attrs.roll) specs.push(['Упаковка', 'Вакуумна, скручений у рулон']);\n    if (p.warranty) specs.push(['Гарантія', p.warranty.replace('мес.', 'міс.')]);\n    specs.push(['Бренд', p.brand]);\n\n    app.innerHTML = `<div class=\"wrap\">\n      <div class=\"page-head\" style=\"padding-bottom:6px\"><div class=\"crumbs\"><a href=\"${href('/')}\" data-link>Головна</a> / <a href=\"${href('/c/' + p.type)}\" data-link>${esc(catName)}</a></div></div>\n      <div class=\"product\">\n        <div class=\"gallery\" data-gallery></div>\n        <div class=\"p-info\">\n          <div class=\"p-brand\">${esc(p.brand)}</div>\n          <h1>${esc(p.name)}</h1>\n          ${opts.length > 1 ? `<div class=\"p-block\"><h2>Варіант</h2><div class=\"opts\" role=\"radiogroup\" aria-label=\"Варіант\" data-opts></div></div>` : ''}\n          <div class=\"p-block\" data-size-block><h2>Розмір</h2><div class=\"sizes\" role=\"radiogroup\" aria-label=\"Розмір\" data-sizes></div></div>\n          <div class=\"buy\" data-buy></div>\n          ${askHtml(p)}\n          ${specs.length ? `<div class=\"p-block\"><h2>Характеристики</h2><table class=\"specs\">${specs.map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`).join('')}</table></div>` : ''}\n        </div>\n      </div>\n      <section class=\"desc\" data-desc></section>\n    </div>`;\n\n    const drawGallery = () => {\n      const pics = (v.pics && v.pics.length ? v.pics : p.pics).slice(0, 12);\n      $('[data-gallery]').innerHTML = `<div class=\"g-main\" data-gmain>${pics.map((u, i) => imgTag(u, 960, `${p.name}${i ? ', фото ' + (i + 1) : ''}`, i > 0)).join('')}</div>\n        ${pics.length > 1 ? `<div class=\"g-thumbs\">${pics.map((u, i) => `<button type=\"button\" data-thumb=\"${i}\" aria-label=\"Фото ${i + 1}\" aria-current=\"${i === 0}\">${imgTag(u, 160)}</button>`).join('')}</div>` : ''}`;\n      const main = $('[data-gmain]');\n      $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {\n        main.scrollTo({ left: main.clientWidth * +b.dataset.thumb, behavior: 'smooth' });\n      }));\n      main.addEventListener('scroll', () => {\n        const i = Math.round(main.scrollLeft / main.clientWidth);\n        $$('[data-thumb]').forEach((b) => b.setAttribute('aria-current', +b.dataset.thumb === i));\n      }, { passive: true });\n    };\n    let galleryKey = '';\n    const draw = () => {\n      const curOpt = v.opt;\n      const pool = opts.length > 1 ? p.variants.filter((x) => x.opt === curOpt) : p.variants;\n      if (opts.length > 1) {\n        $('[data-opts]').innerHTML = opts.map((o) => `<button type=\"button\" class=\"opt\" role=\"radio\" aria-checked=\"${o === curOpt}\" data-opt=\"${esc(o)}\">${esc(o)}</button>`).join('');\n      }\n      const showSizes = pool.length > 1 || (pool[0] && pool[0].w);\n      $('[data-size-block]').hidden = !showSizes || (pool.length === 1 && !pool[0].w);\n      $('[data-sizes]').innerHTML = pool.map((x) => `<button type=\"button\" class=\"size${x.av ? '' : ' out'}\" role=\"radio\" aria-checked=\"${x.id === v.id}\" data-vid=\"${x.id}\">${bedSvg(x.w, x.l, 32)}<span>${esc(x.label)}</span><span class=\"sz-price\">${money(x.price)}</span></button>`).join('');\n      const disc = v.old ? Math.round((1 - v.price / v.old) * 100) : 0;\n      $('[data-buy]').innerHTML = `\n        <div class=\"price${v.old ? ' sale' : ''}\"><b>${money(v.price)}</b>${v.old ? `<s>${money(v.old)}</s> <span class=\"badge\" style=\"position:static\">−${disc}%</span>` : ''}</div>\n        <div class=\"p-row\"><span class=\"stock${v.av ? ' in' : ''}\">${v.av ? 'В наявності' : 'Під замовлення — термін уточнить менеджер'}</span>${v.label && v.label !== 'Стандарт' ? `<span class=\"muted\">Розмір ${esc(v.label)}${v.opt ? ', ' + esc(v.opt) : ''}</span>` : ''}</div>\n        <div class=\"buy-actions\">\n          <div class=\"qty\" aria-label=\"Кількість\"><button type=\"button\" data-q=\"-1\" aria-label=\"Менше\">−</button><input type=\"number\" min=\"1\" max=\"20\" value=\"${qty}\" data-qty aria-label=\"Кількість\"><button type=\"button\" data-q=\"1\" aria-label=\"Більше\">+</button></div>\n          <button class=\"btn btn-primary\" data-add>Додати в кошик</button>\n          <button class=\"btn btn-teal\" data-buynow>Купити зараз</button>\n        </div>\n        <p class=\"note\">Безкоштовна доставка Новою поштою у відділення або самовивіз з магазину. Оплата ${state.config.payOnline ? 'карткою онлайн або ' : ''}при отриманні.</p>`;\n      const key = (v.pics || p.pics).join();\n      if (key !== galleryKey) { galleryKey = key; drawGallery(); }\n    };\n    draw();\n\n    app.addEventListener('click', (e) => {\n      const t = e.target;\n      const o = t.closest('[data-opt]');\n      if (o) {\n        const same = p.variants.filter((x) => x.opt === o.dataset.opt);\n        v = same.find((x) => x.label === v.label) || same.find((x) => x.av) || same[0];\n        draw(); syncUrl(); return;\n      }\n      const s = t.closest('[data-vid]');\n      if (s) { v = p.variants.find((x) => x.id === s.dataset.vid); draw(); syncUrl(); return; }\n      const q = t.closest('[data-q]');\n      if (q) { qty = Math.max(1, Math.min(20, qty + +q.dataset.q)); $('[data-qty]').value = qty; return; }\n      if (t.closest('[data-add]')) {\n        addToCart(v.id, qty);\n        toast(`Додано в кошик: ${esc(p.name)} ${esc(v.label)} <a href=\"${href('/cart')}\" data-link>Відкрити кошик</a>`);\n        return;\n      }\n      if (t.closest('[data-buynow]')) { addToCart(v.id, qty); navigate('/checkout'); window.scrollTo(0, 0); }\n    });\n    app.addEventListener('change', (e) => {\n      if (e.target.matches('[data-qty]')) { qty = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)); e.target.value = qty; }\n    });\n    const syncUrl = () => { if (!DEMO) history.replaceState(null, '', `/p/${p.id}?v=${v.id}`); };\n\n    // опис\n    try {\n      const full = state.descCache[p.id] || (state.descCache[p.id] = await api(`/api/product/${p.id}`));\n      if (full.description) $('[data-desc]').innerHTML = `<h2>Опис</h2><div class=\"desc-body\">${full.description}</div>`;\n    } catch {}\n  });\n\n  // ------------------------------------------------------------------ Кошик\n  route(/^\\/cart$/, () => {\n    setTitle('Кошик');\n    const draw = () => {\n      const lines = cartLines();\n      const total = lines.reduce((s, l) => s + l.v.price * l.qty, 0);\n      const n = lines.reduce((s, l) => s + l.qty, 0);\n      if (!lines.length) {\n        app.innerHTML = `<div class=\"wrap\"><div class=\"page-head\"><h1>Кошик</h1></div><div class=\"empty\"><h2>У кошику поки порожньо</h2><p class=\"muted\">Почніть з розміру вашого ліжка — так простіше знайти потрібне.</p><a class=\"btn btn-primary\" href=\"${href('/')}\" data-link>Обрати матрац</a></div></div>`;\n        return;\n      }\n      app.innerHTML = `<div class=\"wrap\"><div class=\"page-head\"><h1>Кошик</h1></div>\n        <div class=\"two\"><ul class=\"lines\">${lines.map((l) => `<li class=\"line\">\n          <a class=\"line-img\" href=\"${href(`/p/${l.p.id}?v=${l.v.id}`)}\" data-link>${imgTag((l.v.pics || l.p.pics)[0], 160, '', false)}</a>\n          <div><a class=\"line-name\" href=\"${href(`/p/${l.p.id}?v=${l.v.id}`)}\" data-link>${esc(l.p.name)}</a>\n            <div class=\"line-sub\">${l.v.label !== 'Стандарт' ? 'Розмір ' + esc(l.v.label) : ''}${l.v.opt ? ', ' + esc(l.v.opt) : ''} · ${money(l.v.price)} · <span class=\"stock${l.v.av ? ' in' : ''}\">${l.v.av ? 'В наявності' : 'Під замовлення'}</span></div>\n            <div class=\"line-bottom\">\n              <div class=\"qty\"><button type=\"button\" data-cq=\"-1\" data-id=\"${l.id}\" aria-label=\"Менше\">−</button><input type=\"number\" value=\"${l.qty}\" min=\"1\" max=\"20\" data-cqty=\"${l.id}\" aria-label=\"Кількість\"><button type=\"button\" data-cq=\"1\" data-id=\"${l.id}\" aria-label=\"Більше\">+</button></div>\n              <button class=\"link-btn\" data-del=\"${l.id}\">Видалити</button>\n              <span class=\"line-sum\">${money(l.v.price * l.qty)}</span>\n            </div></div></li>`).join('')}</ul>\n          <aside class=\"summary\"><h2>Разом</h2>\n            <div class=\"sum-row\"><span>${n} ${plural(n, 'товар', 'товари', 'товарів')}</span><span>${money(total)}</span></div>\n            <div class=\"sum-row\"><span>Доставка Новою поштою</span><span>безкоштовно</span></div>\n            <div class=\"sum-row sum-total\"><span>До сплати</span><span>${money(total)}</span></div>\n            <a class=\"btn btn-primary btn-block\" style=\"margin-top:16px\" href=\"${href('/checkout')}\" data-link>Оформити замовлення</a>\n          </aside></div></div>`;\n    };\n    draw();\n    const setQty = (id, q) => { saveCart(getCart().map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(20, q)) } : l))); draw(); };\n    app.addEventListener('click', (e) => {\n      const b = e.target.closest('[data-cq]');\n      if (b) { const l = getCart().find((x) => x.id === b.dataset.id); if (l) setQty(l.id, l.qty + +b.dataset.cq); return; }\n      const d = e.target.closest('[data-del]');\n      if (d) { saveCart(getCart().filter((l) => l.id !== d.dataset.del)); draw(); }\n    });\n    app.addEventListener('change', (e) => { if (e.target.dataset.cqty) setQty(e.target.dataset.cqty, parseInt(e.target.value, 10) || 1); });\n  });\n\n  // ------------------------------------------------------------------ Оформлення\n  function combo(input, { load, onPick, minLen = 2, empty = 'Нічого не знайдено' }) {\n    const box = input.closest('.combo');\n    const list = document.createElement('ul');\n    list.className = 'combo-list';\n    list.setAttribute('role', 'listbox');\n    list.hidden = true;\n    box.appendChild(list);\n    input.setAttribute('role', 'combobox');\n    input.setAttribute('aria-autocomplete', 'list');\n    input.setAttribute('aria-expanded', 'false');\n    let items = [], active = -1, timer, seq = 0;\n    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };\n    const show = () => {\n      list.innerHTML = items.length ? items.map((it, i) => `<li role=\"option\" data-i=\"${i}\" aria-selected=\"${i === active}\">${esc(it.name)}</li>`).join('') : `<li class=\"none\">${empty}</li>`;\n      list.hidden = false;\n      input.setAttribute('aria-expanded', 'true');\n    };\n    const pick = (i) => { const it = items[i]; if (!it) return; input.value = it.name; close(); onPick(it); };\n    input.addEventListener('input', () => {\n      onPick(null);\n      clearTimeout(timer);\n      const q = input.value.trim();\n      if (q.length < minLen) { close(); return; }\n      timer = setTimeout(async () => {\n        const my = ++seq;\n        try { const r = await load(q); if (my !== seq) return; items = r; active = -1; show(); } catch { close(); }\n      }, 250);\n    });\n    input.addEventListener('focus', async () => { if (minLen === 0) { items = await load(input.value.trim()).catch(() => []); active = -1; show(); } });\n    input.addEventListener('keydown', (e) => {\n      if (list.hidden) return;\n      if (e.key === 'ArrowDown') { active = Math.min(items.length - 1, active + 1); show(); e.preventDefault(); }\n      else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); show(); e.preventDefault(); }\n      else if (e.key === 'Enter' && active >= 0) { pick(active); e.preventDefault(); }\n      else if (e.key === 'Escape') close();\n    });\n    list.addEventListener('mousedown', (e) => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); pick(+li.dataset.i); } });\n    input.addEventListener('blur', () => setTimeout(close, 150));\n    return { reset() { items = []; close(); } };\n  }\n\n  route(/^\\/checkout$/, () => {\n    setTitle('Оформлення замовлення');\n    const lines = cartLines();\n    if (!lines.length) { navigate('/cart', true); return; }\n    const cfg = state.config;\n    const total = lines.reduce((s, l) => s + l.v.price * l.qty, 0);\n    const saved = store.get('buyer101', {});\n    const hasOut = lines.some((l) => !l.v.av);\n\n    app.innerHTML = `<div class=\"wrap\"><div class=\"page-head\"><div class=\"crumbs\"><a href=\"${href('/cart')}\" data-link>Кошик</a> / Оформлення</div><h1>Оформлення замовлення</h1></div>\n      <form class=\"two form\" novalidate data-form>\n        <div>\n          <h2>Контакти</h2>\n          <div class=\"fields cols\">\n            <div class=\"field\"><label for=\"ln\">Прізвище</label><input id=\"ln\" name=\"lastName\" autocomplete=\"family-name\" required value=\"${esc(saved.lastName || '')}\"></div>\n            <div class=\"field\"><label for=\"fn\">Імʼя</label><input id=\"fn\" name=\"firstName\" autocomplete=\"given-name\" required value=\"${esc(saved.firstName || '')}\"></div>\n            <div class=\"field\"><label for=\"ph\">Телефон</label><input id=\"ph\" name=\"phone\" type=\"tel\" inputmode=\"tel\" autocomplete=\"tel\" placeholder=\"+380 __ ___ __ __\" required value=\"${esc(saved.phone || '')}\"></div>\n            <div class=\"field\"><label for=\"em\">Email <span class=\"muted\">(необовʼязково)</span></label><input id=\"em\" name=\"email\" type=\"email\" autocomplete=\"email\" value=\"${esc(saved.email || '')}\"></div>\n          </div>\n          <input name=\"website\" tabindex=\"-1\" autocomplete=\"off\" style=\"position:absolute;left:-9999px\" aria-hidden=\"true\">\n\n          <h2>Доставка</h2>\n          <div class=\"choices\">\n            <label class=\"choice\"><input type=\"radio\" name=\"dm\" value=\"np\" checked><span><b>Нова пошта — відділення або поштомат</b><small>Безкоштовно. Великі матраци — у вантажне відділення.</small></span></label>\n            <label class=\"choice\"><input type=\"radio\" name=\"dm\" value=\"np_courier\"><span><b>Курʼєр Нової пошти до дверей</b><small>${money(cfg.courierPrice || 700)}</small></span></label>\n            <label class=\"choice\"><input type=\"radio\" name=\"dm\" value=\"pickup\"><span><b>Самовивіз з магазину</b><small>Безкоштовно</small></span></label>\n          </div>\n          <div class=\"fields\" style=\"margin-top:14px\" data-np>\n            <div class=\"field combo\"><label for=\"city\">Місто</label><input id=\"city\" autocomplete=\"off\" placeholder=\"Почніть вводити назву\" value=\"${esc(saved.cityName || '')}\"></div>\n            <div class=\"field combo\" data-wh-field><label for=\"wh\">Відділення або поштомат</label><input id=\"wh\" autocomplete=\"off\" placeholder=\"${cfg.npSearch ? 'Номер або вулиця' : 'Наприклад: Відділення №12'}\"></div>\n            <div class=\"field\" data-addr-field hidden><label for=\"addr\">Адреса: вулиця, будинок, квартира</label><input id=\"addr\" autocomplete=\"street-address\"></div>\n          </div>\n          <div class=\"fields\" style=\"margin-top:14px\" data-pickup hidden>\n            <div class=\"field\"><label for=\"st\">Магазин</label><select id=\"st\">${cfg.stores.map((s) => `<option>${esc(s)}</option>`).join('')}</select></div>\n          </div>\n\n          <h2>Оплата</h2>\n          <div class=\"choices\" data-pay></div>\n\n          <h2>Коментар</h2>\n          <div class=\"field\"><label for=\"cm\" class=\"sr\">Коментар до замовлення</label><textarea id=\"cm\" rows=\"3\" placeholder=\"Наприклад, зручний час для дзвінка\"></textarea></div>\n        </div>\n        <aside class=\"summary\"><h2>Ваше замовлення</h2>\n          <ul class=\"sum-items\">${lines.map((l) => `<li><span>${esc(l.p.name)}${l.v.label !== 'Стандарт' ? ' ' + esc(l.v.label) : ''}${l.v.opt ? ', ' + esc(l.v.opt) : ''} × ${l.qty}</span><span>${money(l.v.price * l.qty)}</span></li>`).join('')}</ul>\n          <div class=\"sum-row\"><span>Доставка</span><span data-ship>безкоштовно</span></div>\n          <div class=\"sum-row sum-total\"><span>До сплати</span><span data-total>${money(total)}</span></div>\n          ${hasOut ? '<p class=\"note\">Частина товарів під замовлення — менеджер підтвердить термін після дзвінка.</p>' : ''}\n          <button class=\"btn btn-primary btn-block\" style=\"margin-top:16px\" type=\"submit\" data-submit>Підтвердити замовлення</button>\n          <div class=\"form-error\" data-err hidden></div>\n          <p class=\"agree\">Після оформлення менеджер звʼяжеться з вами для підтвердження.</p>\n        </aside>\n      </form></div>`;\n\n    const form = $('[data-form]');\n    let city = saved.cityRef ? { ref: saved.cityRef, name: saved.cityName } : null;\n    let wh = null;\n    const cityIn = $('#city'), whIn = $('#wh');\n    if (cfg.npSearch) {\n      combo(cityIn, { load: (q) => api(`/api/np/cities?q=${encodeURIComponent(q)}`), onPick: (it) => { city = it; if (!it) { wh = null; whIn.value = ''; } else whIn.focus(); } });\n      combo(whIn, { minLen: 0, empty: 'Спочатку оберіть місто', load: (q) => (city ? api(`/api/np/warehouses?city=${city.ref}&q=${encodeURIComponent(q)}`) : Promise.resolve([])), onPick: (it) => { wh = it; } });\n    }\n\n    const drawPay = () => {\n      const dm = form.dm.value;\n      const opts = [];\n      const shipNow = dm === 'np_courier' ? (cfg.courierPrice || 700) : 0;\n      if (cfg.payParts && total + shipNow >= (cfg.partsMinSum || 0)) {\n        const n = cfg.partsMax || 8;\n        opts.push(['parts', `Покупка частинами monobank — до ${n} платежів`, `Без переплат: від ${money(Math.ceil((total + shipNow) / n))} на місяць. Підтвердження в застосунку monobank, потрібна картка monobank`]);\n      }\n      if (cfg.payOnline) opts.push(['online', 'Карткою онлайн', 'Visa, Mastercard, Apple Pay, Google Pay — через monobank']);\n      if (dm === 'pickup') opts.push(['store', 'Оплата в магазині', 'Готівкою або карткою при отриманні']);\n      else opts.push(['cod', 'Накладений платіж', 'Оплата при отриманні на пошті (+ комісія Нової пошти за переказ)']);\n      const cur = form.pay?.value;\n      $('[data-pay]').innerHTML = opts.map(([v, t, s], i) => `<label class=\"choice\"><input type=\"radio\" name=\"pay\" value=\"${v}\" ${(cur ? cur === v : i === 0) ? 'checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`).join('');\n      if (!form.pay.value || ![...$$('[name=pay]')].some((r) => r.checked)) $$('[name=pay]')[0].checked = true;\n      const ship = form.dm.value === 'np_courier' ? (cfg.courierPrice || 700) : 0;\n      $('[data-ship]').textContent = ship ? money(ship) : 'безкоштовно';\n      $('[data-total]').textContent = money(total + ship);\n      $('[data-submit]').textContent = form.pay.value === 'online' ? `Перейти до оплати ${money(total + ship)}` : form.pay.value === 'parts' ? 'Оформити покупку частинами' : 'Підтвердити замовлення';\n    };\n    const drawDelivery = () => {\n      const dm = form.dm.value;\n      $('[data-np]').hidden = dm === 'pickup';\n      $('[data-pickup]').hidden = dm !== 'pickup';\n      $('[data-wh-field]').hidden = dm !== 'np';\n      $('[data-addr-field]').hidden = dm !== 'np_courier';\n      drawPay();\n    };\n    drawDelivery();\n    form.addEventListener('change', (e) => { if (e.target.name === 'dm') drawDelivery(); if (e.target.name === 'pay') drawPay(); });\n\n    const err = $('[data-err]');\n    const fieldErr = (input, msg) => {\n      const f = input.closest('.field');\n      f.classList.add('invalid');\n      let m = $('.err', f);\n      if (!m) { m = document.createElement('div'); m.className = 'err'; f.appendChild(m); }\n      m.textContent = msg;\n    };\n    form.addEventListener('input', (e) => { const f = e.target.closest('.field'); if (f) { f.classList.remove('invalid'); $('.err', f)?.remove(); } });\n\n    form.addEventListener('submit', async (e) => {\n      e.preventDefault();\n      err.hidden = true;\n      $$('.field.invalid', form).forEach((f) => { f.classList.remove('invalid'); $('.err', f)?.remove(); });\n      const dm = form.dm.value;\n      const v = { lastName: form.lastName.value.trim(), firstName: form.firstName.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim() };\n      const bad = [];\n      if (!v.lastName) bad.push([form.lastName, 'Вкажіть прізвище']);\n      if (!v.firstName) bad.push([form.firstName, 'Вкажіть імʼя']);\n      if (v.phone.replace(/\\D/g, '').length < 9) bad.push([form.phone, form.pay.value === 'parts' ? 'Вкажіть номер, на який відкрито картку monobank' : 'Вкажіть номер телефону, наприклад 067 123 45 67']);\n      if (v.email && !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v.email)) bad.push([form.email, 'Перевірте email']);\n      const cityName = cfg.npSearch ? city?.name : cityIn.value.trim();\n      if (dm !== 'pickup' && !cityName) bad.push([cityIn, cfg.npSearch ? 'Оберіть місто зі списку' : 'Вкажіть місто']);\n      const whName = cfg.npSearch ? wh?.name : whIn.value.trim();\n      if (dm === 'np' && !whName) bad.push([whIn, cfg.npSearch ? 'Оберіть відділення зі списку' : 'Вкажіть відділення']);\n      if (dm === 'np_courier' && !$('#addr').value.trim()) bad.push([$('#addr'), 'Вкажіть адресу']);\n      if (bad.length) { bad.forEach(([i, m]) => fieldErr(i, m)); bad[0][0].focus(); return; }\n\n      store.set('buyer101', { ...v, cityName: cityName || '', cityRef: city?.ref || '' });\n      const btn = $('[data-submit]');\n      btn.disabled = true;\n      const label = btn.textContent;\n      btn.textContent = 'Оформлюємо…';\n      try {\n        const r = await api('/api/order', {\n          method: 'POST',\n          body: JSON.stringify({\n            items: getCart().map((l) => ({ id: l.id, qty: l.qty })),\n            customer: v,\n            delivery: { method: dm, cityName, cityRef: city?.ref, warehouseName: whName, warehouseRef: wh?.ref, address: $('#addr').value.trim(), store: $('#st').value },\n            payment: form.pay.value,\n            comment: $('#cm').value.trim(),\n            website: form.website.value,\n          }),\n        });\n        store.set('lastOrder101', { ref: r.ref, number: r.number, total: r.total, pay: form.pay.value });\n        saveCart([]);\n        if (r.payUrl) { location.href = r.payUrl; return; }\n        if (r.partsError) toast(esc(r.partsError));\n        navigate(`/order/${r.ref}`);\n        window.scrollTo(0, 0);\n      } catch (ex) {\n        err.textContent = ex.message || 'Не вдалося оформити замовлення';\n        err.hidden = false;\n        btn.disabled = false;\n        btn.textContent = label;\n        if (ex.data && ex.data.staleId) { saveCart(getCart().filter((l) => l.id !== String(ex.data.staleId))); }\n      }\n    });\n  });\n\n  // ------------------------------------------------------------------ Дякуємо\n  route(/^\\/order\\/([\\w]+)$/, async (m) => {\n    setTitle('Замовлення оформлено');\n    const last = store.get('lastOrder101', {});\n    const ref = m[1];\n    let timer = null;\n    const showParts = (o) => {\n      const num = o.number || last.number || ref;\n      const p = o.parts || {};\n      const ok = o.paid || p.state === 'SUCCESS';\n      const fail = p.state === 'FAIL';\n      const waitStore = p.sub === 'WAITING_FOR_STORE_CONFIRM';\n      const icon = ok\n        ? '<div class=\"mark\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m5 12.5 4.5 4.5L19 7.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></div>'\n        : `<div class=\"mark\" style=\"background:${fail ? '#c0392b' : '#111'}\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">${fail ? '<path d=\"M7 7l10 10M17 7 7 17\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>' : '<rect x=\"7\" y=\"3\" width=\"10\" height=\"18\" rx=\"2.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"17.5\" r=\"1.2\" fill=\"#fff\"/>'}</svg></div>`;\n      const title = ok ? 'Покупку частинами оформлено, дякуємо!' : fail ? 'Покупку частинами не оформлено' : waitStore ? 'Заявку погоджено, дякуємо!' : 'Підтвердіть покупку в застосунку monobank';\n      const text = ok ? 'Банк підтвердив Покупку частинами. Менеджер звʼяжеться з вами щодо відправки' + cfgPhone() + '.'\n        : fail ? `${esc(p.error || '')} Замовлення збережено — можна спробувати ще раз або обрати інший спосіб оплати${cfgPhone()}.`\n        : waitStore ? 'Менеджер звʼяжеться з вами щодо відправки' + cfgPhone() + '.'\n        : `Ми надіслали заявку на номер <b>${esc(p.phone || '')}</b>. Відкрийте застосунок monobank — там зʼявиться повідомлення. Оберіть кількість платежів і підтвердьте. Ця сторінка оновиться сама.`;\n      app.innerHTML = `<div class=\"wrap\"><div class=\"done\">${icon}\n        <h1>${title}</h1>\n        <p>Номер замовлення: <span class=\"num\">${esc(num)}</span> · Сума: ${money(o.total || last.total || 0)}</p>\n        <p class=\"muted\">${text}</p>\n        ${!ok && !fail && !waitStore ? '<p class=\"muted\" style=\"margin-top:12px\">⏳ Чекаємо на підтвердження…</p>' : ''}\n        ${fail ? `<div style=\"margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap\"><button class=\"btn btn-primary\" data-parts-retry>Спробувати ще раз</button>${o.payOnline ? '<button class=\"btn btn-ghost\" data-repay>Оплатити карткою</button>' : ''}</div>` : ''}\n        <p style=\"margin-top:28px\"><a class=\"btn btn-ghost\" href=\"${href('/')}\" data-link>Повернутися до каталогу</a></p>\n      </div></div>`;\n      $('[data-parts-retry]')?.addEventListener('click', async (e) => {\n        e.target.disabled = true;\n        try { await api(`/api/order/${ref}/parts`, { method: 'POST' }); poll(); } catch (ex) { toast(esc(ex.message)); e.target.disabled = false; }\n      });\n      $('[data-repay]')?.addEventListener('click', async (e) => {\n        e.target.disabled = true;\n        try { const r = await api(`/api/order/${ref}/pay`, { method: 'POST' }); location.href = r.payUrl; } catch (ex) { toast(esc(ex.message)); e.target.disabled = false; }\n      });\n      return !ok && !fail && !waitStore;\n    };\n    const poll = async () => {\n      clearTimeout(timer);\n      if (!location.pathname.endsWith('/order/' + ref)) return;\n      try {\n        const o = await api(`/api/order/${ref}`);\n        if (!o.found) return;\n        if (o.parts) { if (showParts(o)) timer = setTimeout(poll, 4000); }\n        else show(o);\n      } catch { timer = setTimeout(poll, 8000); }\n    };\n    const show = (o) => {\n      const num = o.number || last.number || ref;\n      const paid = o.paid;\n      const pendingPay = (o.pay || last.pay) === 'online' && !paid;\n      app.innerHTML = `<div class=\"wrap\"><div class=\"done\">\n        <div class=\"mark\"><svg width=\"30\" height=\"30\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m5 12.5 4.5 4.5L19 7.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></div>\n        <h1>${paid ? 'Оплату отримано, дякуємо!' : 'Дякуємо, замовлення прийнято'}</h1>\n        <p>Номер замовлення: <span class=\"num\">${esc(num)}</span></p>\n        <p class=\"muted\">${paid ? 'Ми вже бачимо оплату. ' : ''}Менеджер звʼяжеться з вами найближчим часом, щоб підтвердити деталі${cfgPhone()}.</p>\n        ${pendingPay ? `<div class=\"form-error\" style=\"background:var(--lav);color:var(--ink)\">Оплата ще не надійшла. Якщо ви закрили сторінку банку, можна оплатити ще раз.<div style=\"margin-top:12px\"><button class=\"btn btn-primary\" data-repay>Оплатити замовлення</button></div></div>` : ''}\n        <p style=\"margin-top:28px\"><a class=\"btn btn-ghost\" href=\"${href('/')}\" data-link>Повернутися до каталогу</a></p>\n      </div></div>`;\n      $('[data-repay]')?.addEventListener('click', async (e) => {\n        e.target.disabled = true;\n        try { const r = await api(`/api/order/${ref}/pay`, { method: 'POST' }); location.href = r.payUrl; } catch (ex) { toast(esc(ex.message)); e.target.disabled = false; }\n      });\n    };\n    if (last.pay === 'parts' && last.ref === ref) showParts({ parts: {} });\n    else show({});\n    poll();\n  });\n  const cfgPhone = () => (state.config.phone ? `. Телефон магазину: <a href=\"tel:${esc(state.config.phone.replace(/[^\\d+]/g, ''))}\">${esc(state.config.phone)}</a>` : '');\n\n  // ================================================================== Допомога: консультант, Viber, дзвінок, підбір\n  const ICONS = {\n    tg: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M21.4 4.3 2.9 11.4c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM9.8 14.6l-.4 3.9-1.4-4.6 10.4-6.6-8.6 7.3Z\"/></svg>',\n    viber: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 2C6.9 2 3 5.4 3 10.2c0 2.6 1.2 4.9 3.2 6.4v3.9l3.4-2c.8.2 1.6.3 2.4.3 5.1 0 9-3.4 9-8.6S17.1 2 12 2Zm0 2c4 0 7 2.6 7 6.2S16 16.4 12 16.4c-.8 0-1.6-.1-2.3-.3l-.5-.2-1.8 1v-2.1l-.4-.3C5.4 13.3 5 11.8 5 10.2 5 6.6 8 4 12 4Z\"/></svg>',\n    phone: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z\"/></svg>',\n    ig: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"17.3\" cy=\"6.7\" r=\"1.1\" fill=\"currentColor\"/></svg>',\n    bed: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M3 18V8m0 6h18v4M3 12h18a0 0 0 0 1 0 0v2M6 12V9.5A1.5 1.5 0 0 1 7.5 8h3A1.5 1.5 0 0 1 12 9.5V12\"/></svg>',\n    layers: '<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"m12 4 9 4.5-9 4.5-9-4.5L12 4Zm-9 8 9 4.5 9-4.5M3 15.5 12 20l9-4.5\"/></svg>',\n    chat: '<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"M4 5h16v11H9l-5 4V5Z\"/><path stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M8 9.5h8M8 12.5h5\"/></svg>',\n  };\n  const contacts = () => {\n    const h = state.config.help || {};\n    const phone = state.config.phone || '';\n    const list = [];\n    if (h.tg) list.push({ k: 'tg', url: `https://t.me/${h.tg}?start=site`, title: 'Консультант у Telegram', sub: 'Відповідає одразу, цілодобово. Допоможе обрати й оформити' });\n    if (h.viber) list.push({ k: 'viber', url: `viber://chat?number=%2B${h.viber.replace(/\\D/g, '')}`, title: 'Написати у Viber', sub: 'Менеджер магазину' });\n    if (phone) list.push({ k: 'phone', url: `tel:${phone.replace(/[^\\d+]/g, '')}`, title: `Подзвонити ${phone}`, sub: 'Щодня з 10:00 до 20:00' });\n    if (h.instagram) list.push({ k: 'ig', url: h.instagram, title: 'Instagram', sub: 'Фото, відео, акції' });\n    return list;\n  };\n  const contactRow = (c) => `<a class=\"help-item help-${c.k}\" href=\"${esc(c.url)}\" ${c.k === 'phone' || c.k === 'viber' ? '' : 'target=\"_blank\" rel=\"noopener\"'}><span class=\"help-ic\">${ICONS[c.k]}</span><span><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span></a>`;\n  const toolRows = () => `\n    <a class=\"help-item\" href=\"${href('/pidbir')}\" data-link data-help-close><span class=\"help-ic help-violet\">${ICONS.bed}</span><span><b>Підібрати матрац за 1 хвилину</b><small>7 простих питань — покажемо, що підходить саме вам</small></span></a>\n    <a class=\"help-item\" href=\"${href('/pidbir-topera')}\" data-link data-help-close><span class=\"help-ic help-violet\">${ICONS.layers}</span><span><b>Підібрати топер</b><small>Вкажіть розмір — покажемо 3 варіанти за ціною</small></span></a>`;\n\n  function drawHelp() {\n    document.body.insertAdjacentHTML('beforeend', `\n      <button class=\"fab\" type=\"button\" data-help-open aria-label=\"Допомога з вибором\"><span class=\"fab-ic\">${ICONS.chat}</span><span class=\"fab-t\">Допомога</span></button>\n      <dialog class=\"sheet help-sheet\" data-help><div class=\"sheet-in\">\n        <div class=\"sheet-head\"><h2>Допоможемо з вибором</h2><button class=\"x-btn\" data-help-close aria-label=\"Закрити\">✕</button></div>\n        <div class=\"sheet-body\">\n          <h3 class=\"help-h\">Підібрати самостійно</h3>${toolRows()}\n          <h3 class=\"help-h\">Запитати людину або бота</h3>${contacts().map(contactRow).join('')}\n        </div>\n      </div></dialog>`);\n    const dlg = $('[data-help]');\n    $('[data-help-open]').addEventListener('click', () => dlg.showModal());\n    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-help-close]')) dlg.close(); });\n  }\n  const syncFab = (path) => { const f = $('[data-help-open]'); if (f) f.hidden = /^\\/(checkout|order\\/)/.test(path); };\n\n  // Блок «Є питання?» на сторінці товару\n  function askHtml(p) {\n    const list = contacts().filter((c) => c.k !== 'ig');\n    if (!list.length) return '';\n    const isMat = p.type === 'mattresses' || p.type === 'kids';\n    return `<div class=\"ask\">\n      <div class=\"ask-t\"><b>Сумніваєтесь, чи підійде?</b><span>Запитайте — підкажемо жорсткість і розмір${isMat ? ' або <a href=\"' + href('/pidbir') + '\" data-link>пройдіть підбір матраца</a>' : p.type === 'toppers' ? ' або <a href=\"' + href('/pidbir-topera') + '\" data-link>підберіть топер за розміром</a>' : ''}.</span></div>\n      <div class=\"ask-btns\">${list.map((c) => `<a class=\"ask-btn help-${c.k}\" href=\"${esc(c.url)}\" ${c.k === 'tg' ? 'target=\"_blank\" rel=\"noopener\"' : ''}>${ICONS[c.k]}<span>${c.k === 'tg' ? 'Telegram' : c.k === 'viber' ? 'Viber' : 'Подзвонити'}</span></a>`).join('')}</div>\n    </div>`;\n  }\n\n  // Банер підбору над каталогом\n  function promoHtml(type) {\n    if (type === 'mattresses') return `<a class=\"promo\" href=\"${href('/pidbir')}\" data-link><span class=\"help-ic help-violet\">${ICONS.bed}</span><span><b>Не знаєте, який матрац обрати?</b><small>Дайте відповідь на 7 питань — покажемо найкращі варіанти під вашу вагу, сон і бюджет</small></span><span class=\"promo-go\">Підібрати →</span></a>`;\n    if (type === 'toppers') return `<a class=\"promo\" href=\"${href('/pidbir-topera')}\" data-link><span class=\"help-ic help-violet\">${ICONS.layers}</span><span><b>Підберемо топер за 10 секунд</b><small>Вкажіть розмір дивана чи матраца — покажемо економ, оптимальний і преміум варіант</small></span><span class=\"promo-go\">Підібрати →</span></a>`;\n    return '';\n  }\n\n  // Блок на головній\n  function helpHomeHtml() {\n    const tg = contacts().find((c) => c.k === 'tg');\n    return `<section class=\"section\"><div class=\"section-head\"><h2>Не знаєте, що обрати?</h2></div>\n      <div class=\"helpers\">\n        <a class=\"helper\" href=\"${href('/pidbir')}\" data-link><span class=\"help-ic help-violet\">${ICONS.bed}</span><b>Підбір матраца</b><span>7 питань про вагу, сон і бюджет — і готова добірка з ціною під ваш розмір</span><em>Почати →</em></a>\n        <a class=\"helper\" href=\"${href('/pidbir-topera')}\" data-link><span class=\"help-ic help-violet\">${ICONS.layers}</span><b>Підбір топера</b><span>Вкажіть розмір дивана або матраца — 3 варіанти: економ, оптимальний, преміум</span><em>Підібрати →</em></a>\n        ${tg ? `<a class=\"helper\" href=\"${esc(tg.url)}\" target=\"_blank\" rel=\"noopener\"><span class=\"help-ic help-tg\">${ICONS.tg}</span><b>Консультант у Telegram</b><span>Напишіть як другу: «болить спина, вага 90, ліжко 160 на 200» — порадить за хвилину, цілодобово</span><em>Написати →</em></a>` : ''}\n      </div></section>`;\n  }\n\n  // ------------------------------------------------------------------ Розмір із тексту: «160 на 2», «160х190», «1,6 на 2»\n  function parseSize(s) {\n    const m = String(s || '').replace(',', '.').match(/(\\d+(?:\\.\\d+)?)\\s*(?:[хxX×*\\/ ]|на|by)\\s*(\\d+(?:\\.\\d+)?)/i);\n    if (!m) return null;\n    const fix = (n) => { n = +n; if (n < 3) n *= 100; else if (n < 30) n *= 10; return Math.round(n); };\n    let w = fix(m[1]), l = fix(m[2]);\n    if (w > l) [w, l] = [l, w];\n    if (w < 40 || l > 230) return null;\n    return { w, l, label: `${w}×${l}` };\n  }\n\n  // ------------------------------------------------------------------ Підкладка для результатів\n  const FIRM_VAL = { \"М'яка\": 1, 'Середня': 2, 'Жорстка': 3 };\n  const firmValue = (p) => { const t = (p.attrs.firmTags || []).map((x) => FIRM_VAL[x]).filter(Boolean); return t.length ? t.reduce((a, b) => a + b, 0) / t.length : null; };\n  const firmWord = (v) => (v <= 1.4 ? \"м'яка\" : v < 1.8 ? \"середньо-м'яка\" : v <= 2.2 ? 'середня' : v < 2.7 ? 'середньо-жорстка' : 'жорстка');\n\n  function resultCard(p, v, { badge = '', reasons = [], tier = '' } = {}) {\n    const disc = v.old ? Math.round((1 - v.price / v.old) * 100) : 0;\n    return `<article class=\"rc\">\n      ${tier ? `<div class=\"rc-tier\">${tier}</div>` : ''}\n      <a class=\"rc-img\" href=\"${href(`/p/${p.id}?v=${v.id}`)}\" data-link>${imgTag(p.pics[0], 480, p.name)}${badge ? `<span class=\"rc-badge\">${badge}</span>` : ''}${disc >= 5 ? `<span class=\"badge\">−${disc}%</span>` : ''}</a>\n      <div class=\"rc-body\">\n        <span class=\"card-brand\">${esc(p.brand)}</span>\n        <a class=\"rc-name\" href=\"${href(`/p/${p.id}?v=${v.id}`)}\" data-link>${esc(p.name)}</a>\n        <span class=\"card-meta\">${v.label && v.label !== 'Стандарт' ? 'Розмір ' + esc(v.label) + ' · ' : ''}<span class=\"stock${v.av ? ' in' : ''}\">${v.av ? 'В наявності' : 'Під замовлення'}</span></span>\n        ${reasons.length ? `<ul class=\"rc-why\">${reasons.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}\n        <div class=\"price${v.old ? ' sale' : ''}\"><b>${money(v.price)}</b>${v.old ? `<s>${money(v.old)}</s>` : ''}</div>\n        <div class=\"rc-actions\"><button class=\"btn btn-primary\" data-rc-add=\"${v.id}\">У кошик</button><a class=\"btn btn-ghost\" href=\"${href(`/p/${p.id}?v=${v.id}`)}\" data-link>Детальніше</a></div>\n      </div></article>`;\n  }\n  function bindResultAdd(root) {\n    root.addEventListener('click', (e) => {\n      const b = e.target.closest('[data-rc-add]');\n      if (!b) return;\n      const hit = state.variants[b.dataset.rcAdd];\n      addToCart(b.dataset.rcAdd, 1);\n      b.textContent = 'Додано ✓';\n      toast(`Додано в кошик: ${esc(hit.p.name)} ${esc(hit.v.label)} <a href=\"${href('/cart')}\" data-link>Відкрити кошик</a>`);\n    });\n  }\n  const askLine = () => {\n    const tg = contacts().find((c) => c.k === 'tg');\n    const vb = contacts().find((c) => c.k === 'viber');\n    if (!tg && !vb) return '';\n    return `<div class=\"ask\" style=\"margin-top:28px\"><div class=\"ask-t\"><b>Хочете порадитись із людиною?</b><span>Надішліть ваш розмір і побажання — відповімо за кілька хвилин.</span></div>\n      <div class=\"ask-btns\">${tg ? `<a class=\"ask-btn help-tg\" href=\"${esc(tg.url)}\" target=\"_blank\" rel=\"noopener\">${ICONS.tg}<span>Telegram</span></a>` : ''}${vb ? `<a class=\"ask-btn help-viber\" href=\"${esc(vb.url)}\">${ICONS.viber}<span>Viber</span></a>` : ''}</div></div>`;\n  };\n\n  // ================================================================== Підбір матраца\n  route(/^\\/pidbir$/, () => {\n    setTitle('Підбір матраца');\n    const A = {};\n    const STEPS = [\n      { k: 'who', q: 'Для кого матрац?', opts: [['one', 'Для себе', 'одне спальне місце'], ['pair', 'Для пари', 'двоспальне ліжко'], ['kid', 'Для дитини', 'до 12 років'], ['guest', 'Для гостей чи дачі', 'спати іноді']] },\n      { k: 'size', q: 'Який розмір ліжка?', sizes: true },\n      { k: 'weight', q: (a) => (a.who === 'pair' ? 'Вага важчого з вас' : 'Ваша вага'), skip: (a) => a.who === 'kid', opts: [['55', 'до 60 кг'], ['75', '60–85 кг'], ['100', '85–110 кг'], ['130', 'понад 110 кг']] },\n      { k: 'pose', q: 'Як ви найчастіше спите?', skip: (a) => a.who === 'kid', opts: [['side', 'На боці'], ['back', 'На спині'], ['belly', 'На животі'], ['mix', 'По-різному']] },\n      { k: 'back', q: 'Чи болить спина зранку?', skip: (a) => a.who === 'kid' || a.who === 'guest', opts: [['no', 'Ні'], ['some', 'Іноді'], ['yes', 'Так, часто']] },\n      { k: 'firm', q: 'Яке ліжко вам подобається?', skip: (a) => a.who === 'kid', opts: [['1', 'Мʼякше', 'щоб «обіймало»'], ['2', 'Середнє', 'золота середина'], ['3', 'Твердіше', 'рівне і пружне'], ['0', 'Не знаю', 'підберіть за мене']] },\n      { k: 'budget', q: 'Який бюджет?', opts: [['6000', 'до 6 000 грн'], ['12000', '6 000 – 12 000 грн'], ['20000', '12 000 – 20 000 грн'], ['99999', 'понад 20 000 грн'], ['0', 'Не важливо']] },\n    ];\n    let i = 0;\n    const visible = () => STEPS.filter((s) => !(s.skip && s.skip(A)));\n    const typeFor = () => (A.who === 'kid' && state.products.some((p) => p.type === 'kids') ? 'kids' : 'mattresses');\n\n    const drawStep = () => {\n      const steps = visible();\n      if (i >= steps.length) return drawResult();\n      const s = steps[i];\n      const q = typeof s.q === 'function' ? s.q(A) : s.q;\n      let body;\n      if (s.sizes) {\n        const st = sizeStats(typeFor());\n        const list = Object.values(st).filter((x) => x.n >= 2 || POPULAR_SIZES.includes(x.label)).sort((a, b) => a.w - b.w || a.l - b.l);\n        body = `<div class=\"q-sizes\">${list.map((x) => `<button type=\"button\" class=\"size\" data-pick=\"${x.label}\" aria-pressed=\"${A.size === x.label}\">${bedSvg(x.w, x.l, 34)}<span>${x.label}</span></button>`).join('')}</div>\n          <div class=\"q-own\"><label for=\"own\">Інший розмір</label><div class=\"q-own-row\"><input id=\"own\" placeholder=\"Наприклад: 160 на 200\" autocomplete=\"off\"><button class=\"btn btn-ghost\" type=\"button\" data-own>Далі</button></div></div>\n          <button class=\"link-btn\" type=\"button\" data-pick=\"\">Не знаю розміру — пропустити</button>`;\n      } else {\n        body = `<div class=\"q-opts\">${s.opts.map(([v, t, sub]) => `<button type=\"button\" class=\"q-opt\" data-pick=\"${v}\" aria-pressed=\"${A[s.k] === v}\"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;\n      }\n      app.innerHTML = `<div class=\"wrap quiz\">\n        <div class=\"crumbs\"><a href=\"${href('/')}\" data-link>Головна</a> / Підбір матраца</div>\n        <div class=\"q-top\"><span>Питання ${i + 1} з ${steps.length}</span>${i ? '<button class=\"link-btn\" type=\"button\" data-back>← Назад</button>' : ''}</div>\n        <div class=\"q-bar\"><i style=\"width:${Math.round((i / steps.length) * 100)}%\"></i></div>\n        <h1 class=\"q-h\">${esc(q)}</h1>${body}</div>`;\n      const next = (val) => { A[s.k] = val; i++; drawStep(); window.scrollTo(0, 0); };\n      $$('[data-pick]').forEach((b) => b.addEventListener('click', () => next(b.dataset.pick)));\n      $('[data-back]')?.addEventListener('click', () => { i--; drawStep(); });\n      const own = $('#own');\n      if (own) {\n        const go = () => { const z = parseSize(own.value); if (!z) { toast('Вкажіть розмір у форматі 160 на 200'); own.focus(); return; } next(z.label); };\n        $('[data-own]').addEventListener('click', go);\n        own.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });\n      }\n    };\n\n    const drawResult = () => {\n      const type = typeFor();\n      const weight = +A.weight || 0;\n      let target = null;\n      if (A.who !== 'kid') {\n        target = A.firm && A.firm !== '0' ? +A.firm : weight <= 60 ? 1.6 : weight <= 85 ? 2 : weight <= 110 ? 2.5 : 3;\n        if (!A.firm || A.firm === '0') {\n          if (A.pose === 'side') target -= 0.4;\n          if (A.pose === 'belly') target += 0.4;\n        }\n        if (A.back === 'yes' || A.back === 'some') target = Math.max(target, 2.1);\n        target = Math.min(3, Math.max(1, target));\n      }\n      const budget = +A.budget || 0;\n      const scored = [];\n      for (const p of state.products) {\n        if (p.type !== type) continue;\n        let vs = p.variants;\n        if (A.size) vs = vs.filter((v) => v.label === A.size);\n        if (!vs.length) continue;\n        const v = vs.find((x) => x.av) || vs[0];\n        let s = 0;\n        const why = [];\n        const fv = firmValue(p);\n        if (target != null && fv != null) {\n          const d = Math.abs(fv - target);\n          s += 10 - d * 4;\n          if (d <= 0.5) why.push(`Жорсткість ${firmWord(fv)} — ${A.firm && A.firm !== '0' ? 'як ви хотіли' : A.back === 'yes' || A.back === 'some' ? 'підтримає спину' : A.pose === 'side' ? 'добре для сну на боці' : 'під вашу вагу'}`);\n        } else s += 4;\n        const load = typeof p.attrs.load === 'number' ? p.attrs.load : p.attrs.load ? 999 : null;\n        if (weight && load != null) {\n          if (load < weight) s -= 12; else { s += 1; if (weight >= 85) why.push(`Витримує ${load === 999 ? 'без обмеження ваги' : 'до ' + load + ' кг'}`); }\n        }\n        const h = p.attrs.height;\n        if (h && weight >= 100 && h < 18) s -= 3;\n        if (h && weight >= 100 && h >= 22) { s += 1.5; why.push(`Висота ${String(h).replace('.', ',')} см — не продавиться`); }\n        if (A.who === 'pair' && p.attrs.spring === 'Пружинний') { s += 1; why.push('Незалежні пружини — не відчуєте, як партнер повертається'); }\n        if (A.back === 'yes' && p.attrs.spring) { s += 0.5; }\n        if (A.who === 'guest') s -= v.price / 6000;\n        if (budget) {\n          const lo = { 6000: 0, 12000: 6000, 20000: 12000, 99999: 20000 }[budget] || 0;\n          if (v.price > budget * 1.12) continue;\n          if (v.price > budget) s -= 3;\n          if (v.price < lo * 0.8) s -= 1.5;\n        }\n        if (v.av) { s += 2.5; why.push('Є в наявності — відправимо швидко'); }\n        if (v.old) s += 0.5;\n        if (p.attrs.roll && why.length < 3) why.push('Приїде скрученим у рулон — легко занести');\n        scored.push({ p, v, s, why: why.slice(0, 3) });\n      }\n      scored.sort((a, b) => b.s - a.s || a.v.price - b.v.price);\n      const top = scored.slice(0, 6);\n      const qs = new URLSearchParams();\n      if (A.size) qs.set('size', A.size);\n      if (target != null) qs.set('firm', target < 1.7 ? \"М'яка\" : target > 2.4 ? 'Жорстка' : 'Середня');\n      const summary = [A.size ? `розмір ${A.size}` : '', weight ? { 55: 'до 60 кг', 75: '60–85 кг', 100: '85–110 кг', 130: 'понад 110 кг' }[A.weight] : '',\n        { side: 'спите на боці', back: 'спите на спині', belly: 'спите на животі', mix: '' }[A.pose] || '', target != null ? `жорсткість: ${firmWord(target)}` : ''].filter(Boolean).join(' · ');\n      app.innerHTML = `<div class=\"wrap quiz-res\">\n        <div class=\"crumbs\"><a href=\"${href('/')}\" data-link>Головна</a> / Підбір матраца</div>\n        <h1 class=\"q-h\">${top.length ? 'Ось що вам підійде' : 'Точних збігів не знайшли'}</h1>\n        ${summary ? `<p class=\"muted\">${esc(summary)}</p>` : ''}\n        <div class=\"q-res-actions\"><button class=\"btn btn-ghost\" data-restart>Пройти ще раз</button>${scored.length > top.length ? `<a class=\"btn btn-ghost\" href=\"${href(`/c/${type}?${qs}`)}\" data-link>Усі ${scored.length} ${plural(scored.length, 'варіант', 'варіанти', 'варіантів')} у каталозі</a>` : ''}</div>\n        ${top.length ? `<div class=\"rc-grid\">${top.map((r, n) => resultCard(r.p, r.v, { badge: n === 0 ? 'Найкращий збіг' : '', reasons: r.why.map(esc) })).join('')}</div>`\n          : `<div class=\"empty\"><p class=\"muted\">У цьому розмірі й бюджеті нічого не знайшлося. Спробуйте інший бюджет або напишіть нам — підберемо вручну, зокрема під замовлення.</p></div>`}\n        ${askLine()}</div>`;\n      $('[data-restart]').addEventListener('click', () => { for (const k in A) delete A[k]; i = 0; drawStep(); });\n      bindResultAdd(app);\n      window.scrollTo(0, 0);\n    };\n    drawStep();\n  });\n\n  // ================================================================== Підбір топера\n  const TOPPER_BRANDS = /scandi|sweets|vitalson|віталсон/i;\n  const TOPPER_SKIP = /андерсен|andersen/i;\n  route(/^\\/pidbir-topera$/, (m, params) => {\n    setTitle('Підбір топера');\n    const all = state.products.filter((p) => p.type === 'toppers' && !TOPPER_SKIP.test(p.name));\n    const st = sizeStats('toppers');\n    const chips = POPULAR_SIZES.filter((s) => st[s]);\n    let size = parseSize(params.get('size') || '');\n    let coco = params.get('coco') || 'any';\n    app.innerHTML = `<div class=\"wrap quiz-res\">\n      <div class=\"crumbs\"><a href=\"${href('/')}\" data-link>Головна</a> / Підбір топера</div>\n      <h1 class=\"q-h\">Підбір топера</h1>\n      <p class=\"muted\">Топер кладуть на диван, щоб вирівняти його для сну, або на матрац — щоб зробити мʼякшим чи продовжити йому життя.</p>\n      <div class=\"tp-form\">\n        <div class=\"tp-field\"><label for=\"tsz\">1. Розмір дивана або матраца</label>\n          <input id=\"tsz\" placeholder=\"Наприклад: 160 на 200\" autocomplete=\"off\" inputmode=\"text\" value=\"${size ? size.label : ''}\">\n          <div class=\"tp-chips\">${chips.map((s) => `<button type=\"button\" class=\"chip-l\" data-sz=\"${s}\">${s}</button>`).join('')}</div></div>\n        <div class=\"tp-field\"><span class=\"lbl\">2. Кокос усередині?</span>\n          <div class=\"seg\" role=\"radiogroup\">${[['any', 'Не важливо'], ['yes', 'З кокосом', 'твердіше, для дивана'], ['no', 'Без кокосу', 'мʼякше']].map(([v, t, s]) => `<button type=\"button\" role=\"radio\" data-coco=\"${v}\" aria-checked=\"${coco === v}\"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div></div>\n      </div>\n      <div data-tp-out></div>\n      ${askLine()}</div>`;\n    const out = $('[data-tp-out]');\n    const sync = () => { if (!DEMO) history.replaceState(null, '', `/pidbir-topera?${new URLSearchParams({ ...(size ? { size: size.label } : {}), ...(coco !== 'any' ? { coco } : {}) })}`); };\n    const draw = () => {\n      $$('[data-sz]').forEach((b) => b.setAttribute('aria-pressed', !!size && b.dataset.sz === size.label));\n      $$('[data-coco]').forEach((b) => b.setAttribute('aria-checked', b.dataset.coco === coco));\n      if (!size) { out.innerHTML = '<p class=\"tp-hint\">👆 Вкажіть розмір — і тут зʼявляться 3 варіанти: економ, оптимальний і преміум.</p>'; return; }\n      const cocoOk = (p) => coco === 'any' || (coco === 'yes' ? !!p.attrs.coco : !p.attrs.coco);\n      const collect = (pool) => {\n        const r = [];\n        for (const p of pool) {\n          if (!cocoOk(p)) continue;\n          const vs = p.variants.filter((v) => v.w === size.w && v.l === size.l);\n          if (!vs.length) continue;\n          r.push({ p, v: vs.find((x) => x.av) || vs.sort((a, b) => a.price - b.price)[0] });\n        }\n        return r.sort((a, b) => a.v.price - b.v.price);\n      };\n      let found = collect(all.filter((p) => TOPPER_BRANDS.test(p.brand + ' ' + p.name)));\n      if (found.length < 3) {\n        const more = collect(all).filter((x) => !found.some((f) => f.p.id === x.p.id));\n        found = [...found, ...more].sort((a, b) => a.v.price - b.v.price);\n      }\n      const totalAll = collect(all).length;\n      if (!found.length) {\n        const near = Object.values(st).filter((x) => Math.abs(x.w - size.w) <= 20 && Math.abs(x.l - size.l) <= 10).sort((a, b) => Math.abs(a.w - size.w) + Math.abs(a.l - size.l) - (Math.abs(b.w - size.w) + Math.abs(b.l - size.l))).slice(0, 4);\n        out.innerHTML = `<div class=\"empty\" style=\"text-align:left;padding:24px 0\"><h2>Розміру ${size.label} ${coco !== 'any' ? 'з таким наповненням ' : ''}немає в наявності онлайн</h2>\n          <p class=\"muted\">${near.length ? 'Найближчі розміри: ' + near.map((x) => `<button class=\"chip-l\" data-sz=\"${x.label}\">${x.label}</button>`).join(' ') + '<br><br>' : ''}Можемо пошити топер під ваш розмір — напишіть нам, порахуємо ціну.</p></div>`;\n        $$('[data-sz]', out).forEach((b) => b.addEventListener('click', () => { size = parseSize(b.dataset.sz); $('#tsz').value = size.label; sync(); draw(); }));\n        return;\n      }\n      let picks;\n      if (found.length <= 3) picks = found.map((x, n) => ({ ...x, tier: found.length === 1 ? 'Єдиний варіант' : ['Економ', found.length === 2 ? 'Преміум' : 'Оптимальний', 'Преміум'][n] }));\n      else {\n        const cheap = found[0];\n        const prem = found[found.length - 1];\n        const mid = found.slice(1, -1);\n        const midPick = mid.filter((x) => x.v.av)[Math.floor(mid.filter((x) => x.v.av).length / 2)] || mid[Math.floor(mid.length / 2)];\n        picks = [{ ...cheap, tier: 'Економ' }, { ...midPick, tier: 'Оптимальний' }, { ...prem, tier: 'Преміум' }];\n      }\n      const why = (x) => {\n        const r = [];\n        if (x.p.attrs.height) r.push(`Висота ${String(x.p.attrs.height).replace('.', ',')} см`);\n        if (x.p.attrs.firmness) r.push(`Жорсткість: ${esc(x.p.attrs.firmness.toLowerCase())}`);\n        r.push(x.p.attrs.coco ? 'З кокосом — рівна тверда основа' : 'Без кокосу — мʼякший');\n        return r;\n      };\n      const copyText = [`Топери ${size.label}:`, ...picks.map((x) => `${x.tier}: ${x.p.name} — ${money(x.v.price)}${x.v.av ? '' : ' (під замовлення)'}\\n${location.origin}/p/${x.p.id}?v=${x.v.id}`)].join('\\n\\n');\n      out.innerHTML = `<div class=\"tp-head\"><h2>Топери ${size.label}</h2>${totalAll > picks.length ? `<a href=\"${href(`/c/toppers?size=${encodeURIComponent(size.label)}`)}\" data-link>Усі ${totalAll} →</a>` : ''}</div>\n        <div class=\"rc-grid three\">${picks.map((x) => resultCard(x.p, x.v, { tier: x.tier, reasons: why(x) })).join('')}</div>\n        <p style=\"margin-top:16px\"><button class=\"link-btn\" data-copy>📋 Скопіювати підбірку, щоб надіслати комусь</button></p>`;\n      $('[data-copy]', out).addEventListener('click', async () => {\n        try { await navigator.clipboard.writeText(copyText); toast('Скопійовано — вставте в чат'); }\n        catch { prompt('Скопіюйте текст:', copyText); }\n      });\n    };\n    bindResultAdd(out);\n    const inp = $('#tsz');\n    let tmr;\n    inp.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { const z = parseSize(inp.value); if (z) { size = z; sync(); draw(); } }, 350); });\n    inp.addEventListener('change', () => { const z = parseSize(inp.value); if (z) { size = z; inp.value = z.label; sync(); draw(); } else if (inp.value.trim()) toast('Вкажіть розмір у форматі 160 на 200'); });\n    $$('[data-sz]').forEach((b) => b.addEventListener('click', () => { size = parseSize(b.dataset.sz); inp.value = size.label; sync(); draw(); }));\n    $$('[data-coco]').forEach((b) => b.addEventListener('click', () => { coco = b.dataset.coco; sync(); draw(); }));\n    draw();\n  });\n\n  function notFound() {\n    setTitle('Сторінку не знайдено');\n    app.innerHTML = `<div class=\"wrap\"><div class=\"empty\"><h1 style=\"font-size:28px;margin-bottom:10px\">Такої сторінки немає</h1><p class=\"muted\">Можливо, товар уже зняли з продажу.</p><a class=\"btn btn-primary\" href=\"${href('/')}\" data-link>На головну</a></div></div>`;\n  }\n  route(/.*/, notFound);\n\n  // ------------------------------------------------------------------ Старт\n  function drawChrome() {\n    $('[data-cats]').innerHTML = state.categories.map((c) => `<a href=\"${href('/c/' + c.id)}\" data-link>${esc(c.name)}</a>`).join('') + (state.products.some((p) => p.disc > 0) ? `<a class=\"sale\" href=\"${href('/sale')}\" data-link>Знижки</a>` : '') + `<a class=\"pick\" href=\"${href('/pidbir')}\" data-link>Підбір матраца</a><a class=\"pick\" href=\"${href('/pidbir-topera')}\" data-link>Підбір топера</a>`;\n    const cfg = state.config;\n    const tp = $('[data-top-phone]');\n    if (tp && cfg.phone) {\n      const d = cfg.phone.replace(/\\D/g, '').replace(/^38(?=0)/, '');\n      const nice = d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` : cfg.phone;\n      tp.href = `tel:${d.length === 10 ? '+38' + d : cfg.phone.replace(/[^\\d+]/g, '')}`;\n      tp.setAttribute('aria-label', `Подзвонити ${nice}`);\n      $('[data-top-phone-num]').textContent = nice;\n      tp.hidden = false;\n    }\n    $('[data-footer]').innerHTML = `\n      <div><a href=\"${href('/')}\" class=\"logo\" data-link><span class=\"logo-num\">101</span>matras</a><p>Матраци, топери, подушки та ковдри. Ціни й наявність оновлюються автоматично.</p>${cfg.phone ? `<p><a href=\"tel:${esc(cfg.phone.replace(/[^\\d+]/g, ''))}\">${esc(cfg.phone)}</a></p>` : ''}</div>\n      <div><h3>Каталог</h3><ul>${state.categories.map((c) => `<li><a href=\"${href('/c/' + c.id)}\" data-link>${esc(c.name)}</a></li>`).join('')}</ul></div>\n      <div><h3>Наші магазини</h3><ul>${cfg.stores.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>\n      <div><h3>Допомога з вибором</h3><ul><li><a href=\"${href('/pidbir')}\" data-link>Підбір матраца</a></li><li><a href=\"${href('/pidbir-topera')}\" data-link>Підбір топера</a></li>${contacts().map((c) => `<li><a href=\"${esc(c.url)}\" ${c.k === 'tg' || c.k === 'ig' ? 'target=\"_blank\" rel=\"noopener\"' : ''}>${esc(c.k === 'phone' ? c.title.replace('Подзвонити ', '') : c.title)}</a></li>`).join('')}</ul></div>`;\n  }\n\n  $('[data-search]').addEventListener('submit', (e) => {\n    e.preventDefault();\n    const q = $('#q').value.trim();\n    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/');\n    window.scrollTo(0, 0);\n  });\n\n  async function boot() {\n    try {\n      const [config, cat] = await Promise.all([api('/api/config'), api('/api/catalog')]);\n      state.config = config;\n      state.products = cat.products;\n      state.categories = cat.categories;\n      state.brands = cat.brands;\n      for (const p of cat.products) { state.byId[p.id] = p; for (const v of p.variants) state.variants[v.id] = { p, v }; }\n      // прибрати з кошика товари, яких більше немає\n      const c = getCart().filter((l) => state.variants[l.id]);\n      if (c.length !== getCart().length) saveCart(c);\n      if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class=\"demo-bar\">Демо-версія з частиною каталогу: замовлення звідси нікуди не відправляються.</div>');\n      drawChrome();\n      drawHelp();\n      updateCartBadge();\n      render();\n    } catch (e) {\n      const msg = e.status === 503 ? 'Каталог оновлюється. Сторінка перезавантажиться автоматично.' : 'Не вдалося завантажити каталог. Перевірте інтернет і оновіть сторінку.';\n      $('#app').innerHTML = `<div class=\"wrap loading\">${msg}</div>`;\n      if (e.status === 503) setTimeout(boot, 8000);\n    }\n  }\n  boot();\n})();\n","styles.css":"/* 101matras — інтернет-магазин. Фірмові кольори: бірюза 101, фіолетовий, лаванда. */\n:root {\n  --ink: #241A38;\n  --ink-2: #5B5470;\n  --plum: #573D79;\n  --violet: #7B35AF;\n  --violet-d: #65289A;\n  --teal: #41ABC2;\n  --teal-d: #2A8197;\n  --lav: #F1EEF7;\n  --lav-2: #DDDBE9;\n  --white: #FFFFFF;\n  --sale: #D2335C;\n  --ok: #1E8E5A;\n  --r: 4px;\n  --r-lg: 10px;\n  --head: 'Montserrat', system-ui, sans-serif;\n  --body: 'Onest', system-ui, -apple-system, 'Segoe UI', sans-serif;\n  --wrap: 1240px;\n}\n\n* { box-sizing: border-box; }\nhtml { -webkit-text-size-adjust: 100%; }\nbody { margin: 0; background: var(--white); color: var(--ink); font: 400 16px/1.55 var(--body); }\nimg { max-width: 100%; display: block; }\na { color: var(--violet); }\nbutton, input, select, textarea { font: inherit; color: inherit; }\nh1, h2, h3 { font-family: var(--head); line-height: 1.2; margin: 0; letter-spacing: -0.01em; }\n:focus-visible { outline: 3px solid var(--teal); outline-offset: 2px; }\n.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }\n.skip { position: absolute; left: -999px; top: 8px; background: var(--white); padding: 8px 12px; z-index: 99; }\n.skip:focus { left: 8px; }\n.wrap { max-width: var(--wrap); margin: 0 auto; padding: 0 16px; }\n@media (min-width: 900px) { .wrap { padding: 0 28px; } }\n.muted { color: var(--ink-2); }\n[hidden] { display: none !important; }\n\n/* ---------- шапка ---------- */\n.top { position: sticky; top: 0; z-index: 20; background: var(--white); border-bottom: 1px solid var(--lav-2); }\n.top-in { display: flex; align-items: center; gap: 14px; height: 64px; }\n.logo { font: 800 24px/1 var(--head); color: var(--plum); text-decoration: none; letter-spacing: -0.03em; white-space: nowrap; }\n.logo-num { color: var(--teal); }\n.search { flex: 1; display: flex; max-width: 560px; margin-left: auto; background: var(--lav); border-radius: var(--r); }\n.search input { flex: 1; min-width: 0; border: 0; background: transparent; padding: 10px 12px; outline: none; }\n.search input::-webkit-search-cancel-button { display: none; }\n.search button { border: 0; background: transparent; color: var(--plum); padding: 0 12px; cursor: pointer; }\n.search:focus-within { box-shadow: 0 0 0 2px var(--teal); }\n.cart-btn { position: relative; display: flex; align-items: center; gap: 8px; color: var(--plum); text-decoration: none; font-weight: 600; padding: 8px 10px; border-radius: var(--r); }\n.cart-btn:hover { background: var(--lav); }\n.cart-count { position: absolute; top: 0; left: 24px; min-width: 20px; height: 20px; border-radius: 10px; background: var(--teal); color: var(--white); font: 700 12px/20px var(--head); text-align: center; padding: 0 5px; }\n.top-phone { display: flex; align-items: center; gap: 8px; color: var(--plum); text-decoration: none; padding: 6px 8px; border-radius: var(--r); }\n.top-phone[hidden] { display: none; }\n.top-phone:hover { background: var(--lav); }\n.top-phone-txt { display: flex; flex-direction: column; line-height: 1.15; }\n.top-phone-txt b { font: 700 15px/1.2 var(--head); white-space: nowrap; color: var(--ink); }\n.top-phone-txt small { font-size: 12px; color: var(--ink-2); white-space: nowrap; }\n@media (max-width: 900px) { .top-phone-txt small { display: none; } }\n@media (max-width: 640px) {\n  .top-phone { margin-left: auto; padding: 8px; }\n  .top-phone-txt { display: none; }\n  .top-phone:not([hidden]) + .cart-btn { margin-left: 0; }\n}\n@media (max-width: 640px) {\n  .top-in { flex-wrap: wrap; height: auto; padding-top: 10px; padding-bottom: 10px; row-gap: 10px; }\n  .search { order: 3; flex-basis: 100%; max-width: none; }\n  .cart-btn { margin-left: auto; }\n  .cart-label { display: none; }\n}\n.cats { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; padding-bottom: 6px; }\n.cats::-webkit-scrollbar { display: none; }\n.cats a { flex: none; padding: 7px 12px; border-radius: var(--r); color: var(--ink); text-decoration: none; font: 600 14px/1.2 var(--head); }\n.cats a:hover { background: var(--lav); }\n.cats a[aria-current=\"page\"] { background: var(--plum); color: var(--white); }\n.cats a.sale { color: var(--sale); }\n.cats a.sale[aria-current=\"page\"] { background: var(--sale); color: var(--white); }\n\nmain { min-height: 60vh; outline: none; }\n.loading { padding: 80px 16px; color: var(--ink-2); }\n\n/* ---------- кнопки ---------- */\n.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: var(--r); padding: 13px 22px; font: 700 15px/1.2 var(--head); cursor: pointer; text-decoration: none; transition: background .15s; }\n.btn-primary { background: var(--violet); color: var(--white); }\n.btn-primary:hover { background: var(--violet-d); }\n.btn-primary:disabled { background: #B9A9CC; cursor: not-allowed; }\n.btn-ghost { background: var(--lav); color: var(--plum); }\n.btn-ghost:hover { background: var(--lav-2); }\n.btn-teal { background: var(--teal); color: var(--white); }\n.btn-teal:hover { background: var(--teal-d); }\n.btn-block { width: 100%; }\n.link-btn { background: none; border: 0; color: var(--violet); padding: 0; cursor: pointer; text-decoration: underline; }\n\n/* ---------- схема ліжка (розмір) ---------- */\n.bed { display: block; flex: none; }\n.bed .frame { fill: var(--white); stroke: currentColor; stroke-width: 1.6; }\n.bed .pillow { fill: currentColor; opacity: .35; }\n\n.sizes { display: flex; flex-wrap: wrap; gap: 8px; }\n.size {\n  text-decoration: none;\n  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px;\n  min-width: 74px; padding: 10px 8px 8px; border: 1.5px solid var(--lav-2); border-radius: var(--r);\n  background: var(--white); color: var(--plum); cursor: pointer; font: 600 13px/1.1 var(--head);\n}\n.size:hover { border-color: var(--teal); }\n.size[aria-pressed=\"true\"], .size[aria-checked=\"true\"] { border-color: var(--violet); background: var(--lav); color: var(--violet); box-shadow: inset 0 0 0 1px var(--violet); }\n.size .sz-price { font: 500 12px/1 var(--body); color: var(--ink-2); }\n.size.out .sz-price { opacity: .7; }\n.size:not(.out) .sz-price::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--ok); margin-right: 4px; vertical-align: 1px; }\n.hero-beds .size .sz-price::before { display: none; }\n.size:disabled { opacity: .35; cursor: not-allowed; }\n\n/* ---------- головна: підбір за розміром ---------- */\n.hero { background: var(--plum); color: var(--white); }\n.hero-in { display: grid; gap: 28px; padding-top: 40px; padding-bottom: 44px; }\n@media (min-width: 960px) { .hero-in { grid-template-columns: minmax(300px, 0.8fr) 1.2fr; align-items: center; padding-top: 56px; padding-bottom: 60px; } }\n.hero h1 { font-size: clamp(30px, 5vw, 50px); font-weight: 800; letter-spacing: -0.03em; }\n.hero p { margin: 14px 0 0; color: #DCD3EA; max-width: 34ch; font-size: 17px; }\n.hero-pick { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.14); border-radius: var(--r-lg); padding: 18px; }\n.hero-pick h2 { font-size: 16px; font-weight: 700; margin-bottom: 4px; }\n.hero-pick .hint { color: #CBBFDD; font-size: 14px; margin: 0 0 14px; }\n.hero-beds { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 8px; }\n.hero-beds .sz-price { white-space: nowrap; }\n.hero-beds .size { background: transparent; border-color: rgba(255,255,255,.22); color: var(--white); min-width: 0; }\n.hero-beds .size:hover { border-color: var(--teal); background: rgba(65,171,194,.12); }\n.hero-beds .bed .frame { fill: transparent; }\n.hero-beds .bed .pillow { fill: var(--teal); opacity: 1; }\n.hero-beds .sz-price { color: #CBBFDD; }\n.hero-types { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }\n.chip { border: 1px solid rgba(255,255,255,.3); background: transparent; color: var(--white); border-radius: 999px; padding: 6px 12px; font: 600 13px/1 var(--head); cursor: pointer; }\n.chip[aria-pressed=\"true\"] { background: var(--white); color: var(--plum); border-color: var(--white); }\n\n.section { padding: 40px 0 8px; }\n.section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 18px; }\n.section-head h2 { font-size: clamp(22px, 3vw, 28px); font-weight: 800; }\n.section-head a { font-weight: 600; white-space: nowrap; }\n\n.tiles { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }\n@media (min-width: 720px) { .tiles { grid-template-columns: repeat(3, 1fr); } }\n@media (min-width: 1100px) { .tiles { grid-template-columns: repeat(6, 1fr); } }\n.tile { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: var(--r-lg); background: var(--lav); color: var(--ink); text-decoration: none; }\n.tile:hover { background: var(--lav-2); }\n.tile img { aspect-ratio: 4/3; object-fit: contain; mix-blend-mode: multiply; width: 100%; }\n.tile b { font: 700 16px/1.2 var(--head); }\n.tile span { font-size: 13px; color: var(--ink-2); }\n\n.facts { display: grid; gap: 16px; padding: 28px 0; margin-top: 32px; border-top: 1px solid var(--lav-2); }\n@media (min-width: 800px) { .facts { grid-template-columns: repeat(3, 1fr); gap: 28px; } }\n.facts h3 { font-size: 16px; margin-bottom: 4px; color: var(--plum); }\n.facts p { margin: 0; color: var(--ink-2); font-size: 15px; }\n\n/* ---------- картки товарів ---------- */\n.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 12px; }\n@media (min-width: 760px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 30px 18px; } }\n@media (min-width: 1180px) { .grid.wide { grid-template-columns: repeat(4, minmax(0, 1fr)); } }\n.card { position: relative; display: flex; flex-direction: column; color: var(--ink); text-decoration: none; }\n.card-img { position: relative; aspect-ratio: 1; background: var(--lav); border-radius: var(--r-lg); overflow: hidden; }\n.card-img img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; transition: transform .25s; }\n.card:hover .card-img img { transform: scale(1.03); }\n.badge { position: absolute; top: 8px; left: 8px; background: var(--sale); color: var(--white); font: 700 12px/1 var(--head); padding: 5px 7px; border-radius: var(--r); }\n.card-body { padding: 10px 2px 0; display: flex; flex-direction: column; gap: 4px; flex: 1; }\n.card-brand { font-size: 12px; color: var(--ink-2); }\n.card-name { font: 600 15px/1.3 var(--head); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.card:hover .card-name { color: var(--violet); }\n.card-meta { font-size: 13px; color: var(--ink-2); }\n.card-specs { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }\n.card-specs span { display: inline-flex; align-items: baseline; gap: 4px; padding: 3px 7px; border-radius: var(--r); background: var(--lav); font: 600 12px/1.35 var(--head); color: var(--ink); }\n.card-specs small { font: 400 11px/1.35 var(--body); color: var(--ink-2); }\n@media (min-width: 760px) { .card-specs span { font-size: 13px; padding: 4px 8px; } }\n.card-ship { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--ok); }\n.card-img img, .tile img, .g-main img, .rc-img img { opacity: 0; transition: opacity .25s, transform .25s; }\n.card-img img.ok, .tile img.ok, .g-main img.ok, .rc-img img.ok, .card-img img[src^=\"data:\"] { opacity: 1; }\n.card-img::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.55) 50%, transparent 70%) var(--lav); background-size: 200% 100%; animation: shimmer 1.3s infinite linear; z-index: -1; }\n.card-img { isolation: isolate; }\n@keyframes shimmer { from { background-position: 150% 0; } to { background-position: -50% 0; } }\n@media (prefers-reduced-motion: reduce) { .card-img::after { animation: none; } }\n.price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; margin-top: auto; padding-top: 4px; }\n.price b { font: 800 18px/1.1 var(--head); white-space: nowrap; }\n.price.sale b { color: var(--sale); }\n.price s { color: var(--ink-2); font-size: 14px; white-space: nowrap; }\n.stock { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--ink-2); }\n.stock::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: #B8B2C6; }\n.stock.in { color: var(--ok); }\n.stock.in::before { background: var(--ok); }\n\n/* ---------- каталог ---------- */\n.page-head { padding: 26px 0 14px; }\n.page-head h1 { font-size: clamp(26px, 4vw, 36px); font-weight: 800; }\n.crumbs { font-size: 14px; color: var(--ink-2); margin-bottom: 8px; }\n.crumbs a { color: var(--ink-2); }\n.catalog { display: grid; gap: 24px; padding-bottom: 40px; }\n@media (min-width: 960px) { .catalog { grid-template-columns: 260px 1fr; gap: 36px; } }\n.toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 18px; }\n.toolbar .count { color: var(--ink-2); font-size: 14px; margin-right: auto; }\n.toolbar select { border: 1px solid var(--lav-2); border-radius: var(--r); padding: 9px 10px; background: var(--white); }\n.filters-open { display: inline-flex; }\n@media (min-width: 960px) { .filters-open { display: none; } }\n.active-filters { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }\n.pill { display: inline-flex; align-items: center; gap: 6px; background: var(--lav); border: 0; border-radius: 999px; padding: 6px 10px; font-size: 13px; color: var(--plum); cursor: pointer; }\n.pill::after { content: '✕'; font-size: 11px; }\n\n.filters { display: none; }\n@media (min-width: 960px) { .filters { display: block; align-self: start; position: sticky; top: 120px; max-height: calc(100vh - 140px); overflow: auto; padding-right: 6px; } }\n.fgroup { border-bottom: 1px solid var(--lav-2); padding: 14px 0; }\n.fgroup:first-child { padding-top: 0; }\n.fgroup h3 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }\n.fgroup .sizes .size { min-width: 0; flex: 1 0 64px; padding: 8px 4px 6px; }\n.check { display: flex; align-items: center; gap: 10px; padding: 5px 0; cursor: pointer; font-size: 15px; }\n.check input { width: 18px; height: 18px; accent-color: var(--violet); margin: 0; }\n.check small { color: var(--ink-2); margin-left: auto; }\n.range { display: flex; gap: 8px; align-items: center; }\n.range input { width: 100%; border: 1px solid var(--lav-2); border-radius: var(--r); padding: 8px; }\n.more-brands { margin-top: 6px; }\n\ndialog.sheet { border: 0; padding: 0; width: 100%; max-width: 480px; height: 100%; max-height: 100%; margin: 0 0 0 auto; }\ndialog.sheet::backdrop { background: rgba(36,26,56,.45); }\n.sheet-in { display: flex; flex-direction: column; height: 100%; }\n.sheet-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--lav-2); }\n.sheet-head h2 { font-size: 18px; }\n.sheet-body { flex: 1; overflow: auto; padding: 16px; }\n.sheet-foot { padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); border-top: 1px solid var(--lav-2); }\n.x-btn { border: 0; background: var(--lav); width: 36px; height: 36px; border-radius: 50%; cursor: pointer; font-size: 18px; color: var(--plum); }\n\n.empty { padding: 48px 0; }\n.empty h2 { font-size: 20px; margin-bottom: 8px; }\n\n/* ---------- сторінка товару ---------- */\n.product { display: grid; gap: 28px; padding: 6px 0 32px; }\n@media (min-width: 960px) { .product { grid-template-columns: 1.05fr 1fr; gap: 48px; align-items: start; } }\n.gallery { min-width: 0; }\n@media (min-width: 960px) { .gallery { position: sticky; top: 120px; } }\n.g-main { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; border-radius: var(--r-lg); background: var(--lav); }\n.g-main::-webkit-scrollbar { display: none; }\n.g-main img { flex: none; width: 100%; aspect-ratio: 1; object-fit: contain; scroll-snap-align: center; mix-blend-mode: multiply; }\n.g-thumbs { display: flex; gap: 8px; margin-top: 10px; overflow-x: auto; scrollbar-width: none; }\n.g-thumbs::-webkit-scrollbar { display: none; }\n.g-thumbs button { flex: none; width: 64px; height: 64px; padding: 0; border: 2px solid transparent; border-radius: var(--r); background: var(--lav); cursor: pointer; overflow: hidden; }\n.g-thumbs button[aria-current=\"true\"] { border-color: var(--violet); }\n.g-thumbs img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }\n.p-info h1 { font-size: clamp(24px, 3.4vw, 34px); font-weight: 800; letter-spacing: -0.02em; }\n.p-brand { color: var(--ink-2); margin-bottom: 6px; }\n.p-row { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; margin-top: 12px; }\n.p-block { margin-top: 24px; }\n.p-block h2 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }\n.opts { display: flex; flex-wrap: wrap; gap: 8px; }\n.opt { border: 1.5px solid var(--lav-2); background: var(--white); border-radius: var(--r); padding: 9px 14px; font: 600 14px/1.2 var(--head); color: var(--plum); cursor: pointer; }\n.opt[aria-checked=\"true\"] { border-color: var(--violet); background: var(--lav); color: var(--violet); box-shadow: inset 0 0 0 1px var(--violet); }\n.buy { margin-top: 24px; padding: 18px; border-radius: var(--r-lg); background: var(--lav); }\n.buy .price b { font-size: 30px; }\n.buy .price s { font-size: 17px; }\n.buy-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }\n.buy-actions .btn { flex: 1 1 180px; }\n.qty { display: inline-flex; align-items: center; border: 1.5px solid var(--lav-2); border-radius: var(--r); background: var(--white); }\n.qty button { width: 40px; height: 44px; border: 0; background: none; font-size: 20px; cursor: pointer; color: var(--plum); }\n.qty input { width: 40px; text-align: center; border: 0; background: none; font-weight: 600; -moz-appearance: textfield; }\n.qty input::-webkit-inner-spin-button { -webkit-appearance: none; }\n.note { font-size: 14px; color: var(--ink-2); margin-top: 12px; }\n.specs { width: 100%; border-collapse: collapse; font-size: 15px; }\n.specs th, .specs td { text-align: left; padding: 9px 0; border-bottom: 1px solid var(--lav-2); vertical-align: top; }\n.specs th { font-weight: 500; color: var(--ink-2); width: 45%; padding-right: 12px; }\n.desc { max-width: 76ch; padding-bottom: 40px; }\n.desc h2 { font-size: 22px; font-weight: 800; margin-bottom: 14px; }\n.desc-body h3 { font-size: 18px; margin: 22px 0 8px; }\n.desc-body p { margin: 0 0 10px; }\n.desc-body img { border-radius: var(--r-lg); margin: 12px 0; height: auto; }\n.desc-body table { border-collapse: collapse; width: 100%; display: block; overflow-x: auto; }\n.desc-body { overflow-wrap: anywhere; }\n.desc-body img, .desc-body table, .desc-body div { max-width: 100%; }\n.desc-body img { height: auto; }\n.p-page, main { overflow-x: clip; }\n.desc-body td, .desc-body th { border: 1px solid var(--lav-2); padding: 6px 8px; }\n\n/* ---------- кошик і оформлення ---------- */\n.two { display: grid; gap: 28px; padding-bottom: 48px; }\n@media (min-width: 960px) { .two { grid-template-columns: 1fr 360px; gap: 40px; align-items: start; } }\n.lines { list-style: none; margin: 0; padding: 0; }\n.line { display: grid; grid-template-columns: 84px 1fr; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--lav-2); }\n.line-img { width: 84px; height: 84px; border-radius: var(--r); background: var(--lav); overflow: hidden; }\n.line-img img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }\n.line-name { font: 600 15px/1.3 var(--head); color: var(--ink); text-decoration: none; }\n.line-sub { font-size: 14px; color: var(--ink-2); margin-top: 2px; }\n.line-bottom { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 16px; margin-top: 10px; }\n.line-bottom .qty button { height: 36px; width: 34px; }\n.line-sum { font: 800 17px/1 var(--head); margin-left: auto; }\n.summary { background: var(--lav); border-radius: var(--r-lg); padding: 20px; }\n@media (min-width: 960px) { .summary { position: sticky; top: 120px; } }\n.summary h2 { font-size: 18px; margin-bottom: 12px; }\n.sum-row { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; font-size: 15px; }\n.sum-total { border-top: 1px solid var(--lav-2); margin-top: 8px; padding-top: 12px; font: 800 20px/1.2 var(--head); }\n.sum-items { list-style: none; padding: 0; margin: 0 0 8px; font-size: 14px; }\n.sum-items li { display: flex; justify-content: space-between; gap: 10px; padding: 5px 0; }\n.sum-items span:first-child { color: var(--ink-2); }\n.sum-items span:last-child { white-space: nowrap; }\n\n.form h2 { font-size: 20px; font-weight: 800; margin: 26px 0 14px; }\n.form h2:first-child { margin-top: 0; }\n.fields { display: grid; gap: 12px; }\n@media (min-width: 640px) { .fields.cols { grid-template-columns: 1fr 1fr; } }\n.field label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 5px; }\n.field input, .field textarea, .field select { width: 100%; border: 1.5px solid var(--lav-2); border-radius: var(--r); padding: 11px 12px; background: var(--white); }\n.field input:focus, .field textarea:focus { border-color: var(--violet); outline: none; }\n.field .err { color: var(--sale); font-size: 13px; margin-top: 4px; }\n.field.invalid input { border-color: var(--sale); }\n.choices { display: grid; gap: 8px; }\n.choice { display: flex; gap: 12px; align-items: flex-start; border: 1.5px solid var(--lav-2); border-radius: var(--r); padding: 13px 14px; cursor: pointer; }\n.choice:has(input:checked) { border-color: var(--violet); background: var(--lav); }\n.choice input { margin-top: 3px; accent-color: var(--violet); width: 18px; height: 18px; flex: none; }\n.choice b { font-weight: 600; display: block; }\n.choice small { color: var(--ink-2); font-size: 13px; }\n.combo { position: relative; }\n.combo-list { position: absolute; z-index: 5; top: 100%; left: 0; right: 0; max-height: 280px; overflow: auto; margin: 4px 0 0; padding: 4px; list-style: none; background: var(--white); border: 1px solid var(--lav-2); border-radius: var(--r); box-shadow: 0 8px 24px rgba(36,26,56,.14); }\n.combo-list li { padding: 9px 10px; border-radius: var(--r); cursor: pointer; font-size: 15px; }\n.combo-list li[aria-selected=\"true\"], .combo-list li:hover { background: var(--lav); }\n.combo-list .none { color: var(--ink-2); cursor: default; }\n.form-error { background: #FCE9EE; color: #9B1C3D; border-radius: var(--r); padding: 12px 14px; margin-top: 14px; }\n.agree { font-size: 13px; color: var(--ink-2); margin-top: 10px; }\n\n.done { max-width: 620px; padding: 48px 0 64px; }\n.done .mark { width: 64px; height: 64px; border-radius: 50%; background: var(--teal); display: grid; place-items: center; margin-bottom: 18px; }\n.done h1 { font-size: clamp(26px, 4vw, 34px); font-weight: 800; }\n.done p { font-size: 17px; }\n.done .num { font: 800 22px/1 var(--head); color: var(--plum); }\n\n/* ---------- підвал ---------- */\n.foot { background: var(--ink); color: #CFC8DE; margin-top: 24px; }\n.foot-in { display: grid; gap: 24px; padding-top: 32px; padding-bottom: 40px; font-size: 14px; }\n@media (min-width: 800px) { .foot-in { grid-template-columns: 1.2fr 1fr 1fr 1fr; } }\n.foot h3 { color: var(--white); font-size: 15px; margin-bottom: 8px; }\n.foot a { color: #CFC8DE; }\n.foot ul { list-style: none; padding: 0; margin: 0; }\n.foot li { padding: 2px 0; }\n.foot .logo { color: var(--white); }\n\n.toast { position: fixed; left: 50%; bottom: 20px; transform: translate(-50%, 140%); background: var(--ink); color: var(--white); padding: 12px 16px; border-radius: var(--r); display: flex; gap: 14px; align-items: center; z-index: 50; transition: transform .25s, visibility .25s; max-width: calc(100% - 32px); font-size: 15px; visibility: hidden; }\n.toast.show { transform: translate(-50%, 0); visibility: visible; }\n.toast a { color: var(--teal); font-weight: 600; white-space: nowrap; }\n.demo-bar { background: #FFF6D6; color: #6B5300; font-size: 14px; text-align: center; padding: 8px 16px; }\n\n@media (prefers-reduced-motion: reduce) { * { transition: none !important; scroll-behavior: auto !important; } }\n\n/* ===== Допомога з вибором ===== */\n.cats a.pick { color: var(--violet); }\n.cats a.pick[aria-current=\"page\"] { background: var(--violet); color: var(--white); }\n.fab { position: fixed; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 30; display: inline-flex; align-items: center; gap: 8px; padding: 12px 18px 12px 14px; border: 0; border-radius: 999px; background: var(--violet); color: var(--white); font: 700 15px/1 var(--head); box-shadow: 0 6px 20px rgba(87,61,121,.35); cursor: pointer; }\n.fab:hover { background: var(--violet-d); }\n.fab[hidden] { display: none; }\n.fab-ic { display: grid; }\n@media (max-width: 420px) { .fab-t { display: none; } .fab { padding: 14px; } }\n.help-sheet .sheet-body { padding-top: 6px; }\n.help-h { font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-2); margin: 18px 0 8px; }\n.help-item { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: var(--r-lg); color: var(--ink); text-decoration: none; }\n.help-item:hover { background: var(--lav); }\n.help-item b { display: block; font: 700 15px/1.3 var(--head); }\n.help-item small { display: block; color: var(--ink-2); font-size: 13px; margin-top: 2px; }\n.help-ic { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--lav); color: var(--plum); }\n.help-violet { background: var(--violet); color: var(--white); }\n.help-tg .help-ic, .help-ic.help-tg { background: #229ED9; color: #fff; }\n.help-viber .help-ic { background: #7360F2; color: #fff; }\n.help-phone .help-ic { background: var(--ok); color: #fff; }\n.help-ig .help-ic { background: #E1306C; color: #fff; }\n\n.ask { display: grid; gap: 12px; margin-top: 18px; padding: 16px; border-radius: var(--r-lg); background: var(--lav); }\n.ask-t b { display: block; font: 700 16px/1.3 var(--head); color: var(--plum); }\n.ask-t span { font-size: 14px; color: var(--ink-2); }\n.ask-btns { display: flex; flex-wrap: wrap; gap: 8px; }\n.ask-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: var(--r); background: var(--white); color: var(--ink); text-decoration: none; font: 700 14px/1 var(--head); border: 1.5px solid var(--lav-2); }\n.ask-btn:hover { border-color: var(--violet); }\n.ask-btn.help-tg svg { color: #229ED9; } .ask-btn.help-viber svg { color: #7360F2; } .ask-btn.help-phone svg { color: var(--ok); }\n@media (min-width: 700px) { .ask { grid-template-columns: 1fr auto; align-items: center; } }\n\n.promo { display: flex; align-items: center; gap: 14px; margin-top: 16px; padding: 14px 16px; border-radius: var(--r-lg); background: var(--lav); color: var(--ink); text-decoration: none; border: 1.5px solid transparent; }\n.promo:hover { border-color: var(--violet); }\n.promo b { display: block; font: 700 16px/1.3 var(--head); color: var(--plum); }\n.promo small { display: block; color: var(--ink-2); font-size: 14px; margin-top: 2px; }\n.promo-go { margin-left: auto; flex: none; font: 700 15px/1 var(--head); color: var(--violet); white-space: nowrap; }\n@media (max-width: 560px) { .promo-go { display: none; } }\n\n.helpers { display: grid; gap: 12px; }\n@media (min-width: 800px) { .helpers { grid-template-columns: repeat(3, 1fr); gap: 18px; } }\n.helper { display: flex; flex-direction: column; gap: 8px; padding: 20px; border-radius: var(--r-lg); background: var(--lav); color: var(--ink); text-decoration: none; border: 1.5px solid transparent; }\n.helper:hover { border-color: var(--violet); }\n.helper b { font: 800 19px/1.25 var(--head); color: var(--plum); margin-top: 4px; }\n.helper span:not(.help-ic) { color: var(--ink-2); font-size: 15px; flex: 1; }\n.helper em { font: 700 15px/1 var(--head); font-style: normal; color: var(--violet); }\n\n/* квіз */\n.quiz { max-width: 720px; padding-top: 22px; padding-bottom: 40px; }\n.quiz-res { padding-top: 22px; padding-bottom: 40px; }\n.q-top { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; font-size: 14px; color: var(--ink-2); }\n.q-bar { height: 6px; border-radius: 3px; background: var(--lav-2); margin: 10px 0 26px; overflow: hidden; }\n.q-bar i { display: block; height: 100%; background: var(--violet); border-radius: 3px; transition: width .3s; }\n.q-h { font-size: clamp(24px, 4vw, 34px); font-weight: 800; margin: 6px 0 18px; }\n.q-opts { display: grid; gap: 10px; }\n@media (min-width: 560px) { .q-opts { grid-template-columns: 1fr 1fr; } }\n.q-opt { text-align: left; padding: 18px; border: 1.5px solid var(--lav-2); border-radius: var(--r-lg); background: var(--white); cursor: pointer; color: var(--ink); }\n.q-opt:hover { border-color: var(--violet); background: var(--lav); }\n.q-opt[aria-pressed=\"true\"] { border-color: var(--violet); box-shadow: inset 0 0 0 1px var(--violet); }\n.q-opt b { display: block; font: 700 17px/1.3 var(--head); }\n.q-opt small { display: block; color: var(--ink-2); margin-top: 4px; font-size: 14px; }\n.q-sizes { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; }\n.q-own { margin: 22px 0 14px; }\n.q-own label, .tp-field label, .tp-field .lbl { display: block; font: 700 15px/1.3 var(--head); margin-bottom: 8px; }\n.q-own-row { display: flex; gap: 8px; }\n.q-own input, .tp-field input { flex: 1; width: 100%; border: 1.5px solid var(--lav-2); border-radius: var(--r); padding: 12px; font-size: 16px; }\n.q-own input:focus, .tp-field input:focus { outline: none; border-color: var(--violet); }\n.q-res-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 22px; }\n.link-btn { border: 0; background: none; color: var(--violet); font: 600 14px/1.4 var(--body); cursor: pointer; padding: 0; text-decoration: underline; }\n\n.rc-grid { display: grid; gap: 16px; }\n@media (min-width: 640px) { .rc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n@media (min-width: 1000px) { .rc-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; } }\n.rc { position: relative; display: flex; flex-direction: column; border: 1.5px solid var(--lav-2); border-radius: var(--r-lg); overflow: hidden; background: var(--white); }\n.rc:first-child { border-color: var(--violet); }\n.rc-grid.three .rc:first-child { border-color: var(--lav-2); }\n.rc-grid.three .rc:nth-child(2) { border-color: var(--violet); }\n.rc-tier { background: var(--plum); color: var(--white); font: 700 14px/1 var(--head); padding: 10px 14px; letter-spacing: .02em; }\n.rc-grid.three .rc:nth-child(2) .rc-tier { background: var(--violet); }\n.rc-img { position: relative; display: block; aspect-ratio: 4/3; background: var(--lav); }\n.rc-img img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }\n.rc-badge { position: absolute; right: 10px; top: 10px; background: var(--violet); color: #fff; font: 700 12px/1 var(--head); padding: 6px 9px; border-radius: 999px; }\n.rc-body { display: flex; flex-direction: column; gap: 6px; padding: 14px; flex: 1; }\n.rc-name { font: 700 16px/1.3 var(--head); color: var(--ink); text-decoration: none; }\n.rc-name:hover { color: var(--violet); }\n.rc-why { list-style: none; padding: 0; margin: 4px 0; display: grid; gap: 4px; font-size: 14px; color: var(--ink-2); flex: 1; }\n.rc-why li { position: relative; padding-left: 20px; }\n.rc-why li::before { content: '✓'; position: absolute; left: 0; color: var(--ok); font-weight: 700; }\n.rc-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }\n.rc-actions .btn { padding: 11px 10px; font-size: 14px; }\n\n.tp-form { display: grid; gap: 20px; margin: 18px 0 26px; padding: 18px; border-radius: var(--r-lg); background: var(--lav); }\n@media (min-width: 860px) { .tp-form { grid-template-columns: 1.1fr 1fr; } }\n.tp-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }\n.chip-l { border: 1.5px solid var(--lav-2); background: var(--white); color: var(--ink); border-radius: 999px; padding: 7px 12px; font: 600 13px/1 var(--head); cursor: pointer; }\n.chip-l:hover { border-color: var(--violet); }\n.chip-l[aria-pressed=\"true\"] { background: var(--violet); border-color: var(--violet); color: #fff; }\n.seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }\n.seg button { text-align: left; padding: 10px; border: 1.5px solid var(--lav-2); border-radius: var(--r); background: var(--white); cursor: pointer; color: var(--ink); }\n.seg button b { display: block; font: 700 14px/1.2 var(--head); }\n.seg button small { display: block; font-size: 12px; color: var(--ink-2); margin-top: 3px; }\n.seg button[aria-checked=\"true\"] { border-color: var(--violet); box-shadow: inset 0 0 0 1px var(--violet); background: #fff; }\n.tp-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px; }\n.tp-head h2 { font-size: 22px; font-weight: 800; }\n.tp-head a { font-weight: 600; }\n.tp-hint { padding: 26px; text-align: center; color: var(--ink-2); border: 1.5px dashed var(--lav-2); border-radius: var(--r-lg); }\nmain { padding-bottom: 70px; }\n.card-img:has(img.ok)::after { display: none; }\n","favicon.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"12\" fill=\"#573D79\"/><rect x=\"12\" y=\"20\" width=\"40\" height=\"30\" rx=\"4\" fill=\"#fff\"/><rect x=\"16\" y=\"24\" width=\"14\" height=\"7\" rx=\"2\" fill=\"#41ABC2\"/><rect x=\"34\" y=\"24\" width=\"14\" height=\"7\" rx=\"2\" fill=\"#41ABC2\"/></svg>\n"};

// ===== server.js =====
// Інтернет-магазин 101matras: каталог з вигрузки Хорошопа, кошик, замовлення в KeyCRM, оплата monobank.
const express = require('express');
const compression = require('compression');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const S = __req('settings');
const { parseFeed, mergeCatalogs, TYPE_NAMES } = __req('feed');
const keycrm = __req('keycrm');
const mono = __req('monobank');
const parts = __req('monoparts');
const np = __req('novaposhta');

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');
if (!S.seoIndex) app.use((req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); });
app.use(compression());
app.use(express.json({ limit: '200kb', verify: (req, res, buf) => { req.rawBody = buf; } }));

// ===================================================================
// Каталог: завантаження й періодичне оновлення
// ===================================================================
// Перша вигрузка — основна (Хорошоп), далі — додаткові фабрики. Кожна живе окремо:
// якщо одна не відкрилась, решта оновлюються, а в неї лишаються останні вдалі товари.
const FEEDS = [
  { n: 1, name: 'Хорошоп', url: S.feedUrl, file: process.env.FEED_FILE, prefix: '' },
  ...S.extraFeeds.filter((f) => f.n !== 1).map((f) => ({ ...f, prefix: `f${f.n}-` })),
].map((f) => ({ ...f, cache: path.join(os.tmpdir(), `101matras-catalog-cache${f.n > 1 ? '-' + crypto.createHash('sha1').update(f.url).digest('hex').slice(0, 10) : ''}.xml`), parsed: null, updatedAt: null, error: null }));
let catalog = null; // {products, descriptions, variantIndex, categories, stats}
let catalogInfo = { updatedAt: null, lastError: null, source: null };
let catalogJson = null; // готова відповідь для /api/catalog

const imgHosts = new Set(); // сайти, з яких беремо фото: лише ті, що є у вигрузках

function setFeed(f, xml, source) {
  const c = parseFeed(xml, f.prefix);
  if (!c.products.length) throw new Error('У вигрузці не знайдено жодного товару');
  f.parsed = c;
  if (source !== 'cache') { f.updatedAt = new Date().toISOString(); f.error = null; }
  console.log(`[feed] ${f.name} (${source}): моделей ${c.stats.models}, розмірів ${c.stats.variants} (пропущено «під замовлення м²»: ${c.stats.skippedCustom})`);
}

function rebuildCatalog() {
  const ready = FEEDS.filter((f) => f.parsed);
  if (!ready.length) return;
  const c = mergeCatalogs(ready.map((f) => f.parsed));
  for (const p of c.products) {
    for (const u of [...p.pics, ...p.variants.flatMap((v) => v.pics || [])]) { try { imgHosts.add(new URL(u).hostname); } catch {} }
  }
  catalog = c;
  catalogInfo = { updatedAt: new Date().toISOString(), lastError: null };
  const brands = [...new Set(c.products.map((p) => p.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  catalogJson = JSON.stringify({
    updatedAt: catalogInfo.updatedAt,
    categories: c.categories,
    brands,
    products: c.products.map(({ siteUrl, ...p }) => p),
  });
}

async function fetchFeed(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; 101matras-shop/1.0)' },
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) throw new Error(`Сервер відповів ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const enc = (buf.subarray(0, 200).toString('latin1').match(/encoding=["']([\w-]+)["']/i) || [])[1] || 'utf-8';
  return new TextDecoder(enc).decode(buf);
}

async function loadFeed() {
  let ok = true;
  for (const f of FEEDS) {
    try {
      const xml = f.file ? fs.readFileSync(f.file, 'utf8') : await fetchFeed(f.url);
      setFeed(f, xml, f.file ? 'file' : 'url');
      try { fs.writeFileSync(f.cache, xml); } catch {}
    } catch (e) {
      ok = false;
      f.error = `${new Date().toISOString()} ${e.message}`;
      console.error(`[feed] ${f.name}: помилка:`, e.message);
      if (!f.parsed && fs.existsSync(f.cache)) {
        try { setFeed(f, fs.readFileSync(f.cache, 'utf8'), 'cache'); } catch {}
      }
    }
    // основну вигрузку показуємо одразу, не чекаючи решти
    if (f.parsed) rebuildCatalog();
  }
  return ok;
}

async function feedLoop() {
  const ok = await loadFeed();
  // якщо не вдалося — пробуємо знову за 2 хв, інакше — за розкладом
  // (додаткова фабрика не відповіла — за 15 хв, щоб не навантажувати Хорошоп)
  setTimeout(feedLoop, (ok ? S.feedRefreshMin : FEEDS[0].error ? 2 : Math.min(15, S.feedRefreshMin)) * 60e3);
}

const needCatalog = (req, res, next) =>
  catalog ? next() : res.status(503).json({ error: 'Каталог ще завантажується, спробуйте за хвилину' });

// ===================================================================
// API каталогу
// ===================================================================
app.get('/api/config', (req, res) => {
  res.json({
    shopName: S.shopName,
    phone: S.shopPhone,
    stores: S.stores,
    payOnline: mono.enabled(),
    payParts: parts.enabled(),
    partsMax: Math.max(0, ...S.partsCounts),
    partsMinSum: S.partsMinSum,
    courierPrice: S.courierPrice,
    npSearch: np.enabled(),
    help: { tg: S.tgConsultBot, viber: S.viberPhone, instagram: S.instagramUrl },
  });
});

// Службова перевірка: версія файлу і НАЗВИ змінних, які бачить сервер (без значень)
const VERSION = '2026-12-25-noindex';
app.get('/api/diag', (req, res) => {
  const skip = /^(PATH|HOME|HOSTNAME|PWD|SHLVL|TERM|LANG|_|NODE_|NPM_|YARN_|npm_|NIXPACKS|RAILPACK|RAILWAY_|HOST$|PORT$|OLDPWD|LD_|SSL_|CA_|MISE|BUN_)/;
  res.json({
    version: VERSION,
    service: process.env.RAILWAY_SERVICE_NAME || null,
    variables: Object.keys(process.env).filter((k) => !skip.test(k)).sort(),
    monoTokenFound: !!S.monoToken,
    keycrmKeyFound: !!S.keycrmToken,
    partsConfigured: parts.enabled(),
    badSizes: catalog ? catalog.badSizes || [] : [],
    feeds: FEEDS.map((f) => ({ n: f.n, name: f.name, models: f.parsed ? f.parsed.stats.models : 0, ok: !!f.parsed && !f.error })),
  });
});

app.get('/api/catalog', needCatalog, (req, res) => {
  res.set('Cache-Control', 'public, max-age=300');
  res.type('json').send(catalogJson);
});

app.get('/api/product/:id', needCatalog, (req, res) => {
  const p = catalog.products.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Товар не знайдено' });
  const { siteUrl, ...rest } = p;
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ ...rest, description: catalog.descriptions[p.id] || '' });
});

// ===================================================================
// Нова пошта
// ===================================================================
app.get('/api/np/cities', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!np.enabled() || q.length < 2) return res.json([]);
  try { res.json(await np.searchCities(q)); } catch (e) { console.error(e.message); res.json([]); }
});

app.get('/api/np/warehouses', async (req, res) => {
  const city = String(req.query.city || '');
  if (!np.enabled() || !city) return res.json([]);
  try { res.json(await np.warehouses(city, String(req.query.q || ''))); } catch (e) { console.error(e.message); res.json([]); }
});

// ===================================================================
// Замовлення
// ===================================================================
const ORDERS_FILE = path.join(process.env.DATA_DIR || os.tmpdir(), '101matras-orders.jsonl');
const orders = new Map(); // ref -> {ref, keycrmId, total, paid, invoiceId, createdAt}
const partsIndexLater = [];

function saveOrderLog(o) {
  try { fs.appendFileSync(ORDERS_FILE, JSON.stringify(o) + '\n'); } catch {}
}

// Після перезапуску відновлюємо замовлення з журналу (щоб статуси оплат і заявок не губилися)
try {
  for (const line of fs.readFileSync(ORDERS_FILE, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const o = JSON.parse(line);
      if (!o.ref || o.failed) continue;
      const { customer, delivery, items, ...rest } = o;
      orders.set(o.ref, Object.assign(orders.get(o.ref) || {}, rest));
    } catch {}
  }
  for (const o of orders.values()) if (o.partsOrderId) partsIndexLater.push([o.partsOrderId, o.ref]);
} catch {}

function normalizePhone(p) {
  const d = String(p || '').replace(/\D/g, '');
  if (/^380\d{9}$/.test(d)) return '+' + d;
  if (/^0\d{9}$/.test(d)) return '+38' + d;
  if (/^\d{9}$/.test(d)) return '+380' + d;
  return null;
}

const rate = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (rate.get(ip) || []).filter((t) => t > now - 10 * 60e3);
  list.push(now);
  rate.set(ip, list);
  if (rate.size > 5000) rate.clear();
  return list.length > 8;
}

const clean = (s, n = 200) => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

function baseUrl(req) {
  return S.publicUrl || `${req.protocol}://${req.get('host')}`;
}

async function sendTelegram(text) {
  if (!S.tgBotToken || !S.tgChatId) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${S.tgBotToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: S.tgChatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(10000),
    });
    return r.ok;
  } catch (e) {
    console.error('[tg]', e.message);
    return false;
  }
}

const DELIVERY_NAMES = { np: 'Нова пошта — відділення / поштомат', np_courier: "Нова пошта — кур'єр за адресою", pickup: 'Самовивіз з магазину' };
const PAY_NAMES = { parts: 'Покупка частинами monobank', online: 'Оплата карткою онлайн (monobank)', cod: 'Накладений платіж (оплата при отриманні)', store: 'Оплата в магазині' };

app.post('/api/order', needCatalog, async (req, res) => {
  try {
    if (rateLimited(req.ip)) return res.status(429).json({ error: 'Забагато спроб. Спробуйте трохи пізніше або зателефонуйте нам.' });
    const b = req.body || {};
    if (b.website) return res.json({ ok: true, ref: 'x' }); // пастка для ботів

    // --- товари: ціни беремо лише з каталогу ---
    const items = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    const lines = [];
    for (const it of items) {
      const hit = catalog.variantIndex[String(it.id)];
      const qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
      if (!hit) return res.status(400).json({ error: 'Деякий товар у кошику більше недоступний. Оновіть кошик.', staleId: it.id });
      lines.push({ p: hit.product, v: hit.variant, qty });
    }
    if (!lines.length) return res.status(400).json({ error: 'Кошик порожній' });
    const goodsTotal = lines.reduce((s, l) => s + l.v.price * l.qty, 0);

    // --- покупець ---
    const c = b.customer || {};
    const firstName = clean(c.firstName, 60);
    const lastName = clean(c.lastName, 60);
    const phone = normalizePhone(c.phone);
    const email = clean(c.email, 120);
    if (!firstName || !lastName) return res.status(400).json({ error: "Вкажіть ім'я та прізвище" });
    if (!phone) return res.status(400).json({ error: 'Вкажіть коректний номер телефону' });
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Перевірте email' });

    // --- доставка ---
    const d = b.delivery || {};
    const method = ['np', 'np_courier', 'pickup'].includes(d.method) ? d.method : null;
    if (!method) return res.status(400).json({ error: 'Оберіть спосіб доставки' });
    const city = clean(d.cityName, 120);
    const warehouse = clean(d.warehouseName, 200);
    const address = clean(d.address, 200);
    const store = S.stores.includes(d.store) ? d.store : null;
    if (method === 'np' && (!city || !warehouse)) return res.status(400).json({ error: 'Вкажіть місто та відділення Нової пошти' });
    if (method === 'np_courier' && (!city || !address)) return res.status(400).json({ error: 'Вкажіть місто та адресу доставки' });
    if (method === 'pickup' && !store) return res.status(400).json({ error: 'Оберіть магазин для самовивозу' });

    // Доставка: відділення / поштомат НП і самовивіз — безкоштовно, курʼєр НП — фіксована ціна
    const shippingPrice = method === 'np_courier' ? S.courierPrice : 0;
    const total = goodsTotal + shippingPrice;

    // --- оплата ---
    let pay = b.payment;
    const allowed = method === 'pickup' ? ['store'] : ['cod'];
    if (mono.enabled()) allowed.unshift('online');
    if (parts.enabled() && total >= S.partsMinSum) allowed.unshift('parts');
    if (!allowed.includes(pay)) return res.status(400).json({ error: 'Оберіть спосіб оплати' });
    // Покупка частинами: спершу перевіряємо, чи є клієнт у monobank — щоб не створювати зайве замовлення
    if (pay === 'parts' && (await parts.clientFound(phone)) === false) {
      return res.status(400).json({ error: `Номер ${phone} не знайдено в monobank. Покупка частинами доступна лише клієнтам monobank — вкажіть номер, на який відкрито картку monobank, або оберіть інший спосіб оплати.` });
    }

    const comment = clean(b.comment, 1000);
    const ref = 'S' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();
    const fullName = `${lastName} ${firstName}`;

    const deliveryLine = method === 'pickup' ? `${DELIVERY_NAMES[method]}: ${store}`
      : method === 'np' ? `${DELIVERY_NAMES[method]}: ${city}, ${warehouse}` : `${DELIVERY_NAMES[method]}: ${city}, ${address}`;

    const managerComment = [
      `Замовлення з інтернет-магазину (${ref})`,
      `Оплата: ${PAY_NAMES[pay]}`,
      `Вартість доставки: ${shippingPrice ? shippingPrice + ' грн (курʼєр)' : 'безкоштовно'}`,
      `Доставка: ${deliveryLine}`,
      ...lines.filter((l) => !l.v.av).length ? ['Є позиції «під замовлення» — уточнити термін у постачальника'] : [],
    ].join('\n');

    // «м. Львів, Львівська обл.» → місто «Львів», область «Львівська обл.»
    const cityParts = city.split(',').map((x) => x.trim());
    const cityShort = (cityParts[0] || city).replace(/^(м\.|смт|с\.|селище|село)\s*/i, '').trim();
    const region = cityParts.find((x) => /обл\./i.test(x)) || '';

    const shipping = { recipient_full_name: fullName, recipient_phone: phone };
    if (method === 'pickup') {
      Object.assign(shipping, { shipping_service: 'Самовивіз', shipping_receive_point: store, shipping_address_city: store.split(',')[0] });
    } else {
      // delivery_service_id: служба доставки в KeyCRM (1 = «Новою поштою на Склад», як у сервера Мономаркету).
      // Без неї KeyCRM не показує блок доставки в замовленні.
      Object.assign(shipping, {
        delivery_service_id: +(process.env.KEYCRM_NP_DELIVERY_ID || 1),
        shipping_service: 'Нова Пошта',
        shipping_address_city: cityShort,
        shipping_address_region: region,
        shipping_address_country: 'Україна',
      });
      if (method === 'np') {
        shipping.shipping_receive_point = warehouse;
        if (d.warehouseRef) shipping.warehouse_ref = clean(d.warehouseRef, 60);
      } else {
        shipping.shipping_secondary_line = address;
        if (process.env.KEYCRM_NP_COURIER_ID) shipping.delivery_service_id = +process.env.KEYCRM_NP_COURIER_ID;
      }
    }

    const payload = {
      source_uuid: ref,
      buyer: { full_name: fullName, phone, ...(email ? { email } : {}) },
      buyer_comment: comment || undefined,
      manager_comment: managerComment,
      ...(shippingPrice ? { shipping_price: shippingPrice } : {}),
      shipping,
      products: lines.map((l) => ({
        sku: l.v.sku,
        name: `${l.p.name}${l.v.label && l.v.label !== 'Стандарт' ? ' ' + l.v.label.replace('×', 'х') : ''}${l.v.opt ? ' ' + l.v.opt : ''}`,
        price: l.v.price,
        quantity: l.qty,
        picture: (l.v.pics || l.p.pics || [])[0],
        properties: [
          ...(l.v.label && l.v.label !== 'Стандарт' ? [{ name: 'Розмір', value: l.v.label }] : []),
          ...(l.v.opt ? [{ name: 'Варіант', value: l.v.opt }] : []),
        ],
      })),
    };

    // --- 1) KeyCRM ---
    let keycrmId = null;
    let keycrmError = null;
    if (S.keycrmToken) {
      try {
        const r = await keycrm.createOrder(payload);
        keycrmId = r.id || (r.data && r.data.id) || null;
      } catch (e) {
        keycrmError = e.message;
        console.error('[order] KeyCRM:', e.message);
      }
    } else keycrmError = 'KEYCRM_API_KEY не задано';

    // --- 2) Telegram (копія / запасний канал) ---
    const tgText = [
      `🛒 Нове замовлення ${keycrmId ? '№' + keycrmId : ref}${keycrmError ? ' ⚠️ НЕ потрапило в KeyCRM' : ''}`,
      `${fullName}, ${phone}${email ? ', ' + email : ''}`,
      deliveryLine,
      PAY_NAMES[pay],
      ...lines.map((l) => `• ${l.p.name} ${l.v.label}${l.v.opt ? ' ' + l.v.opt : ''} × ${l.qty} = ${l.v.price * l.qty} грн (арт. ${l.v.sku})`),
      shippingPrice ? `Доставка курʼєром: ${shippingPrice} грн` : 'Доставка: безкоштовно',
      `Разом: ${total} грн`,
      comment ? `Коментар: ${comment}` : '',
    ].filter(Boolean).join('\n');
    const tgOk = await sendTelegram(tgText);

    if (!keycrmId && !tgOk) {
      saveOrderLog({ ref, failed: true, payload, total, at: new Date().toISOString() });
      return res.status(502).json({ error: `Не вдалося оформити замовлення. Будь ласка, зателефонуйте нам${S.shopPhone ? ' ' + S.shopPhone : ''} — ми все оформимо.` });
    }

    const order = { ref, keycrmId, total, paid: false, invoiceId: null, pay, createdAt: new Date().toISOString() };
    orders.set(ref, order);
    saveOrderLog({ ...order, customer: { fullName, phone }, delivery: deliveryLine, items: payload.products.map((p) => [p.sku, p.quantity, p.price]) });

    // --- 3) Оплата онлайн ---
    let payUrl = null;
    if (pay === 'online') {
      try {
        const base = baseUrl(req);
        const inv = await mono.createInvoice({
          amount: total,
          reference: `${keycrmId || 0}|${ref}`,
          destination: `Оплата замовлення ${keycrmId ? '№' + keycrmId : ref} в ${S.shopName}`,
          redirectUrl: `${base}/order/${ref}`,
          webHookUrl: `${base}/api/mono/webhook`,
        });
        order.invoiceId = inv.invoiceId;
        payUrl = inv.pageUrl;
        if (keycrmId) keycrm.appendManagerComment(keycrmId, `monobank рахунок: ${inv.invoiceId} (очікує оплати)`);
      } catch (e) {
        console.error('[order] monobank:', e.message);
        if (keycrmId) keycrm.appendManagerComment(keycrmId, '⚠️ Не вдалося створити рахунок monobank — звʼязатися з клієнтом щодо оплати');
        sendTelegram(`⚠️ Замовлення ${keycrmId || ref}: не вдалося створити рахунок monobank (${e.message})`);
      }
    }

    // --- 4) Покупка частинами ---
    let partsError = null;
    if (pay === 'parts') {
      order.partsPhone = phone;
      order.partsProducts = [
        ...lines.map((l) => ({ name: `${l.p.name}${l.v.label && l.v.label !== 'Стандарт' ? ' ' + l.v.label : ''}${l.v.opt ? ' ' + l.v.opt : ''}`, count: l.qty, price: l.v.price })),
        ...(shippingPrice ? [{ name: 'Доставка курʼєром Нової пошти', count: 1, price: shippingPrice }] : []),
      ];
      partsError = await startParts(order, baseUrl(req));
    }

    res.json({ ok: true, ref, number: keycrmId || ref, total, payUrl, payFailed: pay === 'online' && !payUrl, parts: pay === 'parts', partsError });
  } catch (e) {
    console.error('[order] fatal', e);
    res.status(500).json({ error: 'Сталася помилка. Спробуйте ще раз або зателефонуйте нам.' });
  }
});

// ===================================================================
// Покупка частинами monobank
// ===================================================================
const partsIndex = new Map(partsIndexLater); // order_id банку -> ref

// Створити заявку в банку. Повертає текст помилки для клієнта або null
async function startParts(o, base) {
  o.partsAttempt = (o.partsAttempt || 0) + 1;
  o.partsState = 'IN_PROCESS';
  o.partsSub = 'CREATING';
  try {
    const id = await parts.createOrder({
      storeOrderId: o.partsAttempt > 1 ? `${o.ref}-${o.partsAttempt}` : o.ref,
      phone: o.partsPhone,
      total: o.total,
      invoiceNumber: o.keycrmId || o.ref,
      products: o.partsProducts,
      callbackUrl: `${base}/api/parts/callback`,
    });
    o.partsOrderId = id;
    o.partsSub = 'WAITING_FOR_CLIENT';
    partsIndex.set(id, o.ref);
    saveOrderLog(o);
    if (o.keycrmId) keycrm.appendManagerComment(o.keycrmId, `Покупка частинами monobank: заявка ${id} — чекаємо підтвердження клієнта в застосунку`).catch(() => {});
    return null;
  } catch (e) {
    console.error('[parts] create:', e.message, e.traceId || '');
    o.partsState = 'FAIL';
    o.partsSub = 'CREATE_ERROR';
    saveOrderLog(o);
    if (o.keycrmId) keycrm.appendManagerComment(o.keycrmId, `⚠️ Не вдалося створити заявку Покупки частинами: ${e.message}`).catch(() => {});
    sendTelegram(`⚠️ Замовлення ${o.keycrmId || o.ref}: не вдалося створити заявку Покупки частинами (${e.message})`);
    return 'Не вдалося створити заявку на Покупку частинами. Спробуйте ще раз або оберіть інший спосіб оплати — замовлення збережено.';
  }
}

// Обробка нового стану заявки (з callback або з опитування). Ідемпотентно.
const partsBusy = new Set();
async function applyPartsState(o, st) {
  if (!o || !st || !st.state) return;
  if (st.order_id && o.partsOrderId && String(st.order_id) !== o.partsOrderId) return; // стара спроба
  if (o.partsState === 'SUCCESS') return; // завершене не перезаписуємо
  const prev = `${o.partsState}/${o.partsSub}`;
  o.partsState = st.state;
  o.partsSub = st.order_sub_state || st.state;
  const now = `${o.partsState}/${o.partsSub}`;
  if (prev === now && !(now === 'IN_PROCESS/WAITING_FOR_STORE_CONFIRM' && S.partsAutoConfirm)) return;
  if (partsBusy.has(o.ref)) return;
  partsBusy.add(o.ref);
  try {
    const num = o.keycrmId || o.ref;
    if (now === 'IN_PROCESS/WAITING_FOR_STORE_CONFIRM') {
      if (S.partsAutoConfirm) {
        try {
          const r = await parts.confirm(o.partsOrderId);
          o.partsState = r.state || 'SUCCESS';
          o.partsSub = r.order_sub_state || 'ACTIVE';
        } catch (e) {
          console.error('[parts] confirm:', e.message);
          sendTelegram(`⚠️ Замовлення ${num}: клієнт погодив Покупку частинами, але автопідтвердження не пройшло (${e.message}). Підтвердіть на сторінці /admin`);
        }
      } else {
        if (o.keycrmId) keycrm.appendManagerComment(o.keycrmId, `🟡 Клієнт погодив Покупку частинами (заявка ${o.partsOrderId}). Після відправки товару підтвердіть видачу на сторінці /admin`).catch(() => {});
        sendTelegram(`🟡 Замовлення ${num}: клієнт погодив Покупку частинами на ${o.total} грн. Після відправки підтвердіть видачу на /admin`);
      }
    }
    if (o.partsState === 'SUCCESS' && !o.paid) {
      o.paid = true;
      if (o.keycrmId) {
        try { await keycrm.addPayment(o.keycrmId, { amount: o.total, description: `monobank Покупка частинами ${o.partsOrderId}` }); }
        catch (e) { console.error('[parts] KeyCRM payment:', e.message); await keycrm.appendManagerComment(o.keycrmId, `✅ ОПЛАЧЕНО Покупкою частинами monobank ${o.total} грн (заявка ${o.partsOrderId})`).catch(() => {}); }
      }
      sendTelegram(`✅ Покупка частинами оформлена: ${o.total} грн — замовлення ${num} (заявка ${o.partsOrderId})`);
    } else if (o.partsState === 'FAIL') {
      const why = parts.failText(o.partsSub);
      if (o.keycrmId) keycrm.appendManagerComment(o.keycrmId, `❌ Покупка частинами не оформлена: ${o.partsSub} — ${why}`).catch(() => {});
      sendTelegram(`❌ Замовлення ${num}: Покупка частинами не оформлена (${o.partsSub}). Звʼязатися з клієнтом щодо оплати.`);
    }
    saveOrderLog(o);
  } finally {
    partsBusy.delete(o.ref);
  }
}

app.post('/api/parts/callback', async (req, res) => {
  const sig = req.get('signature');
  if (!parts.verifyCallback(req.rawBody, sig)) {
    console.error('[parts] callback з неправильним підписом');
    return res.sendStatus(403);
  }
  res.sendStatus(200);
  const b = req.body || {};
  const id = String(b.order_id || b.orderId || '');
  const o = orders.get(partsIndex.get(id));
  if (!o) { console.error('[parts] callback для невідомої заявки', id); return; }
  try {
    // не віримо тілу на слово — перепитуємо стан у банку
    const st = await parts.state(id).catch(() => ({ order_id: id, state: b.state || b.orderState, order_sub_state: b.order_sub_state }));
    await applyPartsState(o, st);
  } catch (e) { console.error('[parts] callback:', e.message); }
});

// Повторна спроба Покупки частинами (після відмови)
app.post('/api/order/:ref/parts', async (req, res) => {
  const o = orders.get(req.params.ref);
  if (!o || o.paid || !o.partsPhone || !parts.enabled()) return res.status(400).json({ error: 'Покупка частинами недоступна' });
  if (o.partsState === 'IN_PROCESS' && o.partsSub !== 'CREATING') return res.json({ ok: true });
  if ((o.partsAttempt || 0) >= 5) return res.status(400).json({ error: 'Забагато спроб. Зателефонуйте нам, будь ласка.' });
  const err = await startParts(o, baseUrl(req));
  if (err) return res.status(502).json({ error: err });
  res.json({ ok: true });
});

// Позначити оплату (ідемпотентно)
const paidInvoices = new Set();
async function handlePaidInvoice(st) {
  if (!st || st.status !== 'success' || paidInvoices.has(st.invoiceId)) return;
  paidInvoices.add(st.invoiceId);
  const [kid, ref] = String(st.reference || '').split('|');
  const amount = (st.finalAmount || st.amount || 0) / 100;
  const o = orders.get(ref);
  if (o) o.paid = true;
  const keycrmId = +kid || (o && o.keycrmId);
  if (keycrmId) {
    try {
      const existing = await keycrm.getOrder(keycrmId).catch(() => null);
      const already = existing && (existing.payments || []).some((p) => p.status === 'paid' && String(p.description || '').includes(st.invoiceId));
      if (!already) await keycrm.addPayment(keycrmId, { amount, description: `monobank ${st.invoiceId}` });
    } catch (e) {
      console.error('[pay] KeyCRM payment:', e.message);
      await keycrm.appendManagerComment(keycrmId, `✅ ОПЛАЧЕНО monobank ${amount} грн (рахунок ${st.invoiceId})`);
    }
  }
  sendTelegram(`✅ Оплачено ${amount} грн — замовлення ${keycrmId || ref} (monobank ${st.invoiceId})`);
}

app.post('/api/mono/webhook', async (req, res) => {
  res.sendStatus(200);
  const invoiceId = req.body && req.body.invoiceId;
  if (!invoiceId || !mono.enabled()) return;
  try {
    const st = await mono.invoiceStatus(invoiceId); // перевіряємо в банку, а не віримо тілу запиту
    await handlePaidInvoice(st);
  } catch (e) {
    console.error('[webhook]', e.message);
  }
});

app.get('/api/order/:ref', async (req, res) => {
  const o = orders.get(req.params.ref);
  if (!o) return res.json({ found: false });
  if (o.partsOrderId && o.partsState === 'IN_PROCESS' && parts.enabled()) {
    try { await applyPartsState(o, await parts.state(o.partsOrderId)); } catch (e) { console.error('[parts status]', e.message); }
  }
  if (o.invoiceId && !o.paid && mono.enabled()) {
    try {
      const st = await mono.invoiceStatus(o.invoiceId);
      o.payStatus = st.status;
      await handlePaidInvoice(st);
    } catch (e) { console.error('[status]', e.message); }
  }
  res.json({
    found: true, number: o.keycrmId || o.ref, total: o.total, pay: o.pay, paid: o.paid, payStatus: o.payStatus || null,
    parts: o.partsPhone ? { state: o.partsState || null, sub: o.partsSub || null, phone: o.partsPhone, error: o.partsState === 'FAIL' ? (o.partsSub === 'CREATE_ERROR' ? 'Не вдалося створити заявку в банку.' : parts.failText(o.partsSub)) : null } : null,
    payOnline: mono.enabled(),
  });
});

// Повторна спроба оплати (якщо клієнт закрив сторінку банку)
app.post('/api/order/:ref/pay', async (req, res) => {
  const o = orders.get(req.params.ref);
  if (!o || o.paid || !mono.enabled()) return res.status(400).json({ error: 'Оплата недоступна' });
  try {
    const base = baseUrl(req);
    const inv = await mono.createInvoice({
      amount: o.total,
      reference: `${o.keycrmId || 0}|${o.ref}`,
      destination: `Оплата замовлення ${o.keycrmId ? '№' + o.keycrmId : o.ref} в ${S.shopName}`,
      redirectUrl: `${base}/order/${o.ref}`,
      webHookUrl: `${base}/api/mono/webhook`,
    });
    o.invoiceId = inv.invoiceId;
    res.json({ payUrl: inv.pageUrl });
  } catch (e) {
    res.status(502).json({ error: 'Не вдалося створити оплату, спробуйте пізніше' });
  }
});

// ===================================================================
// Сторінка перевірки налаштувань для власника: /admin?key=...
// ===================================================================
app.get('/admin', async (req, res) => {
  if (!S.adminKey || req.query.key !== S.adminKey) {
    return res.status(403).type('html').send('<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">Доступ закрыт. Откройте адрес вида <b>/admin?key=ВАШ_ADMIN_KEY</b> (переменная ADMIN_KEY на Railway).</p>');
  }
  const row = (ok, title, text) => `<tr><td>${ok === true ? '✅' : ok === false ? '❌' : '⚪'}</td><td><b>${title}</b></td><td>${text}</td></tr>`;
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const rows = [];
  for (const f of FEEDS) {
    rows.push(row(f.error ? false : !!f.parsed, `Выгрузка ${f.n}: ${esc(f.name)}`, (f.parsed
      ? `Моделей: ${f.parsed.stats.models}, размеров: ${f.parsed.stats.variants}. Обновлена: ${f.updatedAt || 'из сохранённой копии'}.`
      : 'Ещё не загружена.') + (f.error ? '<br>Последняя ошибка: ' + esc(f.error) : '')));
  }
  if (catalog && FEEDS.length > 1) rows.push(row(true, 'Всего на сайте', `Моделей: ${catalog.stats.models}. Скрыто повторов (одинаковый артикул): ${catalog.duplicates || 0}`));

  if (S.keycrmToken) {
    try {
      const [src, pm] = await Promise.all([keycrm.listSources(), keycrm.listPaymentMethods().catch(() => [])]);
      const srcList = src.map((s) => `${s.id} — ${esc(s.name)}`).join('<br>');
      const pmList = pm.map((s) => `${s.id} — ${esc(s.name)}`).join('<br>');
      const le = keycrm.lastError();
      const leText = le ? `<br><br><b>Последняя ошибка при отправке заказа</b> (${esc(le.at)}): ${esc(le.message)}${le.first ? '<br>Первая попытка: ' + esc(le.first) : ''}${le.note ? '<br>' + esc(le.note) : ''}` : '';
      rows.push(row(true, 'KeyCRM', `Подключено.${leText}<br><br><b>Источники продаж</b> (ID — название). Сейчас используется: ${S.keycrmSourceId || 'выбирается автоматически'}<br>${srcList || '—'}<br><br><b>Способы оплаты</b>. Сейчас: ${S.keycrmPaymentMethodId || 'не задан (запишется как «monobank»)'}<br>${pmList || '—'}`));
    } catch (e) {
      rows.push(row(false, 'KeyCRM', 'Ключ задан, но KeyCRM ответил ошибкой: ' + esc(e.message)));
    }
  } else rows.push(row(false, 'KeyCRM', 'Не задан KEYCRM_API_KEY — заказы в KeyCRM не попадут'));

  if (mono.enabled()) {
    try {
      const d = await mono.merchantDetails();
      rows.push(row(true, 'monobank', `Подключено: ${esc(d.merchantName || d.merchantId || 'мерчант')}`));
    } catch (e) { rows.push(row(false, 'monobank', 'Токен задан, но банк ответил ошибкой: ' + esc(e.message))); }
  } else rows.push(row(null, 'monobank', 'Не подключено — на сайте доступны только наложенный платёж и оплата в магазине'));

  if (parts.enabled()) {
    try {
      await parts.clientFound('+380000000000');
      rows.push(row(true, 'Покупка частинами monobank', `Подключено (store-id: ${esc(S.partsStoreId)}). Платежей: ${S.partsCounts.join(', ')}. От ${S.partsMinSum} грн. Подтверждение выдачи: ${S.partsAutoConfirm ? 'автоматически' : 'вручную, кнопками ниже'}`));
    } catch (e) { rows.push(row(false, 'Покупка частинами monobank', esc(e.message))); }
    const waiting = [...orders.values()].filter((o) => o.partsOrderId && o.partsState === 'IN_PROCESS');
    if (waiting.length) {
      const k = encodeURIComponent(req.query.key);
      rows.push(row(null, 'Заявки «частинами» в работе', waiting.map((o) => `№${esc(o.keycrmId || o.ref)} — ${o.total} грн — ${esc(o.partsSub)}${o.partsSub === 'WAITING_FOR_STORE_CONFIRM' ? ` <form method="post" action="/admin/parts?key=${k}" style="display:inline"><input type="hidden" name="ref" value="${esc(o.ref)}"><button name="do" value="confirm">Подтвердить выдачу</button> <button name="do" value="reject">Отказать</button></form>` : ''}`).join('<br>')));
    }
  } else rows.push(row(null, 'Покупка частинами monobank', 'Не подключено — нужны переменные PARTS_STORE_ID и PARTS_SECRET'));

  try {
    const c = await np.searchCities('Київ');
    const note = np.keyBroken() ? ' (ключ NP_API_KEY просрочен — работает без ключа, это нормально)' : '';
    rows.push(row(c.length > 0, 'Нова пошта', (c.length ? 'Поиск городов и отделений работает' : 'Поиск ничего не вернул') + note));
  } catch (e) { rows.push(row(false, 'Нова пошта', esc(e.message))); }

  rows.push(row(S.tgBotToken && S.tgChatId ? true : null, 'Telegram-копия заказов', S.tgBotToken && S.tgChatId ? 'Включено' : 'Выключено (необязательно)'));
  rows.push(row(S.publicUrl ? true : null, 'Адрес магазина (PUBLIC_URL)', S.publicUrl || `не задан, определяется автоматически: ${esc(baseUrl(req))}`));

  res.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Проверка магазина</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#222}td{padding:10px;border-bottom:1px solid #eee;vertical-align:top}h1{font-size:22px}</style>
<h1>Проверка настроек магазина</h1><table>${rows.join('')}</table>
<p><a href="/admin?key=${encodeURIComponent(req.query.key)}&reload=1">Обновить каталог сейчас</a></p>`);
  if (req.query.reload) loadFeed();
});

app.post('/admin/parts', express.urlencoded({ extended: false }), async (req, res) => {
  if (!S.adminKey || req.query.key !== S.adminKey) return res.sendStatus(403);
  const o = orders.get(String(req.body.ref || ''));
  const back = `/admin?key=${encodeURIComponent(req.query.key)}`;
  if (!o || !o.partsOrderId) return res.redirect(back);
  try {
    const r = req.body.do === 'reject' ? await parts.reject(o.partsOrderId) : await parts.confirm(o.partsOrderId);
    await applyPartsState(o, { order_id: o.partsOrderId, ...r });
  } catch (e) {
    return res.status(502).type('html').send(`<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">Банк ответил ошибкой: ${String(e.message).replace(/</g, '&lt;')}<br><a href="${back}">Назад</a></p>`);
  }
  res.redirect(back);
});

// ===================================================================
// Фото товарів: стискаємо фото з Хорошопа у легкий WebP потрібного розміру.
// /img?w=480&u=<адреса фото>. Готові файли зберігаються на диску, щоб не стискати двічі.
// ===================================================================
let sharp = null;
try { sharp = require('sharp'); sharp.cache(false); sharp.concurrency(1); } catch { console.warn('[img] sharp не встановлено — фото віддаємо без стиснення'); }
const IMG_HOSTS = (process.env.IMG_HOSTS || '101matras.ua,www.101matras.ua').split(',').map((s) => s.trim()).filter(Boolean);
const IMG_WIDTHS = [160, 320, 480, 640, 960];
const IMG_DIR = path.join(os.tmpdir(), '101matras-img');
try { fs.mkdirSync(IMG_DIR, { recursive: true }); } catch {}
const imgJobs = new Map(); // однакові запити чекають одну обробку
let imgActive = 0;
const imgQueue = [];
const imgSlot = () => new Promise((r) => { if (imgActive < 3) { imgActive++; r(); } else imgQueue.push(r); });
const imgFree = () => { const n = imgQueue.shift(); if (n) n(); else imgActive--; };

async function makeImage(u, w, file) {
  await imgSlot();
  try {
    const r = await fetch(u, { headers: { 'User-Agent': '101matras-shop' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    if (!sharp) return { buf, type: r.headers.get('content-type') || 'image/jpeg' };
    // прозорий фон PNG робимо білим, щоб фото виглядало однаково на будь-якому фоні
    const out = await sharp(buf, { failOn: 'none' }).rotate().resize({ width: w, height: w, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }).webp({ quality: 78 }).toBuffer();
    fs.writeFile(file, out, () => {});
    return { buf: out, type: 'image/webp' };
  } finally { imgFree(); }
}

app.get('/img', async (req, res) => {
  const u = String(req.query.u || '');
  let host = '';
  try { const p = new URL(u); if (p.protocol === 'https:' || p.protocol === 'http:') host = p.hostname; } catch {}
  if (!IMG_HOSTS.includes(host) && !imgHosts.has(host)) return res.status(400).send('bad url');
  const want = parseInt(req.query.w, 10) || 480;
  const w = IMG_WIDTHS.find((x) => x >= want) || IMG_WIDTHS[IMG_WIDTHS.length - 1];
  const key = crypto.createHash('sha1').update(`${w}|${u}`).digest('hex');
  const file = path.join(IMG_DIR, key + '.webp');
  res.set('Cache-Control', 'public, max-age=2592000, immutable');
  if (sharp && fs.existsSync(file)) return res.type('image/webp').sendFile(file);
  try {
    if (!imgJobs.has(key)) imgJobs.set(key, makeImage(u, w, file).finally(() => setTimeout(() => imgJobs.delete(key), 1000)));
    const { buf, type } = await imgJobs.get(key);
    res.type(type).send(buf);
  } catch (e) {
    // не вдалося — відправляємо браузер по оригінал
    res.set('Cache-Control', 'no-store').redirect(302, u);
  }
});

// ===================================================================
// Сторінки сайту (SPA) з правильними meta-тегами для пошуковиків і соцмереж
// ===================================================================
const STATIC_FILES = { '/app.js': 'application/javascript', '/styles.css': 'text/css', '/favicon.svg': 'image/svg+xml' };
for (const [p, type] of Object.entries(STATIC_FILES)) {
  app.get(p, (req, res) => { res.set('Cache-Control', 'public, max-age=3600'); res.type(type).send(__ASSETS[p.slice(1)]); });
}

const INDEX = __ASSETS['index.html'];
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function renderIndex(req, meta) {
  const m = { title: `${S.shopName} — матраци, топери, подушки та ковдри з доставкою по Україні`, description: 'Інтернет-магазин 101matras: ортопедичні матраци, топери, подушки, ковдри та наматрацники. Доставка Новою поштою по всій Україні, оплата карткою або при отриманні.', image: '', ...meta };
  return INDEX
    .replace(/<title>[^<]*<\/title>/, `<title>${escAttr(m.title)}</title>`)
    .replace('<!--META-->', [
      S.seoIndex ? '' : '<meta name="robots" content="noindex">',
      `<meta name="description" content="${escAttr(m.description)}">`,
      `<meta property="og:title" content="${escAttr(m.title)}">`,
      `<meta property="og:description" content="${escAttr(m.description)}">`,
      m.image ? `<meta property="og:image" content="${escAttr(m.image)}">` : '',
      `<meta property="og:type" content="${m.image ? 'product' : 'website'}">`,
      `<link rel="canonical" href="${escAttr(baseUrl(req) + req.path)}">`,
    ].join('\n'));
}

app.get('/p/:id', (req, res) => {
  const p = catalog && catalog.products.find((x) => x.id === req.params.id);
  if (!p) return res.status(catalog ? 404 : 200).type('html').send(renderIndex(req, {}));
  res.type('html').send(renderIndex(req, {
    title: `${p.name} — від ${p.minPrice} грн | ${S.shopName}`,
    description: `${p.name} (${p.brand}). Розміри: ${p.variants.slice(0, 8).map((v) => v.label).join(', ')}. Ціна від ${p.minPrice} грн. Доставка по Україні.`,
    image: p.pics[0] || '',
  }));
});

app.get('/c/:type', (req, res) => {
  const name = TYPE_NAMES[req.params.type];
  res.type('html').send(renderIndex(req, name ? { title: `${name} — купити в інтернет-магазині ${S.shopName}` } : {}));
});

app.get('/sitemap.xml', (req, res) => {
  if (!S.seoIndex) return res.status(404).type('text').send('');
  const base = baseUrl(req);
  const urls = [base + '/', base + '/pidbir', base + '/pidbir-topera', ...Object.keys(TYPE_NAMES).map((t) => `${base}/c/${t}`), ...(catalog ? catalog.products.map((p) => `${base}/p/${p.id}`) : [])];
  res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc></url>`).join('')}</urlset>`);
});
// Сторінки навмисно НЕ забороняємо в robots.txt: інакше Google не зайде і не побачить noindex
app.get('/robots.txt', (req, res) => res.type('text').send(!S.seoIndex ? 'User-agent: *\nDisallow: /api/\nDisallow: /admin\n' : `User-agent: *\nDisallow: /api/\nDisallow: /admin\nDisallow: /cart\nDisallow: /checkout\nSitemap: ${baseUrl(req)}/sitemap.xml\n`));

app.get('/pidbir', (req, res) => res.type('html').send(renderIndex(req, { title: `Підбір матраца за 1 хвилину | ${S.shopName}`, description: 'Дайте відповідь на 7 простих питань — покажемо матраци, що підходять під вашу вагу, позу сну, розмір ліжка і бюджет.' })));
app.get('/pidbir-topera', (req, res) => res.type('html').send(renderIndex(req, { title: `Підбір топера за розміром | ${S.shopName}`, description: 'Вкажіть розмір дивана або матраца — покажемо три топери: економ, оптимальний і преміум.' })));
app.get(['/', '/cart', '/checkout', '/search', '/order/:ref', '/sale'], (req, res) => res.type('html').send(renderIndex(req, {})));
app.use((req, res) => res.status(404).type('html').send(renderIndex(req, { title: 'Сторінку не знайдено' })));

// ===================================================================
app.listen(S.port, () => {
  console.log(`[shop] запущено на порту ${S.port}`);
  console.log(`[shop] KeyCRM: ${S.keycrmToken ? 'так' : 'НІ'}, monobank: ${mono.enabled() ? 'так' : 'ні'}, НП: ${np.enabled() ? 'так' : 'ні'}, Telegram: ${S.tgBotToken ? 'так' : 'ні'}`);
  feedLoop();
});
