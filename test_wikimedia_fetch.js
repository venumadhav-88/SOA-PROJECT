const fs = require('fs');
const path = require('path');

const USER_AGENT = 'MarketGridCatalogPopulator/1.0 (commerce-platform; contact@marketgrid.internal)';

async function getImageUrlFromTitle(fileTitle) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  const data = await res.json();
  const pages = data.query.pages;
  const pageId = Object.keys(pages)[0];
  if (pages[pageId].imageinfo && pages[pageId].imageinfo.length > 0) {
    return pages[pageId].imageinfo[0].url;
  }
  return null;
}

async function searchWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srnamespace=6&srlimit=1&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  const data = await res.json();
  if (data.query && data.query.search && data.query.search.length > 0) {
    return data.query.search[0].title;
  }
  return null;
}

async function main() {
  const targets = [
    { slug: 'logitech-mx-master-3s', title: 'File:2017 Mysz komputerowa Logitech MX Master.jpg' },
    { slug: 'keychron-k2', title: 'File:Keychron K8 Non-Backlight Wireless Mechanical Keyboard (closeup).jpg' },
    { slug: 'samsung-t7-ssd', title: 'File:Samsung T5 Portable External SSD (Solid State Drive) (43544308485).jpg' },
    { slug: 'dell-27-4k-monitor', title: 'File:Dell Computer Monitor.png' },
    { slug: 'nike-air-max', title: 'File:Nike Air Max Plus (604133-050).jpg' },
    { slug: 'adidas-ultraboost', title: 'File:Adidas Ultra Boost 4 running shoes.jpeg' }
  ];

  for (const t of targets) {
    const imgUrl = await getImageUrlFromTitle(t.title);
    console.log(`${t.slug} -> ${imgUrl}`);
    await new Promise(r => setTimeout(r, 1200));
  }

  const queries = [
    { slug: 'anker-737-powerbank', q: 'Anker PowerCore portable power bank' },
    { slug: 'american-tourister-backpack', q: 'Backpack rucksack' },
    { slug: 'philips-air-fryer', q: 'Airfryer' },
    { slug: 'dyson-v8-vacuum', q: 'Dyson cordless vacuum cleaner' }
  ];

  for (const q of queries) {
    const title = await searchWikimedia(q.q);
    console.log(`Search: ${q.slug} -> ${title}`);
    await new Promise(r => setTimeout(r, 1200));
  }
}

main().catch(console.error);
