// Black Friday and Cyber Monday deals at UK stores, found and checked on 27 November 2026. Every price and usual
// price here was read on the store's own product page (the `url`); app/data/checks.js holds the time each page was
// last read and the price it showed. Prices in GBP, including VAT.
//
//   usualBasis  what the usual price is: 'amazon-was' (Amazon's "Was price"), 'store-was' (the store's previous
//               price) or 'rrp' (a list price shown on the Amazon page; for John Lewis price-matched items, the RRP
//               on the same product's Amazon page)
//   group       deals that are the same product at different stores share a group, so the site can compare them
//   claims      what a deals source (app/data/sources.js) said about this price, quoted from its page

const amazon = (asin) => `https://www.amazon.co.uk/dp/${asin}`;
const jl = (path) => `https://www.johnlewis.com/${path}`;
const currys = (path) => `https://www.currys.co.uk/products/${path}`;

export const deals = [
  // Headphones
  {
    id: 'airpods-pro-3-amazon', product: 'Apple AirPods Pro 3', brand: 'Apple', category: 'Headphones',
    store: 'Amazon', url: amazon('B0FQF32239'), price: 155.98, usual: 219, usualBasis: 'rrp', group: 'airpods-pro-3',
    claims: [{ source: 'techradar-amazon', kind: 'record-low', quote: "Apple's superb AirPods Pro 3 for a record-low price" }],
  },
  {
    id: 'airpods-pro-3-john-lewis', product: 'Apple AirPods Pro 3 with MagSafe Charging Case (USB-C)', brand: 'Apple',
    category: 'Headphones', store: 'John Lewis', url: jl('apple-airpods-pro-3-with-magsafe-charging-case-usb-c-white/p114325329'),
    price: 189, usual: 219, usualBasis: 'store-was', group: 'airpods-pro-3',
  },
  {
    id: 'sony-wh-1000xm6-amazon', product: 'Sony WH-1000XM6 noise-cancelling headphones, Black', brand: 'Sony',
    category: 'Headphones', store: 'Amazon', url: amazon('B0F2TT8Q7M'), price: 249.99, usual: 399, usualBasis: 'rrp',
    group: 'sony-wh-1000xm6',
    claims: [
      { source: 'techradar-headphones', kind: 'record-low', quote: 'now just £249 (was £399) at Amazon — which is £48 cheaper than even their lowest-seen price to date' },
      { source: 'whathifi', kind: 'record-low', quote: 'This is their best price ever – £150 less than their RRP' },
    ],
  },
  {
    id: 'sony-wh-1000xm6-john-lewis', product: 'Sony WH-1000XM6 noise-cancelling headphones, Black', brand: 'Sony',
    category: 'Headphones', store: 'John Lewis',
    url: jl('sony-wh-1000xm6-noise-cancelling-wireless-bluetooth-high-resolution-audio-over-ear-headphones-with-mic-remote/black/p113671309'),
    price: 249.99, usual: 399, usualBasis: 'rrp', group: 'sony-wh-1000xm6',
    condition: 'Black only at this price (price matched); other colours £298.',
  },
  {
    id: 'sony-wh-1000xm5-amazon', product: 'Sony WH-1000XM5 noise-cancelling headphones, Black', brand: 'Sony',
    category: 'Headphones', store: 'Amazon', url: amazon('B09Y2MYL5C'), price: 179.1, usual: 279, usualBasis: 'rrp',
    group: 'sony-wh-1000xm5',
  },
  {
    id: 'sony-wh-1000xm5-john-lewis', product: 'Sony WH-1000XM5 noise-cancelling headphones, Black', brand: 'Sony',
    category: 'Headphones', store: 'John Lewis',
    url: jl('sony-wh-1000xm5-noise-cancelling-wireless-bluetooth-high-resolution-audio-over-ear-headphones-with-mic-remote/black/p6229813'),
    price: 179.1, usual: 279, usualBasis: 'rrp', group: 'sony-wh-1000xm5',
    condition: 'Black and Pink at this price (price matched); Silver and Midnight Blue £199.',
  },
  {
    id: 'sony-wf-1000xm6-john-lewis', product: 'Sony WF-1000XM6 noise-cancelling earbuds', brand: 'Sony',
    category: 'Headphones', store: 'John Lewis',
    url: jl('sony-wf-1000xm6-noise-cancelling-true-wireless-bluetooth-sweat-weather-resistant-in-ear-headphones-with-mic-remote/black/p114867788'),
    price: 197.99, usual: 249.99, usualBasis: 'store-was',
  },
  {
    id: 'bose-qc-earbuds-amazon', product: 'Bose QuietComfort Earbuds, Black', brand: 'Bose', category: 'Headphones',
    store: 'Amazon', url: amazon('B0D8BZDPXB'), price: 99, usual: 179.95, usualBasis: 'rrp', group: 'bose-qc-earbuds',
  },
  {
    id: 'bose-qc-earbuds-john-lewis', product: 'Bose QuietComfort Earbuds, Black', brand: 'Bose', category: 'Headphones',
    store: 'John Lewis', url: jl('bose-quietcomfort-earbuds-true-wireless-bluetooth-in-ear-headphones-with-noise-cancellation/black/p112585271'),
    price: 99.95, usual: 179.95, usualBasis: 'rrp', group: 'bose-qc-earbuds',
  },
  {
    id: 'bose-qc-ultra-earbuds-2-amazon', product: 'Bose QuietComfort Ultra Earbuds (2nd Gen)', brand: 'Bose',
    category: 'Headphones', store: 'Amazon', url: amazon('B0F7M1JXVV'), price: 184.25, usual: 299.95, usualBasis: 'rrp',
    group: 'bose-qc-ultra-earbuds-2',
  },
  {
    id: 'bose-qc-ultra-earbuds-2-john-lewis', product: 'Bose QuietComfort Ultra Earbuds (2nd Gen), Black', brand: 'Bose',
    category: 'Headphones', store: 'John Lewis',
    url: jl('bose-quietcomfort-ultra-earbuds-2nd-gen-true-wireless-bluetooth-in-ear-headphones-with-noise-cancellation-black/black/p113806538'),
    price: 189, usual: 299.95, usualBasis: 'store-was', group: 'bose-qc-ultra-earbuds-2',
    condition: 'Black £189; White £189.95; Midnight Violet £197.99.',
  },
  {
    id: 'airpods-max-2-john-lewis', product: 'Apple AirPods Max 2 (USB-C)', brand: 'Apple', category: 'Headphones',
    store: 'John Lewis', url: jl('apple-airpods-max-2-noise-cancelling-wireless-bluetooth-over-ear-headphones-usb-c-charging/midnight/p115154036'),
    price: 449, usual: 499, usualBasis: 'store-was',
  },

  // Speakers
  {
    id: 'bose-soundlink-flex-2', product: 'Bose SoundLink Flex (2nd Gen) portable speaker', brand: 'Bose',
    category: 'Speakers', store: 'Amazon', url: amazon('B0D6WD2QSQ'), price: 99, usual: 149.95, usualBasis: 'rrp',
  },
  {
    id: 'jbl-flip-7', product: 'JBL Flip 7 portable speaker', brand: 'JBL', category: 'Speakers', store: 'Amazon',
    url: amazon('B0DXKMXPXW'), price: 93.55, usual: 129.99, usualBasis: 'rrp',
  },
  {
    id: 'sony-ult-field-1', product: 'Sony ULT Field 1 portable speaker', brand: 'Sony', category: 'Speakers',
    store: 'Amazon', url: amazon('B0CX1WXP8M'), price: 59, usual: 89, usualBasis: 'rrp',
  },
  {
    id: 'sonos-five-john-lewis', product: 'Sonos Five smart speaker', brand: 'Sonos', category: 'Speakers',
    store: 'John Lewis', url: jl('sonos-five-smart-speaker/black/p5023249'), price: 399, usual: 549, usualBasis: 'store-was',
  },

  // TVs & streaming
  {
    id: 'lg-c6-65-amazon', product: 'LG C6 65" OLED evo 4K TV (OLED65C65LA)', brand: 'LG', category: 'TVs & streaming',
    store: 'Amazon', url: amazon('B0GT9SP9M3'), price: 1529.1, usual: 1899, usualBasis: 'amazon-was',
    claims: [{ source: 'techradar-uk', kind: 'record-low', quote: "on sale for a record-low price at Amazon — £80 lower than it was just yesterday — in its 65-inch guise" }],
  },
  {
    id: 'lg-c6-65-currys', product: 'LG C6 65" OLED AI 4K TV (OLED65C64LA)', brand: 'LG', category: 'TVs & streaming',
    store: 'Currys', url: currys('lg-c6-65-oled-ai-4k-hdr-smart-tv-2026-oled65c64la-10301788.html'), price: 1699, usual: 2199,
    usualBasis: 'store-was',
    condition: 'Currys shows its £2,199 was price for 19 August to 6 October 2026. This is model OLED65C64LA; the 65" C6 at Amazon on this site is the OLED65C65LA, so check which version you want.',
  },
  {
    id: 'ember-32-2-series', product: 'Amazon Ember 32" 2-Series HD smart TV with Fire TV (newest gen)', brand: 'Amazon',
    category: 'TVs & streaming', store: 'Amazon', url: amazon('B0F75D71RN'), price: 129.99, usual: 249.99, usualBasis: 'rrp',
  },
  {
    id: 'lg-c6-55-amazon', product: 'LG C6 55" OLED evo 4K TV (OLED55C65LA)', brand: 'LG', category: 'TVs & streaming',
    store: 'Amazon', url: amazon('B0GT9VGFLR'), price: 1079.1, usual: 1399, usualBasis: 'amazon-was',
  },
  {
    id: 'lg-b6-55-amazon', product: 'LG B6 55" OLED 4K TV (OLED55B65LA)', brand: 'LG', category: 'TVs & streaming',
    store: 'Amazon', url: amazon('B0GT9ZHJSC'), price: 876.6, usual: 1199, usualBasis: 'amazon-was',
  },
  {
    id: 'samsung-u8000h-55', product: 'Samsung U8000H 55" Crystal UHD 4K TV (2026)', brand: 'Samsung',
    category: 'TVs & streaming', store: 'Amazon', url: amazon('B0GYZYM2DC'), price: 296.1, usual: 369, usualBasis: 'amazon-was',
  },
  {
    id: 'fire-tv-stick-4k-plus', product: 'Amazon Fire TV Stick 4K Plus', brand: 'Amazon', category: 'TVs & streaming',
    store: 'Amazon', url: amazon('B0F7ZFCZNL'), price: 34.99, usual: 79.99, usualBasis: 'rrp',
  },

  // Laptops, tablets & phones
  {
    id: 'macbook-air-m5-13-amazon', product: 'Apple MacBook Air 13" M5, 16GB, 512GB, Midnight', brand: 'Apple',
    category: 'Computing', store: 'Amazon', url: amazon('B0GR19VZ4T'), price: 1149, usual: 1299, usualBasis: 'rrp',
    group: 'macbook-air-m5-13-16-512',
  },
  {
    id: 'macbook-air-m5-13-john-lewis', product: 'Apple MacBook Air 13" M5, 16GB, 512GB, Midnight', brand: 'Apple',
    category: 'Computing', store: 'John Lewis', url: jl('2026-apple-macbook-air-13-6-inch-m5-processor-16gb-ram-512gb-ssd/midnight/p115096196'),
    price: 1199, usual: 1299, usualBasis: 'store-was', group: 'macbook-air-m5-13-16-512',
  },
  {
    id: 'surface-laptop-13', product: 'Microsoft Surface Laptop 13" (Snapdragon X Plus, 16GB, 512GB)', brand: 'Microsoft',
    category: 'Computing', store: 'Amazon', url: amazon('B0DYDXZ62X'), price: 799, usual: 1199, usualBasis: 'rrp',
  },
  {
    id: 'samsung-t9-1tb', product: 'Samsung T9 portable SSD, 1TB', brand: 'Samsung', category: 'Computing',
    store: 'Amazon', url: amazon('B0CGQ466W8'), price: 158, usual: 238.99, usualBasis: 'rrp',
  },
  {
    id: 'logitech-mx-master-3s', product: 'Logitech MX Master 3S wireless mouse', brand: 'Logitech', category: 'Computing',
    store: 'Amazon', url: amazon('B0FHHV6YR5'), price: 62.19, usual: 84.99, usualBasis: 'rrp',
  },
  {
    id: 'tp-link-deco-x55-3', product: 'TP-Link Deco X55 mesh Wi-Fi 6, 3-pack', brand: 'TP-Link', category: 'Computing',
    store: 'Amazon', url: amazon('B0B8F146PQ'), price: 179.99, usual: 239.99, usualBasis: 'rrp',
  },
  {
    id: 'ipad-11-a16', product: 'Apple iPad 11" (A16), 128GB, Wi-Fi', brand: 'Apple', category: 'Phones & tablets',
    store: 'Amazon', url: amazon('B0DZ76CW2K'), price: 399, usual: 429, usualBasis: 'rrp',
    claims: [{ source: 'techradar-uk', kind: 'been-cheaper', quote: "Apple's latest base iPad is on sale for £399 at Amazon right now, and while it's been cheaper in the past" }],
  },
  {
    id: 'pixel-11-256', product: 'Google Pixel 11, 256GB, Obsidian, unlocked', brand: 'Google', category: 'Phones & tablets',
    store: 'Amazon', url: amazon('B0H62LV77B'), price: 599, usual: 879, usualBasis: 'rrp',
  },
  {
    id: 'airtag-2', product: 'Apple AirTag (2nd generation), 1 pack', brand: 'Apple', category: 'Phones & tablets',
    store: 'Amazon', url: amazon('B0GJTCB2QM'), price: 19.89, usual: 29, usualBasis: 'rrp',
  },

  // E-readers & smart home
  {
    id: 'kindle-paperwhite-2024-amazon', product: 'Kindle Paperwhite (2024), 16GB, with ads', brand: 'Amazon',
    category: 'E-readers', store: 'Amazon', url: amazon('B0CFP6F89F'), price: 119.99, usual: 184.99, usualBasis: 'rrp',
    group: 'kindle-paperwhite-2024',
  },
  {
    id: 'kindle-paperwhite-2024-john-lewis', product: 'Kindle Paperwhite (2024), 16GB, with ads', brand: 'Amazon',
    category: 'E-readers', store: 'John Lewis',
    url: jl('amazon-kindle-paperwhite-2024-waterproof-ereader-7-inch-high-resolution-illuminated-touch-screen-with-adjustable-warm-light-16gb-with-special-offers/black/p112750421'),
    price: 119.99, usual: 184.99, usualBasis: 'rrp', group: 'kindle-paperwhite-2024',
    condition: 'Price matched; Black, Jade and Raspberry.',
  },
  {
    id: 'kindle-colorsoft-16gb', product: 'Kindle Colorsoft (2024), 16GB', brand: 'Amazon', category: 'E-readers',
    store: 'Amazon', url: amazon('B0CX8MQF7R'), price: 144.99, usual: 259.99, usualBasis: 'rrp',
  },
  {
    id: 'kindle-16gb-2026', product: 'Amazon Kindle 16GB (newest gen), 6" display, without ads, Graphite', brand: 'Amazon',
    category: 'E-readers', store: 'Amazon', url: amazon('B0G4SHH6YH'), price: 119.99, usual: 149.99, usualBasis: 'rrp',
  },
  {
    id: 'echo-dot-2022', product: 'Echo Dot (2022), Charcoal', brand: 'Amazon', category: 'Smart home', store: 'Amazon',
    url: amazon('B09B96TG33'), price: 29.99, usual: 79.99, usualBasis: 'rrp',
  },
  {
    id: 'ring-battery-doorbell-2k', product: 'Ring Battery Video Doorbell 2K (newest gen)', brand: 'Ring',
    category: 'Smart home', store: 'Amazon', url: amazon('B0FHJ91JY5'), price: 39.99, usual: 79.99, usualBasis: 'rrp',
  },

  // Kitchen
  {
    id: 'ninja-crispi-amazon', product: 'Ninja Crispi 3.8L glass air fryer (FN101UKGY)', brand: 'Ninja', category: 'Kitchen',
    store: 'Amazon', url: amazon('B0DK253CM2'), price: 99, usual: 149.99, usualBasis: 'rrp', group: 'ninja-crispi',
    claims: [{ source: 'techradar-uk', kind: 'record-low', quote: 'its lowest-ever price of £99 at Amazon right now' }],
  },
  {
    id: 'ninja-crispi-john-lewis', product: 'Ninja Crispi 4-in-1 portable glass air fryer', brand: 'Ninja', category: 'Kitchen',
    store: 'John Lewis', url: jl('ninja-crispi-4-in-1-portable-air-fryer/cyberspace-blue/p113186334'),
    price: 99.99, usual: 149.99, usualBasis: 'rrp', group: 'ninja-crispi',
    condition: 'Price matched; Cyberspace Blue, Stone and Sage Green.',
  },
  {
    id: 'ninja-crispi-dualzone-john-lewis', product: 'Ninja Crispi DualZone 8-function glass air fryer', brand: 'Ninja',
    category: 'Kitchen', store: 'John Lewis', url: jl('ninja-crispi-dualzone-8-function-glass-air-fryer/bone/p115759555'),
    price: 249.99, usual: 299.99, usualBasis: 'store-was',
  },
  {
    id: 'ninja-af300', product: 'Ninja Foodi Dual Zone 7.6L air fryer (AF300UK)', brand: 'Ninja', category: 'Kitchen',
    store: 'Amazon', url: amazon('B08CN3G4N9'), price: 119.99, usual: 199.99, usualBasis: 'rrp',
  },
  {
    id: 'nespresso-vertuo-next', product: "Nespresso Vertuo Next with milk frother, by De'Longhi", brand: 'Nespresso',
    category: 'Kitchen', store: 'Amazon', url: amazon('B093HG9C12'), price: 79, usual: 198.99, usualBasis: 'rrp',
  },
  {
    id: 'delonghi-magnifica-s', product: "De'Longhi Magnifica S bean-to-cup coffee machine", brand: "De'Longhi",
    category: 'Kitchen', store: 'Amazon', url: amazon('B00400OMU0'), price: 245, usual: 349.98, usualBasis: 'rrp',
  },
  {
    id: 'philips-5400-lattego', product: 'Philips 5400 Series LatteGo bean-to-cup coffee machine', brand: 'Philips',
    category: 'Kitchen', store: 'Amazon', url: amazon('B09NH4RQ9S'), price: 299.99, usual: 619.99, usualBasis: 'rrp',
  },
  {
    id: 'kitchenaid-mini-chopper', product: 'KitchenAid mini food chopper 830ml, Almond Cream', brand: 'KitchenAid',
    category: 'Kitchen', store: 'Amazon', url: amazon('B07M7MTV2F'), price: 49.99, usual: 89, usualBasis: 'rrp',
  },
  {
    id: 'smeg-ecf03-cold-brew-currys', product: 'Smeg Espresso with Cold Brew ECF03 coffee machine, Black', brand: 'Smeg',
    category: 'Kitchen', store: 'Currys', url: currys('smeg-espresso-with-cold-brew-ecf03-coffee-machine-black-10288445.html'),
    price: 204.97, usual: 499.99, usualBasis: 'store-was',
    condition: 'Currys shows its £499.99 was price for 27 May to 13 July 2026, so the saving is measured against a price from the summer.',
  },

  // Floorcare
  {
    id: 'dyson-v8-origin', product: 'Dyson V8 Origin cordless vacuum', brand: 'Dyson', category: 'Floorcare',
    store: 'Amazon', url: amazon('B0C144B7XQ'), price: 199.99, usual: 329.99, usualBasis: 'rrp',
  },
  {
    id: 'dyson-v8-cyclone-john-lewis', product: 'Dyson V8 Cyclone cordless vacuum, Black', brand: 'Dyson',
    category: 'Floorcare', store: 'John Lewis', url: jl('dyson-v8-cyclone-cordless-vacuum-cleaner-black/p115523533'),
    price: 189.99, usual: 349.99, usualBasis: 'store-was',
  },
  {
    id: 'eufy-x10-pro-omni', product: 'eufy X10 Pro Omni robot vacuum and mop', brand: 'eufy', category: 'Floorcare',
    store: 'Amazon', url: amazon('B0DJR4YZ14'), price: 299, usual: 599, usualBasis: 'rrp',
    condition: "Sold by AnkerDirect UK (eufy's maker) on Amazon, not by Amazon itself.",
  },

  // Personal care
  {
    id: 'sonicare-diamondclean-9000-se', product: 'Philips Sonicare DiamondClean 9000 Special Edition toothbrush',
    brand: 'Philips', category: 'Personal care', store: 'Amazon', url: amazon('B0B15L2DT8'), price: 109.99, usual: 319.99,
    usualBasis: 'rrp',
    claims: [{ source: 'techradar-amazon', kind: 'record-low', quote: 'drops the advanced and top-rated Philips Sonicare electric toothbrush to a little over £100 – a great record-low price' }],
  },
  {
    id: 'oral-b-io3-amazon', product: 'Oral-B iO3 electric toothbrush with travel case, Black', brand: 'Oral-B',
    category: 'Personal care', store: 'Amazon', url: amazon('B0D9YDFGHD'), price: 67.95, usual: 175, usualBasis: 'rrp',
  },
  {
    id: 'oral-b-io3-john-lewis', product: 'Oral-B iO3 electric toothbrush, 2 brush heads, Black', brand: 'Oral-B',
    category: 'Personal care', store: 'John Lewis', url: jl('oral-b-io3-electric-toothbrush-2-brush-heads/black/p115760122'),
    price: 75, usual: 190, usualBasis: 'store-was', condition: 'Black only at this price; Pink £190.',
  },
  {
    id: 'philips-oneblade-pro-360', product: 'Philips OneBlade Pro 360 face & body kit (QP6652/35)', brand: 'Philips',
    category: 'Personal care', store: 'Amazon', url: amazon('B0DCFYXPR1'), price: 64.99, usual: 109.99, usualBasis: 'rrp',
  },
  {
    id: 'dyson-airwrap-origin-john-lewis', product: 'Dyson Airwrap Origin multi-styler, Prussian Blue', brand: 'Dyson',
    category: 'Personal care', store: 'John Lewis', url: jl('dyson-airwrap-origin-multi-styler-and-dryer-prussian-blue/p115654073'),
    price: 299.99, usual: 399.99, usualBasis: 'store-was',
  },
  {
    id: 'dyson-supersonic-travel-john-lewis', product: 'Dyson Supersonic Travel hair dryer, Prussian Blue', brand: 'Dyson',
    category: 'Personal care', store: 'John Lewis', url: jl('dyson-supersonic-travel-hair-dryer-prussian-blue/p115070775'),
    price: 189.99, usual: 249.99, usualBasis: 'store-was',
    condition: 'Prussian Blue at this price.',
  },
  {
    id: 'dyson-airwrap-id-john-lewis', product: 'Dyson Airwrap i.d. Straight & Wavy multi-styler, Plum', brand: 'Dyson',
    category: 'Personal care', store: 'John Lewis', url: jl('dyson-airwrap-i-d-straight-and-wavy-multi-styler-and-dryer-plum/p115858114'),
    price: 399.99, usual: 479.99, usualBasis: 'store-was',
  },
  {
    id: 'shark-flexstyle-john-lewis', product: 'Shark FlexStyle 3-in-1 air styler (HD426SLUK), Stone', brand: 'Shark',
    category: 'Personal care', store: 'John Lewis', url: jl('shark-flexstyle-hd426sluk-3-in-1-air-styler-hair-dryer-stone/p115161206'),
    price: 154.99, usual: 229.99, usualBasis: 'store-was',
  },

  // Wearables, gaming & toys
  {
    id: 'fitbit-charge-6', product: 'Fitbit Charge 6 activity tracker', brand: 'Google', category: 'Wearables',
    store: 'Amazon', url: amazon('B0CHN2F11G'), price: 74.99, usual: 139.99, usualBasis: 'rrp',
  },
  {
    id: 'apple-watch-series-12-42mm', product: 'Apple Watch Series 12 GPS 42mm, Black Aluminium, Black Sport Band S/M',
    brand: 'Apple', category: 'Wearables', store: 'Amazon', url: amazon('B0HJBD17FW'), price: 329, usual: 369, usualBasis: 'rrp',
    condition: 'The 42mm in Light Gold Aluminium with a Sand Sport Band was also £329 when checked.',
  },
  {
    id: 'oura-ring-5-john-lewis', product: 'Oura Ring 5 health & fitness smart ring, Gold', brand: 'Oura', category: 'Wearables',
    store: 'John Lewis', url: jl('oura-ring-5-health-fitness-tracker-smart-ring/gold/p115358899'), price: 399, usual: 499,
    usualBasis: 'store-was', condition: 'Gold finish at this price. Ring sizes vary; John Lewis sells a sizing kit.',
  },
  {
    id: 'dualsense-midnight-black', product: 'PlayStation DualSense controller, Midnight Black', brand: 'Sony',
    category: 'Gaming & toys', store: 'Amazon', url: amazon('B094WLFGD3'), price: 42.99, usual: 64.99, usualBasis: 'rrp',
    claims: [{ source: 'techradar-amazon', kind: 'record-low', quote: 'The latest PlayStation DualSense controller is down to a record-low price at Amazon this Black Friday' }],
  },
  {
    id: 'lego-31381-shark', product: 'LEGO Creator 3in1 Fierce Shark (31381)', brand: 'LEGO', category: 'Gaming & toys',
    store: 'Amazon', url: amazon('B0FPXD42JJ'), price: 17.99, usual: 29.99, usualBasis: 'rrp',
  },
  {
    id: 'lego-21368-snoopy', product: "LEGO Ideas Peanuts: Snoopy's Doghouse (21368)", brand: 'LEGO', category: 'Gaming & toys',
    store: 'Amazon', url: amazon('B0FPXDDTDB'), price: 54.39, usual: 69.99, usualBasis: 'rrp',
  },
];
