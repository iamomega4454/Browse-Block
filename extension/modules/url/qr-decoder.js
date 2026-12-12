// Module 1 — fallback for clean, axis-aligned QR images without native BarcodeDetector.
globalThis.bbDecodeQr = (() => {
  // QR block and alignment tables from qrcode-terminal/vendor/QRCode (see QR-LICENSE.txt).
  const blocks = [
    [1,26,19],
    [1,26,16],
    [1,26,13],
    [1,26,9],
    [1,44,34],
    [1,44,28],
    [1,44,22],
    [1,44,16],
    [1,70,55],
    [1,70,44],
    [2,35,17],
    [2,35,13],
    [1,100,80],
    [2,50,32],
    [2,50,24],
    [4,25,9],
    [1,134,108],
    [2,67,43],
    [2,33,15,2,34,16],
    [2,33,11,2,34,12],
    [2,86,68],
    [4,43,27],
    [4,43,19],
    [4,43,15],
    [2,98,78],
    [4,49,31],
    [2,32,14,4,33,15],
    [4,39,13,1,40,14],
    [2,121,97],
    [2,60,38,2,61,39],
    [4,40,18,2,41,19],
    [4,40,14,2,41,15],
    [2,146,116],
    [3,58,36,2,59,37],
    [4,36,16,4,37,17],
    [4,36,12,4,37,13],
    [2,86,68,2,87,69],
    [4,69,43,1,70,44],
    [6,43,19,2,44,20],
    [6,43,15,2,44,16],
    [4,101,81],
    [1,80,50,4,81,51],
    [4,50,22,4,51,23],
    [3,36,12,8,37,13],
    [2,116,92,2,117,93],
    [6,58,36,2,59,37],
    [4,46,20,6,47,21],
    [7,42,14,4,43,15],
    [4,133,107],
    [8,59,37,1,60,38],
    [8,44,20,4,45,21],
    [12,33,11,4,34,12],
    [3,145,115,1,146,116],
    [4,64,40,5,65,41],
    [11,36,16,5,37,17],
    [11,36,12,5,37,13],
    [5,109,87,1,110,88],
    [5,65,41,5,66,42],
    [5,54,24,7,55,25],
    [11,36,12,7,37,13],
    [5,122,98,1,123,99],
    [7,73,45,3,74,46],
    [15,43,19,2,44,20],
    [3,45,15,13,46,16],
    [1,135,107,5,136,108],
    [10,74,46,1,75,47],
    [1,50,22,15,51,23],
    [2,42,14,17,43,15],
    [5,150,120,1,151,121],
    [9,69,43,4,70,44],
    [17,50,22,1,51,23],
    [2,42,14,19,43,15],
    [3,141,113,4,142,114],
    [3,70,44,11,71,45],
    [17,47,21,4,48,22],
    [9,39,13,16,40,14],
    [3,135,107,5,136,108],
    [3,67,41,13,68,42],
    [15,54,24,5,55,25],
    [15,43,15,10,44,16],
    [4,144,116,4,145,117],
    [17,68,42],
    [17,50,22,6,51,23],
    [19,46,16,6,47,17],
    [2,139,111,7,140,112],
    [17,74,46],
    [7,54,24,16,55,25],
    [34,37,13],
    [4,151,121,5,152,122],
    [4,75,47,14,76,48],
    [11,54,24,14,55,25],
    [16,45,15,14,46,16],
    [6,147,117,4,148,118],
    [6,73,45,14,74,46],
    [11,54,24,16,55,25],
    [30,46,16,2,47,17],
    [8,132,106,4,133,107],
    [8,75,47,13,76,48],
    [7,54,24,22,55,25],
    [22,45,15,13,46,16],
    [10,142,114,2,143,115],
    [19,74,46,4,75,47],
    [28,50,22,6,51,23],
    [33,46,16,4,47,17],
    [8,152,122,4,153,123],
    [22,73,45,3,74,46],
    [8,53,23,26,54,24],
    [12,45,15,28,46,16],
    [3,147,117,10,148,118],
    [3,73,45,23,74,46],
    [4,54,24,31,55,25],
    [11,45,15,31,46,16],
    [7,146,116,7,147,117],
    [21,73,45,7,74,46],
    [1,53,23,37,54,24],
    [19,45,15,26,46,16],
    [5,145,115,10,146,116],
    [19,75,47,10,76,48],
    [15,54,24,25,55,25],
    [23,45,15,25,46,16],
    [13,145,115,3,146,116],
    [2,74,46,29,75,47],
    [42,54,24,1,55,25],
    [23,45,15,28,46,16],
    [17,145,115],
    [10,74,46,23,75,47],
    [10,54,24,35,55,25],
    [19,45,15,35,46,16],
    [17,145,115,1,146,116],
    [14,74,46,21,75,47],
    [29,54,24,19,55,25],
    [11,45,15,46,46,16],
    [13,145,115,6,146,116],
    [14,74,46,23,75,47],
    [44,54,24,7,55,25],
    [59,46,16,1,47,17],
    [12,151,121,7,152,122],
    [12,75,47,26,76,48],
    [39,54,24,14,55,25],
    [22,45,15,41,46,16],
    [6,151,121,14,152,122],
    [6,75,47,34,76,48],
    [46,54,24,10,55,25],
    [2,45,15,64,46,16],
    [17,152,122,4,153,123],
    [29,74,46,14,75,47],
    [49,54,24,10,55,25],
    [24,45,15,46,46,16],
    [4,152,122,18,153,123],
    [13,74,46,32,75,47],
    [48,54,24,14,55,25],
    [42,45,15,32,46,16],
    [20,147,117,4,148,118],
    [40,75,47,7,76,48],
    [43,54,24,22,55,25],
    [10,45,15,67,46,16],
    [19,148,118,6,149,119],
    [18,75,47,31,76,48],
    [34,54,24,34,55,25],
    [20,45,15,61,46,16]
  ];
  const alignment = [
    [],
    [6,18],
    [6,22],
    [6,26],
    [6,30],
    [6,34],
    [6,22,38],
    [6,24,42],
    [6,26,46],
    [6,28,50],
    [6,30,54],
    [6,32,58],
    [6,34,62],
    [6,26,46,66],
    [6,26,48,70],
    [6,26,50,74],
    [6,30,54,78],
    [6,30,56,82],
    [6,30,58,86],
    [6,34,62,90],
    [6,28,50,72,94],
    [6,26,50,74,98],
    [6,30,54,78,102],
    [6,28,54,80,106],
    [6,32,58,84,110],
    [6,30,58,86,114],
    [6,34,62,90,118],
    [6,26,50,74,98,122],
    [6,30,54,78,102,126],
    [6,26,52,78,104,130],
    [6,30,56,82,108,134],
    [6,34,60,86,112,138],
    [6,30,58,86,114,142],
    [6,34,62,90,118,146],
    [6,30,54,78,102,126,150],
    [6,24,50,76,102,128,154],
    [6,28,54,80,106,132,158],
    [6,32,58,84,110,136,162],
    [6,26,54,82,110,138,166],
    [6,30,58,86,114,142,170]
  ];
  const masks = [
    (x,y)=>(x+y)%2, (_,y)=>y%2, x=>x%3, (x,y)=>(x+y)%3,
    (x,y)=>((y>>1)+Math.floor(x/3))%2, (x,y)=>x*y%2+x*y%3,
    (x,y)=>(x*y%2+x*y%3)%2, (x,y)=>((x+y)%2+x*y%3)%2
  ];
  function payload(bytes,version) {
    let offset=0;
    function read(n) {
      if (offset+n>bytes.length*8) throw Error('Incomplete QR');
      let value=0;
      while (n--) {
        value=value*2+((bytes[offset>>3]>>(7-offset%8))&1);
        offset++;
      }
      return value;
    }
    const output=[];
    while (offset+4<=bytes.length*8) {
      const mode=read(4);
      if (!mode) break;
      if (mode===7 && read(8)===26) continue;
      const group=version<10?0:version<27?1:2;
      if (mode===4) {
        let count=read(group?16:8);
        while (count--) output.push(read(8));
      } else if (mode===2) {
        const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
        let count=read(9+2*group);
        while (count>0) {
          const pair=read(count>1?11:6);
          if (pair>=(count>1?2025:45)) throw Error('Invalid QR text');
          if (count>1) output.push(alphabet.charCodeAt(Math.floor(pair/45)));
          output.push(alphabet.charCodeAt(pair%45));
          count-=2;
        }
      } else if (mode===1) {
        let count=read(10+2*group);
        while (count>0) {
          const size=Math.min(count,3);
          const digits=String(read(3*size+1)).padStart(size,'0');
          if (digits.length!==size) throw Error('Invalid QR digits');
          for (const digit of digits) output.push(digit.charCodeAt(0));
          count-=size;
        }
      } else throw Error('Unsupported QR encoding');
    }
    return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(output));
  }
  // Verify every Reed–Solomon block before interpreting any destination.
  function verify(bytes,parity) {
    let root=1;
    for (let j=0;j<parity;j++) {
      let sum=0;
      for (const byte of bytes) {
        let product=0;
        for (let k=128;k;k>>=1) {
          product=(product<<1)^((product&128)?285:0);
          if (root&k) product^=sum;
        }
        sum=product^byte;
      }
      if (sum) throw Error('Damaged QR');
      root=(root<<1)^((root&128)?285:0);
    }
  }
  function decode(bit,v,n) {
    let format=0;
    for (let i=0;i<15;i++) format|=bit(8,i<6?i:i<8?i+1:n-15+i)<<i;
    format^=0x5412;
    let remainder=format;
    for (let i=14;i>=10;i--) if (remainder&(1<<i)) remainder^=0x537<<(i-10);
    if (remainder) throw Error('Invalid format');
    const mask=masks[(format>>10)&7];
    const centers=alignment[v-1];
    function reserved(x,y) {
      if ((x<9 && (y<9 || y>=n-8)) || (x>=n-8 && y<9) || x===6 || y===6) return true;
      if (v>=7 && ((x>=n-11 && y<6)||(y>=n-11 && x<6))) return true;
      return centers.some(a=>Math.abs(a-x)<=2 && centers.some(b=>Math.abs(b-y)<=2 &&
        !(a===6 && (b===6 || b===n-7) || b===6 && a===n-7)));
    }
    const raw=[];
    let up=true, value=0, count=0;
    for (let col=n-1;col>0;col-=2) {
      if (col===6) col--;
      for (let row=0;row<n;row++) {
        const y=up?n-1-row:row;
        for (const x of [col,col-1]) {
          if (reserved(x,y)) continue;
          value=(value<<1)|(bit(x,y)^Number(!mask(x,y)));
          if (++count%8===0) raw.push(value&255);
        }
      }
      up=!up;
    }
    const spec=blocks[(v-1)*4+([1,0,3,2][format>>13])];
    const groups=[];
    for (let i=0;i<spec.length;i+=3) {
      for (let j=0;j<spec[i];j++) groups.push({data:spec[i+2],bytes:[]});
    }
    const parity=spec[1]-spec[2];
    let index=0;
    for (let i=0;i<Math.max(...groups.map(g=>g.data));i++)
      for (const g of groups) if (i<g.data) g.bytes.push(raw[index++]);
    for (let i=0;i<parity;i++) for (const g of groups) g.bytes.push(raw[index++]);
    if (index!==raw.length) throw Error('Invalid QR size');
    for (const g of groups) verify(g.bytes,parity);
    const bytes=groups.flatMap(g=>g.bytes.slice(0,g.data));
    return payload(bytes,v);
  }
  return ({data,width,height})=>{
    const dark=(x,y)=>{
      const i=(width*y+x)*4;
      return data[i+3]>127 && data[i]+data[i+1]+data[i+2]<384;
    };
    let left=width,top=height,right=-1,bottom=-1;
    for (let y=0;y<height;y++) for (let x=0;x<width;x++) if (dark(x,y)) {
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const w=right-left+1,h=bottom-top+1;
    if (Math.abs(w-h)>w*.1) return [];
    for (let v=1;v<=40;v++) {
      const n=17+4*v;
      if (n>Math.min(w,h)) break;
      const bit=(x,y)=>Number(dark(left+Math.floor((x+.5)*w/n),top+Math.floor((y+.5)*h/n)));
      function finder(x,y) {
        for (let i=0;i<7;i++) for (let j=0;j<7;j++)
          if (bit(x+i,y+j)!==Number(Math.max(Math.abs(i-3),Math.abs(j-3))!==2)) return false;
        return true;
      }
      if (Array.from({length:n-16},(_,i)=>bit(8+i,6)).some((b,i)=>b!==1-i%2)) continue;
      if (finder(0,0)&&finder(n-7,0)&&finder(0,n-7)) return [decode(bit,v,n)];
    }
    return [];
  };
})();
