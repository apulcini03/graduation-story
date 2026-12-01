// Harness opzionale: Node 22.12+ e Chrome isolato con remote debugging attivo.
export const settled = 'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))';

export const coverCompleted = `(async()=>{
  const deadline=performance.now()+12000;
  while(document.querySelector('[data-cover-state]')?.dataset.coverState==='ANIMATING'){
    if(performance.now()>deadline)throw Error('Timeout completamento copertina');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
})()`;

export async function connect(endpoint = 'http://127.0.0.1:9222') {
  const response = await fetch(`${endpoint}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error('Impossibile creare la scheda Chrome di test');
  const target = await response.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let sequence = 0;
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
  function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result.value;
  }
  for (const domain of ['Page', 'Runtime', 'Network', 'Log', 'DOM', 'CSS']) await send(`${domain}.enable`);
  await send('Page.bringToFront');
  return {
    send, evaluate, errors, failed, requests,
    async close() {
      socket.close();
      await fetch(`${endpoint}/json/close/${target.id}`);
    },
  };
}
