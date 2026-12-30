const fs=require('node:fs')
function render(points){
let seed=22,rand=n=>(seed=seed*16807%2147483647)%n
let scene='',anim='',items=''
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
for(let i=0;i<95;i++)scene+=rect(rand(960),rand(136),2,2,'#75a4ce')
scene+='<circle cx="802" cy="52" r="32" fill="#ffe9c3"/>'
for(let layer of [0,1])for(let x=0;x<960;){
let w=24+rand(57),y=81+rand(75)+layer*40,c=layer?'#0a122a':'#202f57'
scene+=rect(x,y,w,240-y,c)+rect(x+6,y-8,10,8,c)+rect(x+9,y-22,2,17,c)
for(let a=x+5;a<x+w-5;a+=10)for(let b=y+6;b<217;b+=13)if(rand(5)<2)scene+=rect(a,b,4,6,rand(6)?'#38517e':'#d89870')
x+=w+3
}
for(let x=0;x<960;x+=24)scene+=rect(x,218,23,21,'#822639')+rect(x,218,23,4,'#ff6257')+rect(x+3,226,16,3,'#b13a48')
let palette={k:'#060b20',r:'#ff3241',d:'#a91638',w:'#fff6e1',b:'#2864ed',n:'#163485'}
function sprite(rows){
let svg=''
rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(palette[p])svg+=rect(x*3,y*3,3,3,palette[p])}))
return svg}
let body=sprite(['    kkkkkk','   krrdrrrk','  krdrrdrrrk','  krrdrrdrrk','  kdrkkrrkrk','  krrkwkkwkk','  kdrkwwkwkk','   kdrkkrrk','    kddddk','  kkbrkrbkkrr',' krkbrkrbrddk',' rrknrrrnk','   knbbbnk'])
let stride=[['  knnk  bbk',' krd    krk',' rr     krrr'],['    knbbk','    krkrk','     rrrr']]
let route=[[-24,218]],last=-1
for(let [x,y] of points){
if(x-last>108)route.push([x-62,218])
route.push([x,y]);last=x
}
route.push([990,218])
let coins=[];let frames=[],duration=0
for(let i=1;i<route.length;i++){
let [x,y]=route[i-1],[u,v]=route[i],jump=v!==218||y!==218
let n=Math.max(jump?12:1,Math.ceil((u-x)/5))
for(let j=0;j<n;j++){
let t=j/n
frames.push([Math.round(x+(u-x)*t)-20,Math.round(y+(v-y)*t-(jump?112*t*(1-t):0))-48])
}
if(v!==218){
coins.push([u,v,frames.length-2]);let id='coin'+i
items+='<g transform="translate('+u+' '+v+')">'+rect(-9,0,18,5,'#437af1')+rect(-9,0,18,2,'#a5daff')+'<g class="'+id+'">'+rect(-6,-22,12,14,'#f48b24')+rect(-4,-24,8,18,'#ffce42')+rect(-2,-21,3,10,'#fff8c7')+'</g></g>'
anim+='.'+id+'{animation:collect'+i+' TIME steps(1) infinite}@keyframes collect'+i+'{0%{opacity:1}P'+i+'%{opacity:0}}'
anim=anim.replace('P'+i+'%', 'FRAME'+(frames.length-2)+'%')
}
}
require('./loop.cjs')(scene,frames,coins,body,stride.map(sprite))
duration=frames.length/25+'s'
anim=anim.replaceAll('TIME',duration).replace(/FRAME(\d+)/g,(_,n)=>(100*n/frames.length).toFixed(3))
anim+='.hero{animation:run '+duration+' linear infinite}@keyframes run{'+frames.map(([x,y],i)=>(100*i/frames.length).toFixed(3)+'%{transform:translate('+x+'px,'+y+'px)}').join('')+'100%{transform:translate(990px,170px)}}'
return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="240" viewBox="0 0 960 240" shape-rendering="crispEdges"><style>'+anim+'.feet{animation:step .28s steps(1) infinite}@keyframes step{50%{opacity:0}}@media(prefers-reduced-motion:reduce){g{animation:none!important}.hero{transform:translate(65px,170px)}}</style>'+rect(0,0,960,240,'#101936')+scene+items+'<g class="hero">'+body+'<g transform="translate(0 39)"><g class="feet">'+sprite(stride[0])+'</g><g class="feet" style="animation-delay:-.14s">'+sprite(stride[1])+'</g></g></g></svg>'
}
async function main(){
let points=[]
if(process.argv[2]==='snapshot'){
for(let m of fs.readFileSync('dist/rooftops.svg','utf8').matchAll(/translate\((\d+) (\d+)\)/g))if(+m[2]>=104)points.push([+m[1],+m[2]])
}else if(process.argv[2]){
let input=fs.readFileSync(process.argv[2],'utf8')
for(let m of input.matchAll(/class="c c\d+" x="(\d+)" y="(\d+)"/g))points.push([48+17*((m[1]-2)/16),104+16*((m[2]-2)/16)])
}else{
let res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query:'{user(login:"yumelab-studio"){contributionsCollection{contributionCalendar{weeks{contributionDays{weekday contributionCount}}}}}}'})})
let data=await res.json()
data.data.user.contributionsCollection.contributionCalendar.weeks.forEach((week,i)=>week.contributionDays.forEach(d=>{if(d.contributionCount)points.push([48+17*i,104+16*d.weekday])}))
}
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/rooftops.svg',render(points))
}
main()
