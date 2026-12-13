// A low, irregular sheen on the polished paving. The reflection uses the
// actual scene from a second camera mirrored across each tiled surface.
const courtsIII=new Map();
function buildCourts(){
 function wet(index,x,y,z,angle,w,h,k){
  let mat=new T.ShaderMaterial({
   uniforms:{...skyU,projectMat:{value:reflectM},mirror:{value:mirrorTarget.texture},gain:{value:k},useReflection:{value:0}},
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,vertexShader:worldV,
   fragmentShader:common+`
   uniform float gain;
   uniform mat4 projectMat;
   uniform sampler2D mirror;
   void main(){
    vec4 clip=projectMat*vec4(P,1.);
    vec2 uv=clip.xy/clip.w*.5+.5;
    vec3 view=normalize(P-cameraPosition);
    float k=noise(P.xz*1.67);
    float dust=noise(P.xz*264.);
    float damp=.54*noise(P.xz*.281)+.23*noise(P.xz*.811)+.125*k+.07*dust+.041*noise(P.xz*12.);
    float wet=smoothstep(.32,.638,damp);
    vec2 offset=vec2(dust-.5,k-.5)*.0034;
    uv+=offset*(2.2-wet);
    vec2 dx=vec2(1.,0.)*.0029*(1.22-wet*.69),dy=dx.yx*2.63;
    vec3 reflection=texture2D(mirror,uv).rgb*.24;
    reflection+=.112*(texture2D(mirror,uv-dx).rgb+texture2D(mirror,uv+dx).rgb);
    reflection+=.136*(texture2D(mirror,uv-dy).rgb+texture2D(mirror,uv+dy).rgb);
    reflection+=.066*(texture2D(mirror,uv+dx+dy*1.72).rgb+texture2D(mirror,uv-dx+dy*1.72).rgb+texture2D(mirror,uv+dx-dy*1.72).rgb+texture2D(mirror,uv-dx-dy*1.72).rgb);
    float fres=pow(1.-abs(view.y),2.);
    float a=gain*(.055+.21*wet+.36*fres*wet)*(1.-smoothstep(32.,86.,length(P-cameraPosition)));
    a*=.78+.43*smoothstep(.0,.3,night);
    gl_FragColor=vec4(reflection*vec3(.85,.91,1.03)*(.88+.158*dust),a);
    #include <colorspace_fragment>
   }`});
  let m=mesh(new T.PlaneGeometry(w,h),mat,scene,false);m.rotation.order='YXZ';m.rotation.set(-PI/2,angle,0);m.position.set(x,y+.008,z);
  m.name='Polished stone';m.visible=false;m.renderOrder=3;m.userData.height=y;waterMeshes.push(m);courtsIII.set(index,m)
 }
 // The University Mall and Gate of Wisdom plaza have a dry, diffuse finish.
 const depth=chapelEntry.end-17.15,mid=17.15+depth/2;
 wet(3,1+cos(.133)*mid,30.16,503+sin(.133)*mid,PI/2-.133,chapelEntry.width-.23,depth,.72);
 wet(1,287.52,9.685,783.05,-PI/2-.214,31.2,20.3,.85)
}
function reflectingSurface(){
 let garden=viewMode==='garden';
 let selectedCourt=!garden&&cam.r<95&&viewMode!=='platform'&&!flight?courtsIII.get(selected):null;
 for(let m of courtsIII.values())m.visible=m===selectedCourt;
 if(garden)return forumPond;
 return selectedCourt||((cam.r<116&&hypot(cam.x-299,cam.z+120)<42)?pool:cam.r<165&&hypot(cam.x-235,cam.z-499)<69?lake:null)
}
