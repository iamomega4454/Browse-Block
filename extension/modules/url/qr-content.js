// Module 1 — share local QR analysis across automatic and manual scans.
(() => {
  const pending = new Set(), visible = new WeakSet(), processed = new WeakMap(), reported = new Map();
  let busy = false, decoder;
  async function load() {
    if (globalThis.BarcodeDetector) {
      try {
        if ((await BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
          const reader = new BarcodeDetector({formats:['qr_code']});
          return async canvas => (await reader.detect(canvas)).map(item=>item.rawValue);
        }
      } catch {}
    }
    if (!globalThis.bbDecodeQr) await chrome.runtime.sendMessage({type:'LOAD_QR_DECODER'});
    if (!globalThis.bbDecodeQr) throw Error('Decoder unavailable');
    return canvas => bbDecodeQr(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height));
  }
  async function inspect(element,manual=false) {
    if (!element.isConnected || (!manual && !visible.has(element))) return [];
    const image = element.localName === 'img';
    const width = image ? element.naturalWidth : element.width;
    const height = image ? element.naturalHeight : element.height;
    if (!width || !height || width*height>16000000) throw Error('Unreadable image');
    if (Math.min(width,height)<21) return [];
    const key = image ? element.currentSrc : width+'x'+height;
    if (!manual && processed.get(element)===key) return [];
    processed.set(element,key);
    const canvas = document.createElement('canvas');
    const scale = Math.min(1,1024/Math.max(width,height));
    canvas.width = Math.max(1,Math.round(width*scale));
    canvas.height = Math.max(1,Math.round(height*scale));
    canvas.getContext('2d').drawImage(element,0,0,canvas.width,canvas.height);
    decoder ??= load().catch(error=>{decoder=undefined;throw error;});
    const texts = await (await decoder)(canvas);
    if (!element.isConnected || (image && element.currentSrc!==key)) throw Error('Image changed');
    const results=[];
    for (const raw of texts) {
      const url=raw.trim();
      if (!/^https?:\/\//i.test(url) || url.length>8192) {results.push(null);continue;}
      if (!reported.has(url)) {
        const task=chrome.runtime.sendMessage({type:'SCAN_QR_URL',url})
          .then(reply=>reply?.ok ? reply : null).catch(()=>null);
        reported.set(url,task);
        if (reported.size>128) reported.delete(reported.keys().next().value);
      }
      const result=await reported.get(url);
      if (!result) reported.delete(url);
      results.push(result);
    }
    return results;
  }
  globalThis.bbQr = async () => {
    const images=document.querySelectorAll('img,canvas');
    const found=new Set();
    let partial=images.length>200;
    for (const el of Array.from(images).slice(0,200)) {
      try {
        for (const item of await inspect(el,true)) {
          if (item) found.add(item);
          else partial=true;
        }
      } catch {partial=true;}
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    const targets=[...found];
    return {level:targets.some(item=>item.category==='High Threat')?2:0,partial,targets};
  };
  // Embedded frames participate only on explicit manual scans.
  if (window !== window.top) return;
  async function drain() {
    if (busy) return;
    busy = true;
    while (pending.size) {
      const element = pending.values().next().value;
      pending.delete(element);
      try {await inspect(element);} catch { /* Unreadable pixels or no decodable QR. */ }
      await new Promise(resolve=>setTimeout(resolve,30));
    }
    pending.clear();
    busy = false;
  }
  function queue(el) {
    if (visible.has(el)) {pending.add(el); void drain();}
  }
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) {visible.add(entry.target); queue(entry.target);}
      else {visible.delete(entry.target); pending.delete(entry.target);}
    }
  });
  function observe(node) {
    if (node.nodeType !== 1) return;
    if (node.matches('img,canvas')) observer.observe(node);
    node.querySelectorAll('img,canvas').forEach(el=>observer.observe(el));
  }
  const mutations = new MutationObserver(records=>{
    for (const record of records) {
      if (record.type === 'attributes') {processed.delete(record.target);queue(record.target);}
      else {
        record.addedNodes.forEach(observe);
        record.removedNodes.forEach(node=>{
          if (node.nodeType !== 1 || node.isConnected) return;
          if (node.matches('img,canvas')) observer.unobserve(node);
          node.querySelectorAll('img,canvas').forEach(el=>observer.unobserve(el));
        });
      }
    }
  });
  mutations.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['src','srcset','width','height']});
  document.addEventListener('load',e=>{if(e.target.localName==='img') queue(e.target);},true);
  observe(document.documentElement);
})();
