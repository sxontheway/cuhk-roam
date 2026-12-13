import {readFileSync as read,writeFileSync as save} from 'node:fs'
const f=p=>read(p,'utf8');
let lib=['three/build/three.min.js','fflate/umd/index.js'].map(x=>f('node_modules/'+x)).join(';\n')
let body=['dataset','hills','base','sky','reflection','grove','stone','details','terrain','buildings','sites','athletics','boulevard','garden','chapel','walker','shaw','lake','harmony','gate','rail','station','overview','finish','camera','thumbs','app','paths','album'].map(x=>f('src/'+x+'.js')).join('\n')
body=body.replace('__SKY__',read('art/sky.jpg').toString('base64')).replace('__MODELS__',read('bake/cuhk-blender.dat').toString('base64')).replace('__GROVE__',read('bake/grove.webp').toString('base64')).replace('__AO__',read('bake/horizon.png').toString('base64'))
const plates=[[0,"overview"],[1,"station"],[2,"lake"],[5,"entrance"],[10,"harmony"]].map(([i,name])=>[i,"data:image/jpeg;base64,"+read("art/"+name+".jpg").toString("base64")])
body=body.replace('__PAGES__',()=>JSON.stringify(plates))
save('index.html',f('src/layout.html').replace('/*style*/',()=>f('src/style.css')).replace('<!--source-->',()=>'<script>\n/*'+['node_modules/three/LICENSE','node_modules/fflate/LICENSE','research/LICENSE'].map(f).join('\n')+'*/\n'+lib+'\n<\/script>\n<script>\n'+body+'\n<\/script>'))
