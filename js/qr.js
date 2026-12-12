// qr.js: generador de códigos QR sin dependencias (modo byte, corrección M, versiones 1 a 6)
const QRV=[[26,16,10,1],[44,28,16,1],[70,44,26,1],[100,64,18,2],[134,86,24,2],[172,108,16,4]],QRA=[[],[6,18],[6,22],[6,26],[6,30],[6,34]];
function gfm(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z}
function rsDiv(n){const r=Array(n-1).fill(0).concat(1);let t=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){r[j]=gfm(r[j],t);if(j+1<n)r[j]^=r[j+1]}t=gfm(t,2)}return r}
function rsRem(d,g){const r=g.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);g.forEach((c,i)=>r[i]^=gfm(c,f))}return r}
function qrMatrix(text){
 const bytes=[...new TextEncoder().encode(text)];let ver=0;
 while(ver<6&&bytes.length>Math.floor((QRV[ver][1]*8-12)/8))ver++;if(ver===6)return null;
 const [,dc,ec,nb]=QRV[ver],size=21+4*ver,bits=[],put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
 put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));put(0,Math.min(4,dc*8-bits.length));while(bits.length%8)bits.push(0);
 for(let p=0xEC;bits.length<dc*8;p^=0xEC^0x11)put(p,8);
 const data=[];for(let i=0;i<dc;i++){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i*8+j];data.push(b)}
 const g=rsDiv(ec),per=dc/nb,blk=[];for(let i=0;i<nb;i++){const d=data.slice(i*per,(i+1)*per);blk.push([d,rsRem(d,g)])}
 const cw=[];for(let i=0;i<per;i++)blk.forEach(b=>cw.push(b[0][i]));for(let i=0;i<ec;i++)blk.forEach(b=>cw.push(b[1][i]));
 const m=Array.from({length:size},()=>Array(size).fill(false)),fn=Array.from({length:size},()=>Array(size).fill(false)),set=(x,y,d)=>{m[y][x]=d;fn[y][x]=true};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const[cx,cy]of[[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size){const d=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,d!==2&&d!==4)}}
 const al=QRA[ver];al.forEach((cx,i)=>al.forEach((cy,j)=>{if(!((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0)))for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
 const fb=mk=>{let r=mk;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);return((mk<<10)|r)^0x5412};
 const drawF=mk=>{const b=fb(mk),q=i=>((b>>>i)&1)===1;for(let i=0;i<=5;i++)set(8,i,q(i));set(8,7,q(6));set(8,8,q(7));set(7,8,q(8));for(let i=9;i<15;i++)set(14-i,8,q(i));
  for(let i=0;i<8;i++)set(size-1-i,8,q(i));for(let i=8;i<15;i++)set(8,size-15+i,q(i));set(8,size-8,true)};
 drawF(0);let k=0;const tb=cw.length*8;
 for(let r=size-1;r>=1;r-=2){if(r===6)r=5;for(let v=0;v<size;v++)for(let j=0;j<2;j++){const x=r-j,y=((r+1)&2)===0?size-1-v:v;if(!fn[y][x]&&k<tb){m[y][x]=((cw[k>>>3]>>>(7-(k&7)))&1)===1;k++}}}
 const MK=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
 const apply=n=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!fn[y][x]&&MK[n](x,y))m[y][x]=!m[y][x]};
 const pen=()=>{let s=0;for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++)if(m[y][x]===m[y][x+1]&&m[y][x]===m[y+1][x]&&m[y][x]===m[y+1][x+1])s+=3;
  for(let t=0;t<2;t++)for(let a=0;a<size;a++){let run=1;for(let b=1;b<size;b++){const p=t?m[b-1][a]:m[a][b-1],q=t?m[b][a]:m[a][b];if(p===q){run++;if(run===5)s+=3;else if(run>5)s++}else run=1}}return s};
 let best=0,bp=1e9;for(let n=0;n<8;n++){apply(n);drawF(n);const p=pen();if(p<bp){bp=p;best=n}apply(n)}
 apply(best);drawF(best);return m;
}
function qrSvg(t){const m=qrMatrix(t);if(!m)return'';const n=m.length,d=[];m.forEach((r,y)=>r.forEach((c,x)=>{if(c)d.push(`M${x+4} ${y+4}h1v1h-1z`)}));
 return `<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="Código QR de asistencia"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d.join('')}" fill="#000"/></svg>`}
