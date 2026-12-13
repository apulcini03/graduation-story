// Harness opzionale: Node 22.12+ e Chrome isolato con remote debugging attivo.
export const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';

export const coverCompleted = `(async()=>{
  const deadline=performance.now()+12000;
  while(document.querySelector('[data-cover-state]')?.dataset.coverState==='ANIMATING'){
    if(performance.now()>deadline)throw Error('Timeout completamento copertina');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  while(document.querySelector('[data-book-scene]')?.dataset.openingPhase==='ready-reveal'){
    if(performance.now()>deadline)throw Error('Timeout comparsa azione apertura');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
})()`;

/** Attende il nuovo documento, anche ricaricando lo stesso URL, senza interrogare il contesto uscente. */
export async function navigate(browser, url, selector = '.cover-sheet') {
  for (let attempt = 0; ; attempt++) {
    try {
      await browser.evaluate(`document.documentElement?.setAttribute('data-cdp-leaving','true')`);
      break;
    } catch (error) {
      if (attempt >= 100 || !/navigated or closed|context.*destroyed|Cannot find context/i.test(error.message)) throw error;
      await new Promise(resolve => setTimeout(resolve, 20));
    }
  }
  await browser.send('Page.navigate', { url });
  for (let attempt = 0; attempt < 300; attempt++) {
    try {
      if (await browser.evaluate(`document.readyState==='complete'&&!document.documentElement.hasAttribute('data-cdp-leaving')&&!!document.querySelector(${JSON.stringify(selector)})`)) {
        await browser.send('Emulation.setFocusEmulationEnabled', { enabled: false });
        await browser.send('Page.bringToFront');
        await browser.send('Emulation.setFocusEmulationEnabled', { enabled: true });
        return;
      }
    } catch (error) {
      if (!/navigated or closed|context.*destroyed|Cannot find context/i.test(error.message)) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  throw new Error(`Documento non disponibile: ${url}`);
}

export async function connect(endpoint = process.env.CDP_ENDPOINT || 'http://127.0.0.1:9222') {
  const response = await fetch(`${endpoint}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error('Impossibile creare la scheda Chrome di test');
  const target = await response.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let sequence = 0;
  let closed = false;
  let geometryQueue = Promise.resolve();
  const pending = new Map();
  const errors = [];
  const failed = [];
  const requests = [];
  const requestUrls = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const request = pending.get(message.id);
      if (!request) return;
      clearTimeout(request.timeout);
      pending.delete(message.id);
      if (message.error) request.reject(new Error(JSON.stringify(message.error)));
      else request.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry);
    if (message.method === 'Network.requestWillBeSent') {
      requests.push(message.params.request);
      requestUrls.set(message.params.requestId, message.params.request.url);
    }
    if (message.method === 'Network.loadingFailed') failed.push({ ...message.params, url: requestUrls.get(message.params.requestId) });
  });
  // Screenshot capture temporarily changes emulated geometry in Chromium. Serialize
  // it with viewport overrides so a pending paint cannot restore the old viewport.
  function send(method, params = {}) {
    if (method === 'Page.captureScreenshot' || method === 'Emulation.setDeviceMetricsOverride') {
      const operation = geometryQueue.then(() => sendRaw(method, params));
      geometryQueue = operation.catch(() => {});
      return operation;
    }
    return sendRaw(method, params);
  }
  function sendRaw(method, params = {}) {
    if (closed) return Promise.reject(new Error('CDP session closed'));
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout: ${method}${params.expression ? `: ${params.expression.slice(0, 180)}` : ''}`));
      }, 45000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      .catch(error => { throw new Error(`${error.message}: ${expression.slice(0, 180)}`); });
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result.value;
  }
  for (const domain of ['Page', 'Runtime', 'Network', 'Log', 'DOM', 'CSS']) await send(`${domain}.enable`);
  await send('Page.bringToFront');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await navigate({ send, evaluate }, 'about:blank', 'html');
  // Alcuni host macOS sospendono il display link headless: una cattura minima
  // opzionale richiede un paint, senza alterare il clock o lo stato applicativo.
  let painting = false;
  const heartbeat = process.env.COVER_FRAME_HEARTBEAT === '1' ? setInterval(async () => {
    if (painting) return;
    painting = true;
    try { await send('Page.captureScreenshot', { format: 'jpeg', quality: 1, clip: {x:0,y:0,width:1,height:1,scale:1} }); } catch {}
    finally { painting = false; }
  }, 100) : undefined;
  return {
    send, evaluate, errors, failed, requests,
    async close() {
      closed = true;
      clearInterval(heartbeat);
      for (const request of pending.values()) { clearTimeout(request.timeout); request.reject(new Error('CDP session closed')); }
      pending.clear();
      socket.close();
      await fetch(`${endpoint}/json/close/${target.id}`);
    },
  };
}
