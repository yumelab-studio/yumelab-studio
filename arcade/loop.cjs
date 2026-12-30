// Indexed frames with a shared palette and changed-region updates.
module.exports=function(scene,frames,coins,body,feet){
const W=960,H=240,palette=['#101936'],base=Buffer.alloc(W*H)
let buf=base,prev,blocks=[]
function paint(x,y,w,h,c){
 let color=palette.indexOf(c)
 if(color<0)color=palette.push(c)-1
 if(x+w<=0||x>=W)return
 for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)
 buf.fill(color,j*W+Math.max(0,x),j*W+Math.min(W,x+w))
}
function rects(s){return Array.from(s.matchAll(/<rect x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="(\d+)" fill="(#[a-f0-9]+)"/g),m=>[+m[1],+m[2],+m[3],+m[4],m[5]])}
for(let part of scene.split(/<circle[^>]*>/)){
 if(!part.startsWith('<rect x="')||!part.length)continue
 if(part!==scene.split('<circle')[0])for(let y=-32;y<=32;y++){
 let dx=Math.floor(Math.sqrt(1024-y*y));paint(802-dx,52+y,2*dx+1,1,'#ffe9c3')}
 for(let r of rects(part))paint(...r)
}
const poses=feet.map(f=>rects(body).concat(rects(f).map(([x,y,...r])=>[x,y+39,...r])))
const word=n=>[n&255,n>>8]
for(let i=0;i<frames.length;i++){
 buf=Buffer.from(base)
 for(let [x,y,end] of coins){
 paint(x-9,y,18,5,'#437af1');paint(x-9,y,18,2,'#a5daff')
 if(i<end){paint(x-6,y-22,12,14,'#f48b24');paint(x-4,y-24,8,18,'#ffce42');paint(x-2,y-21,3,10,'#fff8c7')}
 }
 const [x,y]=frames[i]
 for(let [a,b,...r] of poses[Math.floor(i/4)%2])paint(x+a,y+b,...r)
 let l=0,t=0,right=W-1,bottom=H-1
 if(prev){
 l=W;t=H;right=bottom=-1
 for(let j=0;j<buf.length;j++)if(buf[j]!==prev[j]){
 let a=j%W,b=Math.floor(j/W)
 l=Math.min(l,a);right=Math.max(right,a);t=Math.min(t,b);bottom=Math.max(bottom,b)
 }
 if(right<0)l=right=t=bottom=0
 }
 prev=buf
 let bytes=[],bits=0,value=0,count=0
 // Clear before the dictionary reaches 64 entries to keep six-bit codes.
 function code(n){value|=n<<bits;bits+=6;if(bits>=8){bytes.push(value&255);value>>=8;bits-=8}}
 for(let b=t;b<=bottom;b++)for(let a=l;a<=right;a++){
 if(count++%28===0)code(32)
 code(buf[b*W+a])
 }
 code(33);if(bits)bytes.push(value)
 let data=[33,249,4,4,4,0,0,0,44,...word(l),...word(t),...word(right-l+1),...word(bottom-t+1),0,5]
 for(let j=0;j<bytes.length;j+=255)data.push(Math.min(255,bytes.length-j),...bytes.slice(j,j+255))
 blocks.push(Buffer.from([...data,0]))
}
if(palette.length>32)throw Error('Palette overflow')
const colors=Buffer.from(palette.map(c=>c.slice(1)).join('').padEnd(192,'0'),'hex')
require('fs').writeFileSync('dist/run.gif',Buffer.concat([Buffer.from('GIF89a'),Buffer.from([...word(W),...word(H),244,0,0]),colors,Buffer.from([33,255,11]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0]),...blocks,Buffer.from([59])]))
}
