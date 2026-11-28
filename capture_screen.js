const fs = require('fs');

async function capture() {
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
    console.log('Connected to CDP');
    await send('Page.enable');
    await send('Runtime.enable');

    // Wait 2s for animations/render
    await new Promise(r => setTimeout(r, 2000));

    // Capture screenshot
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/CSE/SOA-PROJECT/browser_landing_viewport.png', Buffer.from(shot.data, 'base64'));
    console.log('Screenshot saved to C:/CSE/SOA-PROJECT/browser_landing_viewport.png');

    // Check console errors
    const logs = await send('Runtime.evaluate', { expression: 'document.title + " | " + document.body.innerText.slice(0, 200)' });
    console.log('Rendered Content Preview:', logs.result.value);

    ws.close();
    process.exit(0);
  };
}

capture().catch(console.error);
