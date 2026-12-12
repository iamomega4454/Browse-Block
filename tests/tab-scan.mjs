// Module 1 through Module 6 — exercise the popup without a live browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx={};
vm.runInNewContext(readFileSync('extension/tab-scan.js','utf8'),ctx);
const page={result:{category:'Legitimate'}};
const signals={redirect:0,mining:0};
const frame={xss:{level:0},forms:{level:0},click:{level:0},mining:{level:0},qr:{level:0,targets:[]}};
const combine=(changes={},other=[])=>ctx.combineScan(page,signals,[{...frame,...changes},...other]);
assert.equal(combine().summary,'No threats detected');
assert.equal(combine().rows.length,7);
assert.equal(combine({qr:null}).summary,'Scan incomplete');
assert.equal(combine({},[undefined]).partial,true);
for (const key of Object.keys(frame)) {
  assert.equal(combine({[key]:{level:2}}).level,2);
}
assert.equal(combine({},[{...frame,xss:{level:1}}]).level,1);
const risk=combine({qr:{level:2,partial:true,targets:[{host:'example.test',category:'High Threat'}]}});
assert.match(risk.summary,/High threat.*incomplete/);
assert.match(risk.rows.at(-1).label,/example.test/);
const top={frameId:0,url:'https://example.org/',documentId:'doc'};
ctx.chrome={runtime:{getURL:x=>x},webNavigation:{getAllFrames:async()=>[top],getFrame:async()=>top},
  scripting:{executeScript:async()=>[{documentId:'doc',result:frame}]}};
ctx.fetch=async()=>({json:async()=>({})});
const run=()=>ctx.scanDocument({id:1,url:top.url},async msg=>msg.type==='SCAN_URL'?page:signals);
assert.equal((await run()).summary,'No threats detected');
ctx.chrome.webNavigation.getFrame=async()=>({...top,documentId:'new'});
await assert.rejects(run(),/Page changed/);

// Module 1 — static QR fixture for https://example.org (version 2, L).
const rows=[
  "1111111000101010101111111",
  "1000001010100101101000001",
  "1011101000001000101011101",
  "1011101011101110001011101",
  "1011101001000000101011101",
  "1000001011011111001000001",
  "1111111010101010101111111",
  "0000000001110010100000000",
  "1111101111010000010101010",
  "1110100000101100010100010",
  "0001001010100111100101011",
  "0001010010001101101100001",
  "0011011101101011011010111",
  "1111110011000000100101010",
  "1010001010111001001111011",
  "1010100111110011111110001",
  "1011101111110000111110100",
  "0000000010101111100011000",
  "1111111010100110101010111",
  "1000001001001100100011010",
  "1011101011101011111110101",
  "1011101010000001011011111",
  "1011101010011001000001101",
  "1000001011110010110111001",
  "1111111010110000011111111"
];
await import('../extension/modules/url/qr-decoder.js');
const data=rows.flatMap(row=>[...row].flatMap(bit=>bit==='1'?[0,0,0,255]:[255,255,255,255]));
const pixels={width:25,height:25,data};
assert.deepEqual(bbDecodeQr(pixels),['https://example.org']);
for(let i=data.length-4;i<data.length-1;i++) data[i]=255-data[i];
assert.throws(()=>bbDecodeQr(pixels),/Damaged/);
console.log('Combined tab scan and local QR decoding passed');
