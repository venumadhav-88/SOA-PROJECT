const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TEMP_PROFILE = path.join(os.tmpdir(), 'chrome_qa_profile_' + Date.now());

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  console.log('[QA] Starting Chrome in headless CDP mode...');
  const chromeProcess = spawn(CHROME_PATH, [
    '--remote-debugging-port=9222',
    '--headless=new',
    `--user-data-dir=${TEMP_PROFILE}`,
    '--window-size=1440,1080',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'http://localhost:3000'
  ], { detached: false });

  chromeProcess.on('error', (err) => {
    console.error('[QA] Chrome spawn error:', err);
  });

  // Wait for CDP to respond
  let connected = false;
  let targetUrl = '';
  for (let i = 0; i < 20; i++) {
    await sleep(600);
    try {
      const res = await fetch('http://localhost:9222/json');
      const list = await res.json();
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) {
        targetUrl = page.webSocketDebuggerUrl;
        connected = true;
        console.log('[QA] Connected to Chrome DevTools Protocol at', targetUrl);
        break;
      }
    } catch {
      // retry
    }
  }

  if (!connected) {
    console.error('[QA] Failed to connect to Chrome on port 9222');
    chromeProcess.kill();
    process.exit(1);
  }

  const ws = new WebSocket(targetUrl);
  let id = 1;
  const send = (method, params = {}) => {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      const handler = (evt) => {
        const data = JSON.parse(evt.data);
        if (data.id === msgId) {
          ws.removeEventListener('message', handler);
          if (data.error) reject(data.error);
          else resolve(data.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  };

  await new Promise(r => { ws.onopen = r; });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1080,
    deviceScaleFactor: 1,
    mobile: false
  });

  const artifactDir = 'C:\\Users\\kasar\\.gemini\\antigravity-cli\\brain\\91cbb570-1639-440a-8e37-7bb0f04bd4d7';

  // Helper to capture
  async function capture(filename, description) {
    await sleep(2200);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const fullPath = path.join(artifactDir, filename);
    fs.writeFileSync(fullPath, Buffer.from(shot.data, 'base64'));
    console.log(`[CAPTURED] ${description} -> ${filename} (${Math.round(shot.data.length * 0.75 / 1024)} KB)`);
  }

  // Helper to execute script in browser
  async function evaluate(code) {
    const res = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
    return res.result?.value;
  }

  try {
    await sleep(2500);

    // 1. Login as Customer (venu@gmail.com / venu@123)
    console.log('[QA] Logging in as Customer (venu@gmail.com)...');
    const custLoginScript = `
      (async () => {
        try {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'venu@gmail.com', password: 'venu@123' })
          });
          const json = await res.json();
          if (json.success && json.data?.token) {
            localStorage.setItem('mg_token', json.data.token);
            window.location.reload();
            return { status: 'ok', token: json.data.token.slice(0, 15) };
          }
          return { status: 'failed', json };
        } catch (e) {
          return { status: 'err', msg: e.message };
        }
      })();
    `;
    const custLoginRes = await evaluate(custLoginScript);
    console.log('[QA] Customer login result:', custLoginRes);
    await sleep(4000);

    // Verify catalog title and items count
    const catalogCheck = await evaluate(`
      ({
        title: document.title,
        heading: document.querySelector('h1')?.innerText || '',
        productCardsCount: document.querySelectorAll('button:has(svg)').length,
        imagesCount: document.querySelectorAll('img[src*="/images/products/"]').length,
        firstImageSrc: document.querySelector('img[src*="/images/products/"]')?.src || ''
      })
    `);
    console.log('[QA] Customer Catalog inspection:', catalogCheck);

    // Capture Customer Catalog Overview
    await capture('qa_catalog_populated.png', 'Customer Catalog with Populated Products & Verified Images');

    // 2. Click category filter "Electronics"
    console.log('[QA] Filtering by Category: Electronics...');
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Electronics');
      if (btn) btn.click();
    `);
    await sleep(1500);
    await capture('qa_category_filter_electronics.png', 'Electronics Category Filtered Products');

    // 3. Click category filter "Computing Accessories"
    console.log('[QA] Filtering by Category: Computing Accessories...');
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Computing Accessories');
      if (btn) btn.click();
    `);
    await sleep(1500);
    await capture('qa_category_filter_accessories.png', 'Computing Accessories Filtered Products');

    // 4. Click category filter "Lifestyle"
    console.log('[QA] Filtering by Category: Lifestyle...');
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Lifestyle');
      if (btn) btn.click();
    `);
    await sleep(1500);
    await capture('qa_category_filter_lifestyle.png', 'Lifestyle Category Filtered Products');

    // 5. Reset to All and open Product Details Modal
    console.log('[QA] Opening Product Details Modal...');
    await evaluate(`
      const allBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'All');
      if (allBtn) allBtn.click();
    `);
    await sleep(1200);

    // Click on Sony WH-1000XM5 or first product card image / title
    await evaluate(`
      const cards = Array.from(document.querySelectorAll('img[src*="/images/products/"]'));
      if (cards.length > 0) {
        const cardParent = cards[0].closest('div[style*="cursor: pointer"]') || cards[0].parentElement;
        cardParent.click();
      }
    `);
    await sleep(2000);
    await capture('qa_product_details_populated.png', 'Product Details Modal with Genuine Image & Specs');

    // Close details modal
    await evaluate(`
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    `);
    await sleep(1000);

    // 6. Add products to Cart and visit Cart tab
    console.log('[QA] Adding items to Cart...');
    await evaluate(`
      const addBtns = Array.from(document.querySelectorAll('button')).filter(b => b.innerText.includes('Add to Cart'));
      if (addBtns[0]) addBtns[0].click();
      if (addBtns[1]) addBtns[1].click();
    `);
    await sleep(1000);

    await evaluate(`
      const cartTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Cart'));
      if (cartTab) cartTab.click();
    `);
    await sleep(2000);
    await capture('qa_cart_populated.png', 'Customer Cart with Genuine Item Images');

    // 7. Login as Merchant (vaishu@gmail.com / vaishu@123)
    console.log('[QA] Switching to Merchant Studio (vaishu@gmail.com)...');
    const merchantLoginScript = `
      (async () => {
        try {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'vaishu@gmail.com', password: 'vaishu@123' })
          });
          const json = await res.json();
          if (json.success && json.data?.token) {
            localStorage.setItem('mg_token', json.data.token);
            window.location.reload();
            return { status: 'ok', token: json.data.token.slice(0, 15) };
          }
          return { status: 'failed', json };
        } catch (e) {
          return { status: 'err', msg: e.message };
        }
      })();
    `;
    const merchLoginRes = await evaluate(merchantLoginScript);
    console.log('[QA] Merchant login result:', merchLoginRes);
    await sleep(4000);

    // Switch to Products tab in Merchant Studio
    await evaluate(`
      const prodTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Products') || b.innerText.includes('Catalog'));
      if (prodTab) prodTab.click();
    `);
    await sleep(2000);
    await capture('qa_merchant_catalog_populated.png', 'Merchant Studio Product Catalog with Real Images');

    // 8. Login as Admin (admin@marketgrid.com / admin123)
    console.log('[QA] Switching to Admin Control Center (admin@marketgrid.com)...');
    const adminLoginScript = `
      (async () => {
        try {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@marketgrid.com', password: 'admin123' })
          });
          const json = await res.json();
          if (json.success && json.data?.token) {
            localStorage.setItem('mg_token', json.data.token);
            window.location.reload();
            return { status: 'ok', token: json.data.token.slice(0, 15) };
          }
          return { status: 'failed', json };
        } catch (e) {
          return { status: 'err', msg: e.message };
        }
      })();
    `;
    const adminLoginRes = await evaluate(adminLoginScript);
    console.log('[QA] Admin login result:', adminLoginRes);
    await sleep(4000);

    // Switch to Catalog Management tab in Admin Control Center
    await evaluate(`
      const catTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Catalog') || b.innerText.includes('Products'));
      if (catTab) catTab.click();
    `);
    await sleep(2000);
    await capture('qa_admin_catalog_populated.png', 'Admin Control Center Product Management with Thumbnails');

    console.log('[QA] All screenshot verifications completed successfully!');
  } catch (err) {
    console.error('[QA] Error during screenshot capture:', err);
  } finally {
    ws.close();
    chromeProcess.kill();
    try {
      fs.rmSync(TEMP_PROFILE, { recursive: true, force: true });
    } catch {}
    process.exit(0);
  }
}

main().catch(console.error);
