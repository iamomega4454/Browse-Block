// Module 1 through Module 6 — run inside the extension's isolated world.
async function inspectFrame(policy) {
  async function check(fn) {
    try {
      const result = await fn();
      return typeof result === 'number' ? {level:result} : result;
    } catch { return null; }
  }
  const topFrame = window === window.top;
  const [xss,forms,click,mining,qr] = await Promise.all([
    check(globalThis.bbXss), check(globalThis.bbForms), check(globalThis.bbClick),
    topFrame && check(()=>globalThis.bbMining(policy)), check(globalThis.bbQr)
  ]);
  return {xss,forms,click,mining,qr};
}

function combineScan(page,signals,frames) {
  const top = frames[0];
  const rows = [];
  function add(name,...checks) {
    const levels = checks.map(item=>item?.level);
    const level = Math.max(0,...levels.filter(Number.isInteger));
    const partial = checks.some(item=>!Number.isInteger(item?.level) || item.partial);
    const label = level===2 ? 'High threat' : level===1 ? 'Suspicious' :
      partial ? 'Incomplete' : 'No finding';
    rows.push({name,level,partial,label:label+(level && partial?' · partial':'')});
  }
  // Module 1 — page URL.
  const category = page.result?.category;
  add('URL phishing',{level:category==='High Threat'?2:category==='Legitimate'?0:null});
  // Module 2, Module 3 and Module 5 — include accessible HTTP(S) frames.
  add('XSS',...frames.map(f=>f?.xss));
  add('Credential harvesting',...frames.map(f=>f?.forms));
  add('Clickjacking',...frames.map(f=>f?.click));
  // Module 4 and Module 6 — navigation and mining signals.
  add('Malicious redirects',{level:signals.redirect});
  add('Cryptojacking',top?.mining,{level:signals.mining});
  // Module 1 — QR destinations are independent of the page URL.
  add('QR destinations',...frames.map(f=>f?.qr));
  const targets=frames.flatMap(f=>f?.qr?.targets || []);
  if (targets.length) rows.at(-1).label=targets.map(t=>t.host+' · '+t.category).join('\n')+
    (rows.at(-1).partial?'\nPartial coverage':'');
  const level=Math.max(...rows.map(row=>row.level));
  const partial=rows.some(row=>row.partial);
  const summary=level===2?'High threat detected':level===1?'Suspicious activity':
    partial?'Scan incomplete':'No threats detected';
  return {rows,summary:summary+(partial && level?' · scan incomplete':''),level,partial};
}

async function scanDocument(tab,send) {
  const frames=await chrome.webNavigation.getAllFrames({tabId:tab.id});
  const top=frames.find(f=>f.frameId===0);
  if (!top?.documentId || top.url!==tab.url) throw Error('Page changed. Scan again.');
  const ids=[top,...frames.filter(f=>f.frameId!==0 && /^https?:/.test(f.url))].map(f=>f.documentId);
  const policy=await fetch(chrome.runtime.getURL('modules/cryptojacking/policy.json')).then(r=>r.json());
  const [page,signals,results]=await Promise.all([
    send({type:'SCAN_URL',url:tab.url}),
    send({type:'TAB_SIGNALS',tabId:tab.id,documentId:top.documentId,url:tab.url}),
    chrome.scripting.executeScript({target:{tabId:tab.id,allFrames:true},func:inspectFrame,args:[policy]})
  ]);
  const current=await chrome.webNavigation.getFrame({tabId:tab.id,frameId:0});
  if (current?.documentId!==top.documentId || current.url!==tab.url) throw Error('Page changed. Scan again.');
  const byId=new Map(results.map(r=>[r.documentId,r.result]));
  return combineScan(page,signals,ids.map(id=>byId.get(id)));
}
