const fs=require('node:fs')
const blue='#438aff',red='#ff394f',white='#edf4ff',grey='#96b0d2'
function render(languages){
const days=Array(7).fill(0),weeks=new Set()
for(const [,x,y] of fs.readFileSync('dist/rooftops.svg','utf8').matchAll(/translate\((\d+) (\d+)\)/g)){
 if(y>=104&&y<=200){days[(y-104)/16]++;weeks.add(x)}
}
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="458" viewBox="0 0 960 458"><rect width="960" height="458" fill="#070b13"/>'
function label(x,y,t,size=17,color=white,align='start'){
svg+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="monospace" font-size="'+size+'" font-weight="bold" text-anchor="'+align+'">'+String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
}
function rect(x,y,w,h,c,b='none'){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+c+'" stroke="'+b+'"/>'}
rect(12,12,444,338,'#090f1c','#23385d');rect(468,12,480,338,'#090f1c','#23385d')
label(36,48,'01  /  ACTIVE DAYS',20);label(494,48,'02  /  PRIMARY LANGUAGES',20)
label(36,73,'Contribution days by weekday',15,grey);label(494,73,'Public repositories per language',15,grey)
const pt=(i,r)=>[232+Math.sin(i*2*Math.PI/7)*r,207-Math.cos(i*2*Math.PI/7)*r]
const poly=(rs,c,fill)=>svg+='<polygon points="'+rs.map((v,i)=>pt(i,v).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="2" fill="'+fill+'"/>'
for(let r of [24,48,72,96])poly(days.map(()=>r),'#203456','none')
let radii=days.map(n=>96*n/Math.max(1,...days))
poly(radii,blue,'#103777')
days.forEach((n,i)=>{
let [x,y]=pt(i,119),[u,v]=pt(i,radii[i])
label(x,y+6,['SUN','MON','TUE','WED','THU','FRI','SAT'][i]+' '+n,15,white,'middle')
svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="'+red+'"/>'
})
const counts={}
for(let l of languages)counts[l]=(counts[l]||0)+1
let rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5)
rows.forEach(([l,n],i)=>{
let y=111+i*216/rows.length
label(495,y,l,18);label(913,y,n+' / '+languages.length,17,grey,'end')
rect(495,y+12,418,9,'#192945');rect(495,y+12,418*n/languages.length,9,[red,blue,'#adcfff',red,blue][i])
})
rect(12,362,936,84,'#090f1c','#23385d')
;[[languages.length,'PUBLIC REPOS'],[days.reduce((a,b)=>a+b,0),'ACTIVE DAYS'],[weeks.size,'ACTIVE WEEKS']].forEach(([n,t],i)=>{
label(166+i*312,398,n,28,i===1?red:blue,'middle');label(166+i*312,426,t,15,grey,'middle')
})
fs.writeFileSync('dist/pulse.svg',svg+'</svg>')
}
async function main(){
if(process.argv[2])return render(process.argv.slice(2))
let languages=[]
for(let page=1;;page++){
let res=await fetch('https://api.github.com/users/yumelab-studio/repos?type=owner&per_page=100&page='+page,{headers:{Authorization:'Bearer '+process.env.GH_TOKEN}})
if(!res.ok)throw Error('Repository list unavailable')
let repos=await res.json()
languages.push(...repos.filter(x=>!x.private).map(x=>x.language||'Other'))
if(repos.length<100)break
}
render(languages.sort())
}
main()
