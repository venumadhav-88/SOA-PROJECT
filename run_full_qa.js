const fs = require('fs');

const VIEWPORTS = [
  { name: 'desktop_1920x1080', width: 1920, height: 1080 },
  { name: 'desktop_1440x900', width: 1440, height: 900 },
  { name: 'laptop_1366x768', width: 1366, height: 768 },
  { name: 'tablet_768x1024', width: 768, height: 1024 },
  { name: 'mobile_390x844', width: 390, height: 844 },
  { name: 'mobile_375x812', width: 375, height: 812 },
];

async function runVisualQA() {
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

  const consoleLogs = [];
  ws.addEventListener('message', (evt) => {
    const data = JSON.parse(evt.data);
    if (data.method === 'Runtime.consoleAPICalled') {
      consoleLogs.push({ type: data.params.type, text: data.params.args.map(a => a.value || a.description).join(' ') });
    }
    if (data.method === 'Runtime.exceptionThrown') {
      consoleLogs.push({ type: 'EXCEPTION', text: data.params.exceptionDetails.text + ' ' + (data.params.exceptionDetails.exception?.description || '') });
    }
  });

  ws.onopen = async () => {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.reload');
    await new Promise(r => setTimeout(r, 2500));

    // Capture Landing Page across all responsive viewports
    for (const vp of VIEWPORTS) {
      await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 768 });
      await new Promise(r => setTimeout(r, 600));

      // Viewport Screenshot
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`C:/CSE/SOA-PROJECT/qa_landing_${vp.name}.png`, Buffer.from(shot.data, 'base64'));
      console.log(`Saved screenshot: qa_landing_${vp.name}.png`);

      // Check horizontal overflow
      const overflow = await send('Runtime.evaluate', { 
        expression: 'document.documentElement.scrollWidth > window.innerWidth' 
      });
      console.log(`Viewport ${vp.name} Horizontal Overflow:`, overflow.result.value);
    }

    // Reset to desktop for route testing
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // ROUTE TEST 2: Sign In Page
    await send('Runtime.evaluate', { expression: `document.querySelectorAll("button")[1].click()` });
    await new Promise(r => setTimeout(r, 1000));
    const authShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_auth_signin.png', Buffer.from(authShot.data, 'base64'));
    console.log('Saved screenshot: qa_auth_signin.png');

    // ROUTE TEST 3: Sign Up Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Create Account"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const signupShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_auth_signup.png', Buffer.from(signupShot.data, 'base64'));
    console.log('Saved screenshot: qa_auth_signup.png');

    // ROUTE TEST 4: Perform Admin Login (admin@marketgrid.com / admin123)
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Sign In"))?.click()` });
    await new Promise(r => setTimeout(r, 400));
    await send('Runtime.evaluate', { expression: `
      const inputs = document.querySelectorAll("input");
      inputs[0].value = "admin@marketgrid.com";
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
      inputs[1].value = "admin123";
      inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    ` });
    await new Promise(r => setTimeout(r, 2000));

    // ROUTE TEST 5: Admin Command Center (Overview)
    const adminShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_overview.png', Buffer.from(adminShot.data, 'base64'));
    console.log('Saved screenshot: qa_admin_overview.png');

    // ROUTE TEST 6: Admin Users Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Identity"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const adminUsersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_users.png', Buffer.from(adminUsersShot.data, 'base64'));
    console.log('Saved screenshot: qa_admin_users.png');

    // ROUTE TEST 7: Admin Merchants Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Merchants"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const adminVendorsShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_vendors.png', Buffer.from(adminVendorsShot.data, 'base64'));
    console.log('Saved screenshot: qa_admin_vendors.png');

    // ROUTE TEST 8: Admin Products Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Catalog"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const adminProductsShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_products.png', Buffer.from(adminProductsShot.data, 'base64'));
    console.log('Saved screenshot: qa_admin_products.png');

    // ROUTE TEST 9: Admin Orders Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("aside button")).find(b => b.innerText.includes("Order Pipeline"))?.click()` });
    await new Promise(r => setTimeout(r, 800));
    const adminOrdersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_admin_orders.png', Buffer.from(adminOrdersShot.data, 'base64'));
    console.log('Saved screenshot: qa_admin_orders.png');

    // Logout
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Logout"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));

    // ROUTE TEST 10: Customer Simulation Login (USER role)
    // Generate or login user account
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Sign In"))?.click()` });
    await new Promise(r => setTimeout(r, 500));
    await send('Runtime.evaluate', { expression: `
      const inputs = document.querySelectorAll("input");
      inputs[0].value = "customer@marketgrid.com";
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
      inputs[1].value = "customer123";
      inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    ` });
    await new Promise(r => setTimeout(r, 2000));

    // Check if customer dashboard rendered or if we should register customer
    const userRoleText = await send('Runtime.evaluate', { expression: `document.body.innerText.includes("Customer Commerce Workspace")` });
    if (!userRoleText.result.value) {
      console.log('Customer account not found, registering customer@marketgrid.com...');
      await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Create Account"))?.click()` });
      await new Promise(r => setTimeout(r, 500));
      await send('Runtime.evaluate', { expression: `
        const inputs = document.querySelectorAll("input");
        inputs[0].value = "Valued Customer";
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[1].value = "customer@marketgrid.com";
        inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[2].value = "customer123";
        inputs[2].dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      ` });
      await new Promise(r => setTimeout(r, 2500));
      // now sign in
      await send('Runtime.evaluate', { expression: `
        const inputs = document.querySelectorAll("input");
        inputs[0].value = "customer@marketgrid.com";
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[1].value = "customer123";
        inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      ` });
      await new Promise(r => setTimeout(r, 2000));
    }

    const customerShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_catalog.png', Buffer.from(customerShot.data, 'base64'));
    console.log('Saved screenshot: qa_customer_catalog.png');

    // Customer Cart Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Cart"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const cartShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_cart.png', Buffer.from(cartShot.data, 'base64'));
    console.log('Saved screenshot: qa_customer_cart.png');

    // Customer Orders Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Track Orders"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const ordersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_orders.png', Buffer.from(ordersShot.data, 'base64'));
    console.log('Saved screenshot: qa_customer_orders.png');

    // Customer Profile Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Client Profile"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const profileShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_customer_profile.png', Buffer.from(profileShot.data, 'base64'));
    console.log('Saved screenshot: qa_customer_profile.png');

    // Logout
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Logout"))?.click()` });
    await new Promise(r => setTimeout(r, 1000));

    // ROUTE TEST 11: Merchant / Vendor Login
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Sign In"))?.click()` });
    await new Promise(r => setTimeout(r, 500));
    await send('Runtime.evaluate', { expression: `
      const inputs = document.querySelectorAll("input");
      inputs[0].value = "merchant@marketgrid.com";
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
      inputs[1].value = "merchant123";
      inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    ` });
    await new Promise(r => setTimeout(r, 2000));

    const vendorCheck = await send('Runtime.evaluate', { expression: `document.body.innerText.includes("Merchant Studio")` });
    if (!vendorCheck.result.value) {
      console.log('Merchant account not found, registering merchant@marketgrid.com with role VENDOR...');
      await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Create Account"))?.click()` });
      await new Promise(r => setTimeout(r, 500));
      await send('Runtime.evaluate', { expression: `
        // Click role card for Merchant
        const cards = document.querySelectorAll("div");
        const merchantCard = Array.from(cards).find(d => d.innerText.includes("Merchant") && d.onclick);
        if (merchantCard) merchantCard.click();

        const inputs = document.querySelectorAll("input");
        inputs[0].value = "Apex Technologies";
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[1].value = "merchant@marketgrid.com";
        inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[2].value = "merchant123";
        inputs[2].dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      ` });
      await new Promise(r => setTimeout(r, 2500));
      // Sign in
      await send('Runtime.evaluate', { expression: `
        const inputs = document.querySelectorAll("input");
        inputs[0].value = "merchant@marketgrid.com";
        inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
        inputs[1].value = "merchant123";
        inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      ` });
      await new Promise(r => setTimeout(r, 2000));
    }

    const vendorShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_overview.png', Buffer.from(vendorShot.data, 'base64'));
    console.log('Saved screenshot: qa_merchant_overview.png');

    // Vendor Inventory Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Product Inventory"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const vendorInvShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_inventory.png', Buffer.from(vendorInvShot.data, 'base64'));
    console.log('Saved screenshot: qa_merchant_inventory.png');

    // Vendor Orders Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Merchant Orders"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const vendorOrdersShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_orders.png', Buffer.from(vendorOrdersShot.data, 'base64'));
    console.log('Saved screenshot: qa_merchant_orders.png');

    // Vendor Profile Tab
    await send('Runtime.evaluate', { expression: `Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("Business Profile"))?.click()` });
    await new Promise(r => setTimeout(r, 600));
    const vendorProfShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_merchant_profile.png', Buffer.from(vendorProfShot.data, 'base64'));
    console.log('Saved screenshot: qa_merchant_profile.png');

    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_console_logs.json', JSON.stringify(consoleLogs, null, 2));
    console.log('Saved console logs to qa_console_logs.json');

    ws.close();
    process.exit(0);
  };
}

runVisualQA().catch(console.error);
