const fs = require('fs');

async function runQA() {
  const targetsRes = await fetch('http://localhost:9222/json');
  const targets = await targetsRes.json();
  const pageTarget = targets.find(t => t.type === 'page' && t.url.includes('3000'));
  if (!pageTarget) {
    console.error('Target not found:', targets);
    process.exit(1);
  }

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
    console.log('[QA] Connected to Chrome DevTools Protocol');
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

    // Step 1: Login as Admin
    console.log('[QA] Authenticating as Master Admin...');
    await send('Runtime.evaluate', {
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
          }
        })()
      `
    });

    await new Promise(r => setTimeout(r, 2500));

    // Helper to click sidebar tab and wait
    const switchTab = async (tabId, label) => {
      console.log(`[QA] Switching to tab: ${label} (${tabId})`);
      await send('Runtime.evaluate', {
        expression: `
          (() => {
            const btns = Array.from(document.querySelectorAll('button'));
            const target = btns.find(b => b.innerText.includes('${label}'));
            if (target) target.click();
          })()
        `
      });
      await new Promise(r => setTimeout(r, 1800));
    };

    // 1. Digital Twin Screenshot
    await switchTab('digital-twin', 'Digital Twin');
    const dtShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_digital_twin.png', Buffer.from(dtShot.data, 'base64'));
    console.log('[QA] Captured qa_digital_twin.png');

    // 2. Chaos Lab Screenshot
    await switchTab('chaos-lab', 'Chaos Lab');
    const chaosShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_chaos_lab.png', Buffer.from(chaosShot.data, 'base64'));
    console.log('[QA] Captured qa_chaos_lab.png');

    // 3. Resilience Autopilot Screenshot
    await switchTab('autopilot', 'Resilience Autopilot');
    const apShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_resilience_autopilot.png', Buffer.from(apShot.data, 'base64'));
    console.log('[QA] Captured qa_resilience_autopilot.png');

    // 4. Trust Ledger Screenshot
    await switchTab('trust-ledger', 'Trust Ledger');
    const tlShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_trust_ledger.png', Buffer.from(tlShot.data, 'base64'));
    console.log('[QA] Captured qa_trust_ledger.png');

    // Step 2: Login as Customer to test Intent Engine
    console.log('[QA] Authenticating as Customer for Intent Engine...');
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
          }
        })()
      `
    });

    await new Promise(r => setTimeout(r, 2500));

    // Switch to Intent Search tab in Customer Dashboard
    console.log('[QA] Navigating to Intent Search in Customer Dashboard...');
    await send('Runtime.evaluate', {
      expression: `
        (() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const target = btns.find(b => b.innerText.includes('Intent Search'));
          if (target) target.click();
        })()
      `
    });

    await new Promise(r => setTimeout(r, 2000));

    // Capture Intent Engine screenshot
    const intentShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/qa_intent_engine.png', Buffer.from(intentShot.data, 'base64'));
    console.log('[QA] Captured qa_intent_engine.png');

    console.log('[QA] All 5 signature innovation screenshots captured successfully!');
    ws.close();
    process.exit(0);
  };
}

runQA().catch((err) => {
  console.error('[QA ERROR]', err);
  process.exit(1);
});
