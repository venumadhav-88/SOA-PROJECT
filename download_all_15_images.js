const fs = require('fs');
const path = require('path');

const USER_AGENT = 'MarketGridECommerceCatalog/2.0 (image-downloader; admin@marketgrid.internal)';
const OUT_DIR = path.join(__dirname, 'frontend', 'public', 'images', 'products');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const ITEMS_TO_FETCH = [
  { slug: 'logitech-mx-master-3s', ext: 'jpg', title: 'File:2017 Mysz komputerowa Logitech MX Master.jpg' },
  { slug: 'keychron-k2', ext: 'jpg', title: 'File:Keychron K8 Non-Backlight Wireless Mechanical Keyboard (closeup).jpg' },
  { slug: 'samsung-t7-ssd', ext: 'jpg', title: 'File:Samsung T5 Portable External SSD (Solid State Drive) (43544308485).jpg' },
  { slug: 'dell-27-4k-monitor', ext: 'png', title: 'File:Dell Computer Monitor.png' },
  { slug: 'anker-737-powerbank', ext: 'jpg', title: 'File:Anker power bank lit.jpg' },
  { slug: 'nike-air-max', ext: 'jpg', title: 'File:Nike Air Max Plus (604133-050).jpg' },
  { slug: 'adidas-ultraboost', ext: 'jpg', title: 'File:Adidas Ultra Boost 4 running shoes.jpeg' },
  { slug: 'american-tourister-backpack', ext: 'jpg', title: 'File:Ghost Backpack.jpg' },
  { slug: 'philips-air-fryer', ext: 'jpg', title: 'File:Airfryer.jpg' },
  { slug: 'dyson-v8-vacuum', ext: 'jpg', title: 'File:Dyson Cordless Vacuum (43141478761).jpg' }
];

async function getImageUrl(title) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  const data = await res.json();
  const pages = data.query.pages;
  const pageId = Object.keys(pages)[0];
  if (pages[pageId].imageinfo && pages[pageId].imageinfo.length > 0) {
    return pages[pageId].imageinfo[0].url;
  }
  return null;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(arrayBuffer));
}

async function run() {
  console.log('[DOWNLOAD] Fetching remaining 10 product images...');
  for (const item of ITEMS_TO_FETCH) {
    const dest = path.join(OUT_DIR, `${item.slug}.${item.ext}`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
      console.log(`[EXISTS] ${item.slug}.${item.ext} (${fs.statSync(dest).size} bytes)`);
      continue;
    }

    try {
      console.log(`[QUERY] Resolving ${item.title}...`);
      const directUrl = await getImageUrl(item.title);
      if (!directUrl) throw new Error(`Could not find URL for ${item.title}`);

      console.log(`[DOWNLOADING] ${item.slug} from ${directUrl.slice(0, 80)}...`);
      await downloadFile(directUrl, dest);
      const size = fs.statSync(dest).size;
      console.log(`[SUCCESS] Saved ${item.slug}.${item.ext} (${size} bytes)`);
    } catch (err) {
      console.error(`[ERROR] Failed ${item.slug}:`, err.message);
    }
    // Rate limit delay for Wikimedia API compliance
    await new Promise(r => setTimeout(r, 1500));
  }
}

run().catch(console.error);
