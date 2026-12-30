function skin(svg){
 const half=['    WWWWWW','   WKKKKKK','  WKBBBBKK',' WKBBKKKKK',' WKBKRRRDR',' WKKRRDRRR','WKKKRKRRRD','WKBKKKKRRR','WKBBKWWKRR','WKBBKWWWKR','WKBKKWWWKK','WKKKRKKKKR',' WWKRRRDRR','   WKDRRRD','    WKKRRR','      WKKK','       WWW']
 const colors={W:'#fff3db',K:'#080d22',B:'#3176ee',R:'#ff3845',D:'#9c1431'}
 let pixels=''
 for(let [i,c] of Object.entries(colors)){
 let d=''
 half.forEach((row,y)=>[...row+[...row].reverse().join('')].forEach((v,x)=>{if(v===i)d+=`M${x} ${y}h1v1h-1z`}))
 pixels+=`<path fill="${c}" d="${d}"/>`
 }
 if(!svg.includes('.s.s0')||!svg.includes('<rect class="s s0"'))throw Error('Unexpected grid')
 return svg.split('<rect class="s s0"')[0].replace(/:root\{[^}]*\}/g,':root{--cb:#263455;--cs:#fff5d9;--ce:#1c2a47;--c0:#1c2a47;--c1:#498cff;--c2:#ffe4bd;--c3:#ff7370;--c4:#ff3047}').replace('</style>',`@media(prefers-reduced-motion:reduce){.s,.c,.u{animation:none!important}}</style><rect x="-16" y="-32" width="880" height="192" rx="12" fill="#0b1227"/>`)+`<g class="s s0"><g transform="translate(-10 -8) scale(1.8)" shape-rendering="crispEdges">${pixels}</g></g></svg>`
}
const fs = require('node:fs')
const file = 'dist/github-contribution-grid-snake.svg'
fs.writeFileSync(file, skin(fs.readFileSync(file, 'utf8')))
