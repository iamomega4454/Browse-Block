// Module 6 — emit categorical signals once per document and correlation window.
(() => {
  const last = new Map();
  function signal(kind) {
    const now = performance.now();
    if (now - (last.get(kind) ?? -Infinity) < 60000) return;
    last.set(kind,now);
    chrome.runtime.sendMessage({type:'MINING_SIGNAL',kind}).catch(()=>last.delete(kind));
  }
  function inspect(script, manual = false) {
    if (script.src || script.textContent.length > 32768 ||
        !['','module','text/javascript','application/javascript'].includes(script.type.trim().toLowerCase())) return;
    if (/\bnew\s+CoinHive\s*\.\s*(Anonymous|User)\s*\(/.test(script.textContent)) {
      if (manual === true) return true;
      signal('inline');
    }
  }
  globalThis.bbMining = config => {
    for (const script of document.querySelectorAll('script')) {
      if (inspect(script,true)) return 1;
      if (!script.src) continue;
      try {
        const url = new URL(script.src);
        if (url.host === config.scriptHost && url.pathname === config.scriptPath) return 1;
      } catch {}
    }
    return 0;
  };
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.localName === 'script') inspect(node);
    else node.querySelectorAll('script').forEach(inspect);
  }
  new MutationObserver(records=>{
    for (const record of records) {
      if (record.target.localName === 'script') inspect(record.target);
      record.addedNodes.forEach(scan);
    }
  }).observe(document,{childList:true,subtree:true});
  document.querySelectorAll('script').forEach(inspect);
  new PerformanceObserver(list=>{
    for (const entry of list.getEntries()) {
      if (['worker','sharedworker'].includes(entry.initiatorType)) signal('worker');
      if (/\.wasm$/i.test(new URL(entry.name,document.baseURI).pathname) ||
          entry.contentType === 'application/wasm') signal('wasm');
    }
  }).observe({type:'resource',buffered:true});
})();
