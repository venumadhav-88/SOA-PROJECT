const fs = require('fs');

async function testAdminFlow() {
  const targetsRes = await fetch('http://localhost:9222/json');
  const targets = await targetsRes.json();
  const pageTarget = targets.find(t => t.type === 'page' && t.url.includes('3000'));
  if (!pageTarget) process.exit(1);

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  let id = 1;
  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const msgId = id++;
      const handler = (evt) => {
        const data = JSON.parse(evt.data);
        if (data.id === msgId) {
          ws.removeEventListener('message', handler);
          resolve(data.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  };

  ws.onopen = async () => {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // Login via direct API token injection into localStorage
    const loginToken = await send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `
        (async () => {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@marketgrid.com', password: 'admin123' })
          });
          const json = await res.json();
          if (json.success && json.data.token) {
            localStorage.setItem('mg_token', json.data.token);
            location.reload();
            return json.data.token;
          }
          return 'FAIL';
        })()
      `
    });
    console.log('Admin token login:', loginToken.result.value?.slice(0, 25));

    await new Promise(r => setTimeout(r, 3000));

    // Capture Real Admin Overview
    const adminOverviewShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_overview.png', Buffer.from(adminOverviewShot.data, 'base64'));
    console.log('Captured real admin overview');

    // Click Identity & Users
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Identity"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));
    const adminUsersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_users.png', Buffer.from(adminUsersShot.data, 'base64'));
    console.log('Captured real admin users');

    // Click Merchants
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Merchants"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));
    const adminVendorsShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_vendors.png', Buffer.from(adminVendorsShot.data, 'base64'));
    console.log('Captured real admin vendors');

    // Click Catalog
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Catalog"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));
    const adminProductsShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_products.png', Buffer.from(adminProductsShot.data, 'base64'));
    console.log('Captured real admin products');

    // Click Orders
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Order Pipeline"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));
    const adminOrdersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_orders.png', Buffer.from(adminOrdersShot.data, 'base64'));
    console.log('Captured real admin orders');

    // NOW TEST CUSTOMER PORTAL
    await send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `
        (async () => {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'customer@marketgrid.com', password: 'customer123' })
          });
          const json = await res.json();
          if (json.success && json.data.token) {
            localStorage.setItem('mg_token', json.data.token);
            location.reload();
            return 'OK';
          }
          return 'FAIL';
        })()
      `
    });

    await new Promise(r => setTimeout(r, 3000));

    // Customer Catalog
    const custCatShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_catalog.png', Buffer.from(custCatShot.data, 'base64'));
    console.log('Captured real customer catalog');

    // Customer Cart
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Cart"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const custCartShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_cart.png', Buffer.from(custCartShot.data, 'base64'));
    console.log('Captured real customer cart');

    // Customer Orders
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Track Orders"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const custOrdersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_orders.png', Buffer.from(custOrdersShot.data, 'base64'));
    console.log('Captured real customer orders');

    // Customer Profile
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Client Profile"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const custProfShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_profile.png', Buffer.from(custProfShot.data, 'base64'));
    console.log('Captured real customer profile');

    // NOW TEST VENDOR / MERCHANT STUDIO
    await send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `
        (async () => {
          const res = await fetch('http://localhost:8089/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'merchant@marketgrid.com', password: 'merchant123' })
          });
          const json = await res.json();
          if (json.success && json.data.token) {
            localStorage.setItem('mg_token', json.data.token);
            location.reload();
            return 'OK';
          }
          return 'FAIL';
        })()
      `
    });

    await new Promise(r => setTimeout(r, 3000));

    // Merchant Overview
    const merchOverviewShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_overview.png', Buffer.from(merchOverviewShot.data, 'base64'));
    console.log('Captured real merchant overview');

    // Merchant Inventory
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Product Inventory"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const merchInvShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_inventory.png', Buffer.from(merchInvShot.data, 'base64'));
    console.log('Captured real merchant inventory');

    // Merchant Orders
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Merchant Orders"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const merchOrdersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_orders.png', Buffer.from(merchOrdersShot.data, 'base64'));
    console.log('Captured real merchant orders');

    // Merchant Profile
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Business Profile"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const merchProfShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_profile.png', Buffer.from(merchProfShot.data, 'base64'));
    console.log('Captured real merchant profile');

    ws.close();
    process.exit(0);
  };
}

testAdminFlow().catch(console.error);
