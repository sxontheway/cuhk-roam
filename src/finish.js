// Paired depth samples accentuate contact shadows at kerbs, eaves and the base of walls.
const post=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
let film=null,filmU=null;
function develop(){
 if(smallGPU||!renderer.capabilities.isWebGL2){renderer.render(scene,camera);return}
 let W=canvas.width,H=canvas.height;
 if(!film){
 let depth=new T.DepthTexture(W,H,T.UnsignedIntType);
 film=new T.WebGLRenderTarget(W,H,{depthTexture:depth,samples:4});
 filmU={inverseVP:{value:new T.Matrix4()},eyePos:{value:camera.position},rgb:{value:film.texture},depthMap:{value:depth},clip:{value:new T.Vector2()},pix:{value:new T.Vector2()},night};
 let shader=new T.ShaderMaterial({uniforms:filmU,vertexShader:`
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
 `,fragmentShader:`
 uniform sampler2D rgb,depthMap;uniform mat4 inverseVP;uniform vec3 eyePos;
 uniform vec2 clip,pix;
 uniform float night;
 varying vec2 st;
 float eye(vec2 p){float v=texture2D(depthMap,p).x;return clip.x/(1.-v*(1.-clip.x/clip.y));}
 float side(float delta,float R){return delta*inversesqrt(delta*delta+R*R)*(1.-smoothstep(R*1.8,R*9.,abs(delta)));}
 void main(){
 vec3 C=texture2D(rgb,st).rgb;
 float z=eye(st);
 if(z<2400.){
  // The occlusion kernel stays coherent under subpixel camera motion.
  float occ=0.;
  float scale=clamp(380./z,3.,21.);
  for(int i=0;i<9;i++){
   float t=(float(i)+.56)/9.;
   float a=float(i)*2.39996+.42;
   float r=1.25+scale*t*t;
   vec2 move=vec2(cos(a),sin(a))*r*pix;
   float R=max(.008,r*pix.y*z*.87);
   float pair=side(z-eye(st+move),R)+side(z-eye(st-move),R);
   occ+=clamp(pair-.075,0.,1.);
  }
  C*=1.-clamp(occ*.099,0.,.5)*(1.-smoothstep(1150.,2400.,z));
  C*=1.+.066*smoothstep(0.,.46,C.g);
 }
 if(eyePos.y>175.&&z<5300.){
    vec4 pt=inverseVP*vec4(st*2.-1.,texture2D(depthMap,st).x*2.-1.,1.);
    vec3 P=pt.xyz/pt.w;
    vec2 uv=P.xz+vec2(-.45,-.62)*P.y;
    float cloud=sin(uv.x*.011+2.47+sin(.0091*uv.y))*cos(.016*uv.y+sin(uv.x*.014))+.45*sin(.031*uv.y+.008*uv.x)+.23*sin(uv.x*.042-uv.y*.017);
    float sun=smoothstep(-.59,.5,cloud);
    float ray=smoothstep(175.,400.,eyePos.y)*(1.-smoothstep(.2,.74,night))*(1.-smoothstep(2020.,4030.,z));
    vec3 direct=mix(vec3(.52,.62,.81),vec3(1.39,1.27,1.),sun);
    C*=mix(vec3(1.),direct,ray*.79*smoothstep(1.6,9.,P.y));
    C=mix(C,max(vec3(0.),C*1.115-vec3(.02,.018,.014)),ray*.93);
 }
 C=mix(C,vec3(dot(C,vec3(.24,.68,.08))),-.048);

 vec2 vignette=st-.5;C*=1.04-.41*dot(vignette,vignette);
 C=max(vec3(0.),C);
 gl_FragColor=vec4(C,1.);
 #include <colorspace_fragment>
 }`});
 mesh(new T.PlaneGeometry(2,2),shader,post,false)
 }
 if(film.width!==W||film.height!==H)film.setSize(W,H);
 filmU.inverseVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);filmU.clip.value.set(camera.near,camera.far);filmU.pix.value.set(1/W,1/H);
 renderer.setRenderTarget(film);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,postCam);
}
