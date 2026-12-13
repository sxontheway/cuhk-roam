// Mesh positions in millimetres, corner colour attributes baked by Cycles.
const bakes=JSON.parse(fflate.strFromU8(unpack('__MODELS__'))),heroObjects=[];
function bakedModel(g,index){
 let [name,xyz,data]=bakes[index],count=data.length/7;
 let pos=new Float32Array(count*9),colors=new Float32Array(count*9),uv=new Float32Array(count*6),p=0;
 let c=new T.Color();
 for(let i=0;i<data.length;i+=7){
 c.setHex(data[i+3]);
 for(let j=0;j<3;j++){
 let k=data[i+j]*3,ao=data[i+4+j]/255,bright=(index===2?.76:.66)+.52*sqrt(ao);
 for(let a=0;a<3;a++)pos[p+a]=xyz[k+a]*.001;
 colors[p]=c.r*bright;colors[p+1]=c.g*bright;colors[p+2]=c.b*bright;
 p+=3;
 }}
 let mat=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 let step=index===2?1:index>3?2:0;
 mat.customProgramCacheKey=()=>"baked-"+step;mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 stoneP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstoneP=position;');
 s.fragmentShader=`varying vec3 stoneP;
 float rand3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+31.32);return fract((p.x+p.y)*p.z);}
 float grain(vec3 p){
 vec3 u=fract(p);u=u*u*(3.-2.*u);p=floor(p);
 vec3 a=vec3(0,0,1),b=vec3(0,1,0),c=vec3(1,0,0);
 return mix(mix(mix(rand3(p),rand3(p+c),u.x),mix(rand3(p+b),rand3(p+b+c),u.x),u.y),mix(mix(rand3(p+a),rand3(p+a+c),u.x),mix(rand3(p+a+b),rand3(p+1.),u.x),u.y),u.z);
 }\n`+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 q=stoneP;float rough=grain(q*3.8)*.32+grain(q*21.)*.31+grain(q*94.)*.37;
 diffuseColor.rgb*=.83+.35*rough;
 `+(step===1?`
 diffuseColor.rgb*=.76+.44*grain(q*vec3(55.,3.,42.))+.17*grain(q*vec3(131.,5.,110.));
 `:step===2?`
 vec2 slab=vec2((q.x+q.z)/1.16,q.y/1.88);
 vec2 f=fract(slab);vec2 e=min(f,1.-f);
 vec2 aa=max(.004*vec2(1.),fwidth(slab));
 float gap=min(smoothstep(.001,.006+aa.x*.46,e.x),smoothstep(.001,.006+aa.y*.46,e.y));
 float tie=smoothstep(.013,.031,length((e-.122)*vec2(.78,1.3)));
 float variation=rand3(vec3(floor(slab),1.));
 diffuseColor.rgb*=(.78+.22*gap)*(.69+.31*tie)*(.86+.1*variation+.07*grain(q*vec3(.85,.16,.85)));
 `:''));
 };
 let m=mesh(geometry(pos,null,colors),mat,g);m.name=name;heroObjects.push(m);return m
}
