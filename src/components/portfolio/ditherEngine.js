/* Dither engine for the portfolio builder.
   A compact dither pass: a tone source (an element
   image, a canvas of type, or a procedural field) is turned into dots, lines or
   glyphs in screen space. One shared WebGL2 context draws every view on the page
   and blits it into that view's 2D canvas, so any number of views can coexist.

   The fragment shader is compiled once per (mode, source) pair that is actually drawn,
   and never waited on: see request() and poll().

   Pointer mode 'grains' is drawn in a second pass. Dots the pointer loosens are simulated as
   grains (grains.js); after the picture is drawn, a small program blanks the dot each grain
   left and draws the grain where it is now. See loose() and drawGrains(). */
import BLUE64 from './blueNoise64.js'
import { Grains, PARAMS } from './grains.js'

const Dither = (() => {
'use strict';
const GLYPHS=' .:-=+*#%@';
const MODES={dither:0,pixel:1,stipple:2,halftone:3,engrave:4,hatch:5,contour:6,glyph:7};
const PTR={still:0,lens:1,lamp:2,pull:3,disperse:4};
const SRC={image:0,field:1,horizon:2};

const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

// The fragment shader. MODE and SRC are #defined per variant (see source()), so each program
// holds one render mode and one tone source instead of all of them.
const FS_HEAD='#version 300 es\n';
// The grains: squares one dot wide. `a` is the top left corner in device pixels, `c` the colour.
const PVS=`#version 300 es
in vec2 a;in vec4 c;uniform vec2 u_res;uniform float u_size;out vec4 v;
void main(){vec2 p=a+u_size*.5;gl_Position=vec4(p.x/u_res.x*2.-1.,1.-p.y/u_res.y*2.,0.,1.);gl_PointSize=u_size;v=c;}`;
const PFS=`#version 300 es
precision mediump float;in vec4 v;out vec4 o;void main(){o=v;}`;
const POINTS=-1; // the key of that program among the variants
const FS_BODY=`precision highp float;precision highp int;
uniform sampler2D u_tex,u_blue,u_glyph;
uniform vec2 u_res;uniform vec4 u_rect;uniform vec4 u_mouse;uniform vec3 u_inkA,u_inkB,u_bg;
uniform float u_lodBase,u_cell,u_time,u_dpr,u_glyphs,u_reveal,u_exposure,u_under,u_bloom,u_duo,u_split,u_positive,u_wind,u_drift,u_lamp,u_gain,u_clear,u_cut;
uniform int u_ptr;
// Lights a behaviour of the grains has put on the picture for this frame (grains.js): where,
// how wide and how strong, in device pixels, and the colour of each. A strength below zero is
// a shadow. A light raises the tone, so more of the picture's dots come on under it, and tints them.
// With u_ring above zero the light is a ring of that radius, as wide as the light's own.
uniform vec4 u_light[8];uniform vec3 u_tint[8];uniform float u_ring[8];uniform int u_lights;
out vec4 o;
const float B4[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
float bayer4(vec2 c){ivec2 i=ivec2(mod(c,4.));return (B4[i.y*4+i.x]+.5)/16.;}
float bayer8(vec2 c){ivec2 i=ivec2(mod(c,8.));int n=0;for(int b=0;b<3;b++){int x=(i.x>>b)&1,y=(i.y>>b)&1;n|=((x^y)*2+y)<<(4-b*2);}return (float(n)+.5)/64.;}
float blue(vec2 c){return texelFetch(u_blue,ivec2(mod(c,64.)),0).r;}
float cellLod(float c){return max(0.,log2(c)-1.);}
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
float stripes(vec2 px,float ang,float period,float width,float offset){
 float f=dot(px,vec2(cos(ang),sin(ang)))/period+offset;float d=abs(fract(f)-.5)*period;
 return clamp(min(width,width*.5-d+.5),0.,1.);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
vec2 warp(vec2 p){
 vec2 r=(p-u_rect.xy)/u_rect.zw;
 if(u_wind>0.){float w=pow(clamp(.62-r.y*.5,0.,1.),1.5);
  p.x+=(sin(p.y*.011/u_dpr+u_time*1.6)+.5*sin(p.y*.027/u_dpr-u_time*2.3+r.x*2.))*u_rect.z*.04*w*u_wind;
  p.y+=sin(p.x*.013/u_dpr+u_time*1.1)*u_rect.w*.012*w*u_wind;}
 if(u_drift>0.){p-=vec2(sin(u_time*.31),cos(u_time*.23))*u_rect.z*.04*u_drift;
  float a=sin(u_time*.17)*.06*u_drift;p=u_rect.xy+rot(p-u_rect.xy,a);}
 if(u_ptr==3&&u_mouse.w>0.){vec2 d=p-u_mouse.xy;float R=u_mouse.z*1.7,f=clamp(1.-length(d)/R,0.,1.);p-=d*f*f*.6*u_mouse.w;}
 return p;}
float raw(vec2 p,float slod){
#if SRC==1
 {vec2 q=p/u_res.y;float n=fbm(q*1.6+vec2(u_time*.025,-u_time*.018)+fbm(q*1.1-u_time*.012)*1.5);
  return smoothstep(.3,.9,n);}
#elif SRC==2
 {vec2 q=p/u_res;float n=fbm(vec2(q.x*3.,u_time*.03))*.22;
  return smoothstep(.25,1.,q.y+n-.1)*.9;}
#else
 vec2 uv=(p-u_rect.xy)/(2.*u_rect.zw)+.5;
 if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return 0.;
 vec3 c=textureLod(u_tex,uv,max(0.,slod+u_lodBase)).rgb;return dot(c,vec3(.299,.587,.114));
#endif
}
vec2 at(vec2 px,float slod){
 if(u_ptr==4&&u_mouse.w>0.){float R=u_mouse.z*1.5,f=clamp(1.-length(px-u_mouse.xy)/R,0.,1.);
  vec2 c=floor(px/max(2.,u_cell));px+=(vec2(blue(c),blue(c+vec2(31.,17.)))-.5)*R*1.3*f*f*u_mouse.w;}
 vec2 p=warp(px);float t=raw(p,slod);
#if SRC==0
 if(u_lamp>0.){float e=max(2.,u_cell)*1.4,l=slod+1.5;
  float gx=raw(p+vec2(e,0.),l)-raw(p-vec2(e,0.),l),gy=raw(p+vec2(0.,e),l)-raw(p-vec2(0.,e),l);
  vec3 n=normalize(vec3(-gx*7.,-gy*7.,1.));
  vec3 L=normalize(vec3(u_mouse.xy-px,u_rect.z*.55));
  float fall=clamp(1.2-length(u_mouse.xy-px)/(u_rect.z*2.4),.15,1.2);
  t*=mix(1.,(.25+1.25*max(dot(n,L),0.))*fall,u_lamp);}
#endif
 if(u_cut>0.)t=t<u_cut?0.:t;
 float cov=step(.02,t);
 if(u_lights>0){float lit=1.;for(int k=0;k<8;k++){if(k>=u_lights)break;float f=clamp(1.-abs(length(px-u_light[k].xy)-u_ring[k])/u_light[k].z,0.,1.);lit+=u_light[k].w*f*f;}t*=max(lit,0.);}
 t=clamp(t*u_exposure*u_gain,0.,1.);
 if(u_positive>.5)t=max(0.,cov-t)*.92;
 return vec2(t,cov);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y);
 float cell=max(1.,u_cell),ink=0.,tone=0.,cov=0.,order=bayer8(floor(px/max(2.,cell)));
#if MODE==0
 {
  vec2 c=floor(px/cell);vec2 s=at((c+.5)*cell,cellLod(cell));tone=s.x;cov=s.y;order=bayer8(c);
  ink=(cov>.02&&tone>.018&&tone>order)?1.:0.;
 }
#elif MODE==1
 {
  vec2 c=floor(px/cell),k=floor(px-c*cell);vec2 s=at((c+.5)*cell,cellLod(cell));tone=s.x;cov=s.y;order=bayer4(c);
  float dot=max(1.,floor(cell*.75+.25));
  ink=(cov>.02&&tone>order*.88+.035&&max(k.x,k.y)<dot)?.45+tone*.55:0.;
 }
#elif MODE==2
 {
  vec2 c=floor(px/cell);order=blue(c);
  vec2 jit=(vec2(blue(c+vec2(17.,5.)),blue(c+vec2(3.,29.)))-.5)*.4;
  vec2 s=at((c+.5)*cell,cellLod(cell));tone=s.x;cov=s.y;
  float r=(.55+tone*.55)*.45*cell,d=length(px-(c+.5+jit)*cell);
  ink=(cov>.02&&tone>order*.88+.035)?clamp(min(r*2.,r-d+.5),0.,1.)*(.5+tone*.5):0.;
 }
#elif MODE==3
 {
  float hc=cell*1.5;vec2 q=rot(px,.7853982),c=floor(q/hc),cq=(c+.5)*hc;
  vec2 s=at(rot(cq,-.7853982),cellLod(hc)+.5);tone=s.x;cov=s.y;order=bayer8(c);
  float r=sqrt(clamp(tone,0.,1.))*hc*.72;
  ink=tone>.03?clamp(min(r*2.,r-length(q-cq)+.5),0.,1.)*(.6+tone*.4):0.;
 }
#elif MODE==4
 {
  float ec=cell*1.6;vec2 s=at(px,0.);tone=s.x;cov=s.y;float broad=at(px,4.).x;
  float w=clamp(tone*1.2,0.,1.)*ec*.9;
  ink=cov>.02?stripes(px,.52,ec,w,broad*1.4):0.;
 }
#elif MODE==5
 {
  vec2 s=at(px,.5);tone=s.x;cov=s.y;
  float t=tone+(blue(px)-.5)*.1,p=cell*2.;
  if(t>.1)ink=max(ink,stripes(px,.785,p,p*.2,0.));
  if(t>.3)ink=max(ink,stripes(px,-.785,p,p*.2,0.));
  if(t>.52)ink=max(ink,stripes(px,0.,p,p*.18,.5));
  if(t>.76)ink=max(ink,stripes(px,1.5708,p*.5,p*.12,.25));
  ink*=cov>.02?.55+tone*.45:0.;
 }
#elif MODE==6
 {
  vec2 s=at(px,1.5);tone=s.x;cov=at(px,1.).y;order=bayer8(floor(px/2.));
  float f=tone*(4.+cell*1.5),fw=max(fwidth(f),1e-4),d=abs(fract(f-.5)-.5)/fw;
  ink=cov>.5?clamp(1.15-d,0.,1.)*(.5+tone*.5):0.;
 }
#else
 {
  float gc=cell*2.2;vec2 g=vec2(gc,floor(gc*1.6)),c=floor(px/g),f=fract(px/g);
  vec2 s=at((c+.5)*g,cellLod(gc)+.5);tone=s.x;cov=s.y;order=bayer4(c);
  float idx=clamp(floor(pow(clamp(tone*1.15,0.,.999),.75)*u_glyphs+(order-.5)*.9),0.,u_glyphs-1.);
  float lod=max(0.,log2(48./g.y)-.5);
  ink=(cov>.02&&idx>0.)?min(1.,textureLod(u_glyph,vec2((idx+f.x)/u_glyphs,f.y),lod).r*1.35)*(.7+tone*.3):0.;
 }
#endif
 ink*=step(order,u_reveal*1.0001);
 // The two glow taps are only sampled when their weight is not zero. Bloom is always zero
 // for the procedural sources (see draw()), so those variants leave its tap out altogether.
 float gU=0.,gB=0.;
 if(u_under!=0.)gU=at(px,1.).x;
#if SRC==0
 if(u_bloom!=0.)gB=at(px,5.).x;
#endif
 float glow=(gU*u_under+gB*u_bloom)*u_reveal;
 float split=step(u_split+(order-.5)*.3,tone);
 vec3 inkc=u_duo>.5?mix(u_inkA,u_inkB,split):u_inkA;
 if(u_lights>0){for(int k=0;k<8;k++){if(k>=u_lights)break;float f=clamp(1.-abs(length(px-u_light[k].xy)-u_ring[k])/u_light[k].z,0.,1.);f*=f;
  if(u_light[k].w>0.)inkc=mix(inkc,u_tint[k],clamp(f*u_light[k].w*.75,0.,.9));else inkc*=1.+max(u_light[k].w,-1.)*f*.75;}}
 float v=clamp(ink+glow*(1.-ink),0.,1.);
 vec3 col=mix(u_bg,inkc,v);float alpha=u_clear>.5?v:1.;
 if(u_ptr==1&&u_mouse.w>0.){
  vec2 d=px-u_mouse.xy;float lr=length(d),feather=max(3.*u_dpr,u_mouse.z*.14);
  float lm=u_mouse.w*clamp((u_mouse.z-lr)/feather,0.,1.);
  float inl=step(bayer8(floor(px/max(1.,floor(u_dpr+.5)))),lm);col=mix(col,mix(inkc,u_bg,v),inl);alpha=max(alpha,inl);
  float rim=1.-clamp(abs(lr-u_mouse.z-4.*u_dpr)/(.8*u_dpr),0.,1.);
  float dash=step(.5,fract(atan(d.y,d.x)*(u_mouse.z+4.*u_dpr)/(6.*u_dpr)));
  float rm=rim*dash*u_mouse.w*.85;col=mix(col,u_inkA,rm);alpha=max(alpha,rm);
 }
 o=u_clear>.5?vec4((alpha>v?col:inkc)*alpha,alpha):vec4(col,1.);
}`;

const hex=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};

let gl=null,glc=null,blueTex=null,glyphTex=null,blank=null,ok=false;
// One compiled program per (mode, source): {p, f, U, state, waiters}. state: 0 linking, 1 ready, -1 failed.
const variants=new Map();
let vsh=null,parallel=null,current=null,glyphsBuilt=false,pending=false,pollTimer=0,ready=null,warmList=[];
let solo=null,soloUntil=0,firstFrame=false;
// For the grains: the two vertex arrays, the buffer the grains are sent in, and the largest square a point can be.
let triangle=null,squares=null,squareBuf=null,squareData=null,squareF=null,squareU=null,maxPoint=1;
let latchBytes=null,latchWords=null,latchOut=null;
const cache=new Map(),views=new Set();
const look={mode:'dither',cell:3,inkA:'#ede9df',inkB:'#ede9df',bg:'#090909',duo:false,split:.52,positive:false,bloom:.045,under:.05,pointer:'lens',air:'calm',exposure:1,lens:120,grains:PARAMS};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let t0=performance.now(),raf=0,frozenTime=null;

function tex(filter,wrap){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter===gl.NEAREST?gl.NEAREST:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);return t}

const source=(mode,src)=>FS_HEAD+`#define MODE ${mode}\n#define SRC ${src}\n`+FS_BODY;
const measure=(name,start)=>{try{performance.measure(name,{start,end:performance.now()})}catch{/* timing is optional */}};

// Starts compiling the variants in `list` that do not exist yet, and resolves once all of them
// have settled: true when every one linked. Shaders are compiled first and programs linked
// after, with no status query in between, so the browser can do the work off its main threads.
function request(list){
 const all=[],fresh=[];
 list.forEach(([mode,src])=>{const key=mode*4+src;let v=variants.get(key);
  if(!v){v={p:null,f:null,U:{},state:0,waiters:[]};variants.set(key,v);fresh.push([v,mode,src])}all.push(v)});
 fresh.forEach(([v,mode,src])=>{v.f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(v.f,source(mode,src));gl.compileShader(v.f)});
 fresh.forEach(([v])=>{v.p=gl.createProgram();gl.attachShader(v.p,vsh);gl.attachShader(v.p,v.f);gl.bindAttribLocation(v.p,0,'a');gl.linkProgram(v.p)});
 if(fresh.some(f=>f[1]===MODES.glyph)&&!glyphsBuilt){glyphsBuilt=true;buildGlyphs()}
 if(fresh.length){
  // With the extension the link is polled; without it, asking for the result is the only way to wait.
  if(parallel){gl.flush();if(!pollTimer)pollTimer=setTimeout(poll,0)}
  else fresh.forEach(f=>settle(f[0]));
 }
 return Promise.all(all.map(v=>v.state?v.state===1:new Promise(done=>v.waiters.push(()=>done(v.state===1))))).then(r=>r.every(Boolean));
}
// Reads the result of a finished link. Until a link has finished, nothing here may be called:
// every one of these queries would block on it.
function settle(v){
 if(gl.getProgramParameter(v.p,gl.LINK_STATUS)){
  const n=gl.getProgramParameter(v.p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const info=gl.getActiveUniform(v.p,i);v.U[info.name]=gl.getUniformLocation(v.p,info.name)}
  v.state=1;
 }else{
  if(!gl.isContextLost())console.error(gl.getProgramInfoLog(v.p),gl.getShaderInfoLog(vsh),gl.getShaderInfoLog(v.f));
  v.state=-1;
 }
 v.waiters.splice(0).forEach(f=>f());
}
// A timer rather than an animation frame, so a tab opened in the background still finishes.
function poll(){
 pollTimer=0;if(!gl)return;
 let waiting=false,changed=false;
 variants.forEach(v=>{if(v.state)return;
  if(gl.isContextLost()||gl.getProgramParameter(v.p,parallel.COMPLETION_STATUS_KHR)){settle(v);changed=true}else waiting=true});
 if(changed)invalidate();
 if(waiting)pollTimer=setTimeout(poll,16);
}
const variantOf=o=>[MODES[o.mode||look.mode]??0,SRC[o.kind||'image']??0];
// The program that draws grains, asked for the first time a picture has any. It is not one of
// the programs the renderer waits for: a picture is drawn without grains until it is ready,
// and with the plain scatter if it never is.
function points(){
 let v=variants.get(POINTS);if(v)return v;
 v={p:null,f:null,U:{},state:0,waiters:[]};variants.set(POINTS,v);
 const vs=gl.createShader(gl.VERTEX_SHADER);gl.shaderSource(vs,PVS);gl.compileShader(vs);
 v.f=gl.createShader(gl.FRAGMENT_SHADER);gl.shaderSource(v.f,PFS);gl.compileShader(v.f);
 v.p=gl.createProgram();gl.attachShader(v.p,vs);gl.attachShader(v.p,v.f);gl.bindAttribLocation(v.p,0,'a');gl.bindAttribLocation(v.p,1,'c');gl.linkProgram(v.p);
 if(parallel){gl.flush();if(!pollTimer)pollTimer=setTimeout(poll,0)}else settle(v);
 return v;
}

// Everything that lives in the context, built again after a context loss.
function setup(){
 const began=performance.now();
 variants.clear();current=null;glyphsBuilt=false;pending=true;
 parallel=gl.getExtension('KHR_parallel_shader_compile');
 glyphTex=tex(gl.LINEAR_MIPMAP_LINEAR,gl.CLAMP_TO_EDGE);
 vsh=gl.createShader(gl.VERTEX_SHADER);gl.shaderSource(vsh,VS);gl.compileShader(vsh);
 // The link is started first, so the rest of the setup overlaps with it.
 const linked=request(warmList.map(variantOf));
 // Grains: twelve bytes each, two floats for the place and four bytes for the colour.
 squares=gl.createVertexArray();gl.bindVertexArray(squares);squareBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,squareBuf);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,12,8);
 maxPoint=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
 // The picture: one triangle that covers the view. It stays bound except while grains are drawn.
 triangle=gl.createVertexArray();gl.bindVertexArray(triangle);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 blueTex=tex(gl.NEAREST,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,64,64,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(atob(BLUE64),c=>c.charCodeAt(0)));
 blank=tex(gl.NEAREST,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
 gl.enable(gl.SCISSOR_TEST);
 return linked.then(good=>{pending=false;ok=good&&!gl.isContextLost();measure('dither:shaders',began);return ok});
}

// The renderer looks after itself. A browser can take the WebGL context away (the graphics
// driver restarts, the laptop sleeps, too many pages are drawing at once) and can refuse to give
// one at all for a while afterwards. Whenever that happens the renderer keeps asking: after a
// pause that grows each time, and again whenever the page is shown or focused. Until it is back,
// views are drawn on the CPU.
const watchers=new Set();
let retries=0,retryTimer=0,lostTimer=0;
const announce=()=>watchers.forEach(f=>{try{f(ok)}catch{/* a listener's own error is not the renderer's */}});
// A new canvas and context. False when the browser will not give one.
function connect(){
 const began=performance.now();
 if(gl&&!gl.isContextLost()){try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{/* already gone */}}
 clearTimeout(pollTimer);pollTimer=0;clearTimeout(lostTimer);ok=false;
 const canvas=glc=document.createElement('canvas');canvas.width=canvas.height=64;
 try{gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})}catch{gl=null}
 measure('dither:context',began);
 if(!gl)return false;
 // Events from a canvas that has since been replaced are ignored.
 canvas.addEventListener('webglcontextlost',e=>{if(canvas!==glc)return;e.preventDefault();ok=false;clearTimeout(pollTimer);pollTimer=0;variants.forEach(v=>{if(!v.state)settle(v)});
  announce();invalidate();
  // The browser normally hands the context back. If it has not after a moment, a new one is asked for.
  clearTimeout(lostTimer);lostTimer=setTimeout(()=>{if(canvas===glc&&!ok&&!pending)revive()},2500)});
 canvas.addEventListener('webglcontextrestored',()=>{if(canvas!==glc)return;clearTimeout(lostTimer);rebuild()});
 return true;
}
// Builds the programs, then puts back everything that lived in the old context: a texture for
// every picture, and every view's source.
function rebuild(){
 // Nothing from the old context can be used in the new one.
 cache.forEach(e=>{e.tex=null});
 // Textures are made only once the programs are back: an image that loads while the renderer
 // is down is marked ready with no texture, and gets one here.
 return setup().then(good=>{
  if(good){retries=0;
   cache.forEach(e=>{
    if(e.videoReady){e.tex=tex(gl.LINEAR_MIPMAP_LINEAR,gl.CLAMP_TO_EDGE);e.stamp=-1}
    else if(e.ready&&e.img)e.tex=upload(e.img)});
   views.forEach(v=>{if(v.srcCanvas){v._own=null;v.refresh()}})}
  else again();
  announce();invalidate();return good});
}
function again(){
 if(retryTimer||retries>=12)return;
 retryTimer=setTimeout(()=>{retryTimer=0;revive()},Math.min(30000,1500*2**Math.min(retries++,5)));
}
// Tries to get the renderer going again. Does nothing while it works, or while the page is hidden.
function revive(){
 if(ok||pending||!ready||document.hidden)return;
 clearTimeout(retryTimer);retryTimer=0;
 if(connect())rebuild();else again();
}

// Resolves true once the renderer can draw. `warm` lists the variants the page is about to use,
// as {mode, kind}; any other variant is compiled the first time a view asks for it.
function init(o){
 if(ready)return ready;
 warmList=(o&&o.warm)||[{}];
 window.addEventListener('focus',revive);window.addEventListener('pageshow',revive);
 document.addEventListener('visibilitychange',revive);
 if(!connect()){ready=Promise.resolve(false);again();return ready}
 return ready=setup().then(good=>{if(!good)again();return good});
}
function buildGlyphs(){
 const gw=32,gh=48,c=document.createElement('canvas');c.width=gw*GLYPHS.length;c.height=gh;
 const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';
 x.font='700 40px "Space Mono", ui-monospace, monospace';x.textAlign='center';x.textBaseline='middle';
 [...GLYPHS].forEach((g,i)=>x.fillText(g,i*gw+gw/2,gh/2+2));
 gl.bindTexture(gl.TEXTURE_2D,glyphTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
}
function upload(source){const t=tex(gl.LINEAR_MIPMAP_LINEAR,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.generateMipmap(gl.TEXTURE_2D);return t}
function load(url){
 let e=cache.get(url);if(e)return e;
 e={url,ready:false,failed:false,img:new Image(),tex:null,w:1,h:1,waiters:[]};cache.set(url,e);
 e.img.decoding='async';
 e.img.onload=()=>{e.w=e.img.naturalWidth;e.h=e.img.naturalHeight;if(ok)e.tex=upload(e.img);e.ready=true;e.waiters.splice(0).forEach(f=>f())};
 e.img.onerror=()=>{e.failed=true};
 e.img.src=url;return e;
}

function pushFrame(e){
 if(!ok||!e.tex)return;const v=e.video;if(v.readyState<2)return;
 try{gl.bindTexture(gl.TEXTURE_2D,e.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,v);gl.generateMipmap(gl.TEXTURE_2D);e.stamp=v.currentTime}catch{/* A video frame can become unavailable during a seek. */}
}
// A looping video as a tone source. Falls back to a still poster if it cannot play.
function video(key,srcs,o){
 o=o||{};let e=cache.get(key);if(e)return e;
 const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=o.loop!==false;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
 e={url:key,isVideo:false,videoReady:false,video:v,img:null,ready:false,failed:false,tex:null,w:528,h:240,waiters:[],stamp:-1,still:o.still||0};cache.set(key,e);
 const done=()=>{e.ready=true;e.waiters.splice(0).forEach(f=>f());invalidate()};
 // show the poster straight away, then switch to the moving clip once it has loaded
 if(o.poster){const p=load(o.poster),applyPoster=()=>{if(e.videoReady)return;e.tex=p.tex;e.img=p.img;e.w=p.w;e.h=p.h;done()};p.ready?applyPoster():p.waiters.push(applyPoster)}
 v.addEventListener('loadeddata',()=>{e.videoReady=true;e.isVideo=true;e.img=v;e.w=v.videoWidth||e.w;e.h=v.videoHeight||e.h;if(ok){e.tex=tex(gl.LINEAR_MIPMAP_LINEAR,gl.CLAMP_TO_EDGE);pushFrame(e)}done()});
 v.addEventListener('error',()=>{e.failed=true});
 v.addEventListener('seeked',()=>{e.stamp=-1;invalidate()});
 v.addEventListener('pause',()=>{e.stamp=-1;invalidate()});
 v.addEventListener('playing',()=>{invalidate()});
 if(reduced)return e;
 const mp4=v.canPlayType('video/mp4; codecs="avc1.42E01E"');
 v.src=(mp4&&srcs.mp4)?srcs.mp4:srcs.webm;
 if(o.autoplay!==false){const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{})}
 return e;
}

class View{
 constructor(canvas,opts){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.opts=Object.assign({src:null,kind:'image',fit:'contain',scale:1,ox:0,oy:0,interactive:false,reveal:true,gain:1},opts||{});
  this.entry=null;this._own=null;this.dirty=true;this.visible=true;this.w=0;this.h=0;this.dpr=1;
  this.sim=null;this.simAt=0;
  this.mouse={x:-9999,y:-9999,k:0,target:0,moved:0};this.rv=this.opts.reveal&&!reduced?0:1;this.rvStart=0;
  this.io=new IntersectionObserver(es=>{es.forEach(en=>{this.visible=en.isIntersecting;if(this.visible){this.dirty=true;if(this.rv===0&&!this.rvStart)this.rvStart=performance.now()}})},{rootMargin:'120px'});
  this.io.observe(canvas);
  this.ro=new ResizeObserver(()=>{this.dirty=true});this.ro.observe(canvas);
  if(this.opts.interactive){
   this.host=this.opts.host||canvas;
   this._move=e=>{const r=canvas.getBoundingClientRect();this.mouse.x=(e.clientX-r.left);this.mouse.y=(e.clientY-r.top);
    const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;this.mouse.target=inside?1:0;this.mouse.moved=performance.now();this.dirty=true};
   this._leave=()=>{this.mouse.target=0;this.mouse.moved=performance.now()};
   window.addEventListener('pointermove',this._move,{passive:true});this.host.addEventListener('pointerleave',this._leave);
  }
  views.add(this);this.setSrc(this.opts.src);start();
 }
 setSrc(src,force){
  if(!force&&src===this.opts.src&&(this.entry||this._own))return;
  this.opts.src=src;
  if(this.opts.kind!=='image'){this.dirty=true;return}
  if(src&&typeof src==='object'&&src.getContext){this.srcCanvas=src;this.refresh();return}
  if(src&&src.waiters){const e=src,applyEntry=()=>{if(this.opts.src===src){this.entry=e;this.dirty=true;start()}};e.ready?applyEntry():e.waiters.push(applyEntry);return}
  if(!src)return;
  const e=load(src);
  const applyImage=()=>{if(this.opts.src===src){this.entry=e;this.dirty=true}};
  e.ready?applyImage():e.waiters.push(applyImage);
 }
 refresh(){ // re-upload a canvas source (type)
  if(!this.srcCanvas)return;
  if(ok){if(this._own)gl.deleteTexture(this._own.tex);this._own={tex:upload(this.srcCanvas),w:this.srcCanvas.width,h:this.srcCanvas.height,img:this.srcCanvas,ready:true}}
  else this._own={tex:null,w:this.srcCanvas.width,h:this.srcCanvas.height,img:this.srcCanvas,ready:true};
  this.entry=this._own;this.dirty=true;
 }
 set(patch){Object.assign(this.opts,patch);this.dirty=true}
 replay(){if(reduced)return;this.rv=0;this.rvStart=performance.now();this.dirty=true}
 destroy(){views.delete(this);this.io.disconnect();this.ro.disconnect();if(solo===this)release();
  if(this._move){window.removeEventListener('pointermove',this._move);this.host.removeEventListener('pointerleave',this._leave)}
  if(this._own&&ok&&this._own.tex)gl.deleteTexture(this._own.tex);}
 get animated(){
  const o=this.opts,air=o.air||look.air;
  if(reduced)return false;
  if(this.rv<1)return !!this.rvStart;
  const en=this.entry;if(en&&en.isVideo&&en.video&&!en.video.paused&&!en.video.ended)return true;
  if(o.kind!=='image')return o.still?false:true;
  if(air!=='calm')return true;
  if(Math.abs(this.mouse.k-this.mouse.target)>.004)return true;
  // Grains that are away have to be moved on, and a pointer over the picture may loosen more.
  if(this.sim&&(this.sim.count>0||this.sim.rings.length>0||this.sim.moving||this.mouse.target===1))return true;
  return false;
 }
 // The simulation of this picture's grains, made when the pointer first needs it.
 grains(cell){
  const cols=Math.ceil(this.w/cell),rows=Math.ceil(this.h/cell);
  if(!this.sim||this.sim.cols!==cols||this.sim.rows!==rows){
   if(!this.sim&&this.mouse.target!==1)return null;
   this.sim=new Grains(cols,rows);this.simAt=0}
  this.sim.px=cell/this.dpr;this.sim.limit=Math.min(this.w,this.h)/this.dpr*.42;return this.sim;
 }
 rect(){ // where the square image sits, in device px: centre and half size
  const o=this.opts,e=this.entry,W=this.w,H=this.h;
  const ar=e?e.w/e.h:1;
  let hw,hh;
  if(o.fit==='cover'){const s=Math.max(W/ar,H);hh=s/2;hw=hh*ar}
  else if(o.fit==='width'){hw=W/2;hh=hw/ar}
  else{const s=Math.min(W/ar,H);hh=s/2;hw=hh*ar}
  hw*=o.scale;hh*=o.scale;
  return[W/2+o.ox*W,H/2+o.oy*H,hw,hh];
 }
 size(){
  const c=this.canvas,cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return false;
  const cap=this.opts.maxDpr||(cw*ch>900000?1.5:2);this.dpr=Math.min(window.devicePixelRatio||1,cap);
  const w=Math.min(4096,Math.max(2,Math.round(cw*this.dpr))),h=Math.min(4096,Math.max(2,Math.round(ch*this.dpr)));
  if(w!==c.width||h!==c.height){c.width=w;c.height=h}
  this.w=w;this.h=h;return true;
 }
 draw(now){
  if(!this.size())return;
  const o=this.opts,m=this.mouse;
  if(this.rv<1&&this.rvStart){this.rv=Math.min(1,(now-this.rvStart)/(o.revealMs||900));}
  m.k+=(m.target-m.k)*.16;if(Math.abs(m.k-m.target)<.004)m.k=m.target;
  if(!ok){if(!pending)drawCPU(this);return}
  if(glc.width<this.w||glc.height<this.h){glc.width=Math.max(glc.width,this.w);glc.height=Math.max(glc.height,this.h)}
  const kind=o.kind||'image';
  if(kind==='image'&&!(this.entry&&this.entry.tex)){if(o.clear??look.clear)this.ctx.clearRect(0,0,this.w,this.h);else{this.ctx.fillStyle=o.bg||look.bg;this.ctx.fillRect(0,0,this.w,this.h)}return}
  const mode=MODES[o.mode||look.mode]??0,cell=Math.max(1,Math.round((o.cell||look.cell)*this.dpr));
  const key=mode*4+(SRC[kind]??0);if(!variants.has(key))request([[mode,SRC[kind]??0]]);
  const P=variants.get(key);
  // Still linking: leave the canvas as it is. poll() redraws every view when the program arrives.
  if(P.state!==1){if(P.state<0)drawCPU(this);return}
  // While the opening covers the page, the views under it are drawn once and then left alone.
  if(solo&&solo!==this){if(this._primed)return;this._primed=true}
  const first=!firstFrame&&performance.now();
  const U=P.U;if(current!==P.p){gl.useProgram(P.p);current=P.p}
  gl.viewport(0,0,this.w,this.h);gl.scissor(0,0,this.w,this.h);
  const r=this.rect();
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,kind==='image'?this.entry.tex:blank);gl.uniform1i(U.u_tex,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,blueTex);gl.uniform1i(U.u_blue,1);
  if(U.u_glyph){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,glyphTex);gl.uniform1i(U.u_glyph,2)}
  gl.uniform2f(U.u_res,this.w,this.h);gl.uniform4f(U.u_rect,r[0],r[1],r[2],r[3]);
  gl.uniform1f(U.u_lodBase,kind==='image'?Math.log2(Math.max(1e-3,this.entry.w/(2*r[2])))+(o.lodBias||0):0);
  gl.uniform1f(U.u_cell,cell);gl.uniform1f(U.u_dpr,this.dpr);gl.uniform1f(U.u_glyphs,GLYPHS.length);
  gl.uniform1f(U.u_time,frozenTime??((now-t0)/1000));
  gl.uniform1f(U.u_reveal,this.rv);gl.uniform1f(U.u_exposure,o.exposure??look.exposure);gl.uniform1f(U.u_gain,o.gain??1);
  const A=hex(o.inkA||look.inkA),B=hex(o.inkB||look.inkB),G=hex(o.bg||look.bg);
  gl.uniform3f(U.u_inkA,A[0],A[1],A[2]);gl.uniform3f(U.u_inkB,B[0],B[1],B[2]);gl.uniform3f(U.u_bg,G[0],G[1],G[2]);
  gl.uniform1f(U.u_duo,(o.duo??look.duo)?1:0);gl.uniform1f(U.u_split,o.split??look.split);gl.uniform1f(U.u_positive,(o.positive??look.positive)?1:0);
  const pos=(o.positive??look.positive);gl.uniform1f(U.u_under,pos?0:look.under);gl.uniform1f(U.u_bloom,(kind==="image"&&!pos)?look.bloom:0);
  const air=reduced?'calm':(o.air||look.air);
  gl.uniform1f(U.u_wind,air==='wind'?1:0);gl.uniform1f(U.u_drift,air==='drift'?1:0);
  let ptr=o.interactive?(o.pointer||look.pointer):'still',sim=null;
  if(ptr==='grains'){
   // Grains are for the dithered pictures. Anything else, or a browser that cannot draw them, scatters as before.
   ptr='still';
   const moving=!reduced&&this.rv>=1&&frozenTime==null;
   if(moving&&(mode!==0||kind!=='image'||cell>maxPoint))ptr='disperse';
   else if(moving){const pts=points();if(pts.state===1)sim=this.grains(cell);else if(pts.state<0)ptr='disperse'}
  }
  if(!sim)this.sim=null;
  gl.uniform1i(U.u_ptr,PTR[ptr]??0);gl.uniform1f(U.u_lamp,ptr==='lamp'?m.k:0);
  gl.uniform4f(U.u_mouse,m.x*this.dpr,m.y*this.dpr,(o.lens||look.lens)*this.dpr*(o.lensScale||1),m.k);
  const clear=!!(o.clear??look.clear);gl.uniform1f(U.u_clear,clear?1:0);gl.uniform1f(U.u_cut,o.cut||0);
  if(sim){
   const dt=this.simAt?Math.min(.05,Math.max(0,(now-this.simAt)/1000)):0;this.simAt=now;
   sim.step(dt,{x:m.x*this.dpr/cell,y:m.y*this.dpr/cell,inside:m.target===1},grainsOf(this),(x0,y0,x1,y1)=>loose(this,U,sim,cell,r,x0,y0,x1,y1));
  }
  lights(U,sim,cell);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(sim&&(sim.count||sim.motes.count))drawGrains(this,sim,cell,clear?0:(((255<<24)|(Math.round(G[2]*255)<<16)|(Math.round(G[1]*255)<<8)|Math.round(G[0]*255))>>>0));
  if(clear)this.ctx.clearRect(0,0,this.w,this.h);
  this.ctx.drawImage(glc,0,glc.height-this.h,this.w,this.h,0,0,this.w,this.h);
  if(first){firstFrame=true;measure('dither:first-frame',first)}
 }
}

// Which dots are there to be loosened: the colour of every dot in a box of the picture, row by
// row from the top, 0 where there is none. The picture's own program draws it once more at
// one pixel to a dot, with no glow, and the box is read back. Called with that program in use
// and its values set for `view`, which it puts back before returning.
function loose(view,U,sim,cell,r,x0,y0,x1,y1){
 const o=view.opts,cols=sim.cols,rows=sim.rows,bw=x1-x0,bh=y1-y0,n=bw*bh;
 if(!latchOut||latchOut.length<n){latchBytes=new Uint8Array(n*8);latchWords=new Uint32Array(latchBytes.buffer);latchOut=new Uint32Array(n*2)}
 const lod=Math.log2(Math.max(1e-3,view.entry.w/(2*r[2])))+(o.lodBias||0),pos=(o.positive??look.positive);
 gl.viewport(0,0,cols,rows);gl.scissor(0,0,cols,rows);
 gl.uniform2f(U.u_res,cols,rows);gl.uniform4f(U.u_rect,r[0]/cell,r[1]/cell,r[2]/cell,r[3]/cell);
 gl.uniform1f(U.u_cell,1);gl.uniform1f(U.u_dpr,view.dpr/cell);gl.uniform1f(U.u_lodBase,lod+Math.max(0,Math.log2(cell)-1));
 gl.uniform1f(U.u_under,0);gl.uniform1f(U.u_bloom,0);gl.uniform1f(U.u_clear,1);
 if(U.u_lights)gl.uniform1i(U.u_lights,0); // which dots are there does not depend on the light
 gl.drawArrays(gl.TRIANGLES,0,3);
 gl.readPixels(x0,rows-y1,bw,bh,gl.RGBA,gl.UNSIGNED_BYTE,latchBytes);
 for(let y=0;y<bh;y++){const from=(bh-1-y)*bw,to=y*bw;for(let x=0;x<bw;x++){const w=latchWords[from+x];latchOut[to+x]=(w>>>24)>127?w:0}}
 gl.viewport(0,0,view.w,view.h);gl.scissor(0,0,view.w,view.h);
 gl.uniform2f(U.u_res,view.w,view.h);gl.uniform4f(U.u_rect,r[0],r[1],r[2],r[3]);
 gl.uniform1f(U.u_cell,cell);gl.uniform1f(U.u_dpr,view.dpr);gl.uniform1f(U.u_lodBase,lod);
 gl.uniform1f(U.u_under,pos?0:look.under);gl.uniform1f(U.u_bloom,pos?0:look.bloom);gl.uniform1f(U.u_clear,(o.clear??look.clear)?1:0);
 return latchOut;
}
// The choices a picture's grains are played with: its own, where each picture has its own.
function grainsOf(view){return (look.grainsFor&&look.grainsFor(view.opts.name))||look.grains||PARAMS}
// Hands the shader the lights the grains have put on the picture this frame.
const lightAt=new Float32Array(32),lightTint=new Float32Array(24),lightRing=new Float32Array(8);
function lights(U,sim,cell){
 if(!U.u_lights)return;
 const list=sim?sim.lights:null,n=list?Math.min(8,list.length):0;
 for(let k=0;k<n;k++){const l=list[k],c=l.color;
  lightAt[k*4]=(l.x+.5)*cell;lightAt[k*4+1]=(l.y+.5)*cell;lightAt[k*4+2]=Math.max(1,l.radius*cell);lightAt[k*4+3]=l.power;lightRing[k]=(l.ring||0)*cell;
  lightTint[k*3]=(c&255)/255;lightTint[k*3+1]=((c>>8)&255)/255;lightTint[k*3+2]=((c>>16)&255)/255}
 gl.uniform1i(U.u_lights,n);
 if(n){gl.uniform4fv(U['u_light[0]'],lightAt);gl.uniform3fv(U['u_tint[0]'],lightTint);gl.uniform1fv(U['u_ring[0]'],lightRing)}
}
// Draws a picture's grains over it: first a blank square over the dot each one left, then the
// grain itself. `blank` is the colour of nothing (0 where the picture is see-through).
function drawGrains(view,sim,cell,blank){
 const P=variants.get(POINTS),n=sim.count,cols=sim.cols,stepped=grainsOf(view).stepped,motes=sim.motes,need=(n*2+motes.count)*12;
 if(!squareData||squareData.byteLength<need){squareData=new ArrayBuffer(need*2);squareF=new Float32Array(squareData);squareU=new Uint32Array(squareData)}
 let k=0;
 for(let i=0;i<n;i++){const c=sim.cell[i];squareF[k]=(c%cols)*cell;squareF[k+1]=((c/cols)|0)*cell;squareU[k+2]=blank;k+=3}
 for(let i=0;i<n;i++){const col=sim.color[i];if(!col)continue;
  squareF[k]=stepped?Math.round(sim.x[i])*cell:Math.round(sim.x[i]*cell);squareF[k+1]=stepped?Math.round(sim.y[i])*cell:Math.round(sim.y[i]*cell);squareU[k+2]=col;k+=3}
 // Then the dots that are nobody's: sparks, smoke, a glow on bare ground.
 for(let i=0;i<motes.count;i++){squareF[k]=Math.round(motes.x[i])*cell;squareF[k+1]=Math.round(motes.y[i])*cell;squareU[k+2]=motes.color[i];k+=3}
 gl.useProgram(P.p);current=P.p;
 gl.bindVertexArray(squares);gl.bindBuffer(gl.ARRAY_BUFFER,squareBuf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(squareData,0,k*4),gl.DYNAMIC_DRAW);
 gl.uniform2f(P.U.u_res,view.w,view.h);gl.uniform1f(P.U.u_size,cell);
 gl.drawArrays(gl.POINTS,0,k/3);
 gl.bindVertexArray(triangle);
}

// Canvas fallback: plain ordered dither, used only when WebGL2 is unavailable.
const B8=(()=>{const m=new Float32Array(64);for(let y=0;y<8;y++)for(let x=0;x<8;x++){let n=0;for(let b=0;b<3;b++){const X=(x>>b)&1,Y=(y>>b)&1;n|=((X^Y)*2+Y)<<(4-b*2)}m[y*8+x]=(n+.5)/64}return m})();
let scratch=null;
function drawCPU(v){
 const o=v.opts,ctx=v.ctx,cell=Math.max(2,Math.round((o.cell||look.cell)*v.dpr));
 if(o.clear??look.clear)ctx.clearRect(0,0,v.w,v.h);else{ctx.fillStyle=o.bg||look.bg;ctx.fillRect(0,0,v.w,v.h)}
 if((o.kind||'image')!=='image'||!v.entry||!v.entry.img)return;
 const cw=Math.ceil(v.w/cell),ch=Math.ceil(v.h/cell);
 scratch=scratch||document.createElement('canvas');scratch.width=cw;scratch.height=ch;
 const s=scratch.getContext('2d',{willReadFrequently:true});s.fillStyle='#000';s.fillRect(0,0,cw,ch);
 const r=v.rect();
 try{s.drawImage(v.entry.img,(r[0]-r[2])/cell,(r[1]-r[3])/cell,2*r[2]/cell,2*r[3]/cell)}catch{return}
 const d=s.getImageData(0,0,cw,ch).data,pos=o.positive??look.positive,cut=o.cut||0,duo=o.duo??look.duo,split=o.split??look.split;
 const inkA=o.inkA||look.inkA,inkB=o.inkB||look.inkB;
 // Two passes, one per ink, so the fill colour changes once rather than at every dot.
 for(const second of duo?[false,true]:[false]){ctx.fillStyle=second?inkB:inkA;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=(y*cw+x)*4;let t=(d[i]*.299+d[i+1]*.587+d[i+2]*.114)/255;
   if(t<.02||t<cut)continue;if(duo&&(t>split)!==second)continue;if(pos)t=1-t;
   if(t>B8[(y&7)*8+(x&7)]&&B8[(y&7)*8+(x&7)]<=v.rv)ctx.fillRect(x*cell,y*cell,cell,cell)}}
}

function frame(now){
 raf=0;let again=false;
 if(solo&&now>soloUntil)release();
 views.forEach(v=>{const e=v.entry;if(e&&e.isVideo&&v.visible&&e.video.currentTime!==e.stamp)pushFrame(e)});
 views.forEach(v=>{
  if(!v.visible||!v.canvas.isConnected)return;
  const anim=v.animated;
  // A picture is drawn no more often than it asks, except while its grains are in motion.
  if(anim&&!v.dirty&&v.opts.fps&&!(v.sim&&v.sim.moving)&&now-(v._last||0)<1000/v.opts.fps){again=true;return}
  if(v.dirty||anim){v.dirty=false;v._last=now;v.draw(now)}
  if(anim||v.animated)again=true;
 });
 if(again||dirtyAny())start();
}
function dirtyAny(){for(const v of views)if(v.dirty&&v.visible)return true;return false}
function start(){if(!raf)raf=requestAnimationFrame(frame)}
function invalidate(){views.forEach(v=>v.dirty=true);start()}
function setLook(patch){Object.assign(look,patch);invalidate()}
// hold(view): until release(), only `view` keeps drawing. For a view that covers the whole page.
// The hold also ends when that view is destroyed, and after eight seconds whatever happens.
function hold(view){solo=view;soloUntil=performance.now()+8000}
function release(){if(!solo)return;solo=null;invalidate()}
// Resolves once the variants in `list` ({mode, kind}) are ready to draw.
function warm(list){return ok?request(list.map(variantOf)):Promise.resolve(false)}
// keep idle views honest: a dirty flag set outside the loop needs a kick
setInterval(()=>{if(dirtyAny())start()},250);

// watch(fn): calls fn(canDraw) whenever the renderer starts or stops being able to draw. Returns a way to stop.
function watch(fn){watchers.add(fn);return()=>watchers.delete(fn)}

return {init,warm,hold,release,watch,View,look,setLook,invalidate,preload:load,video,get gpu(){return ok},freeze(t){frozenTime=t;invalidate()},views,MODES};
})();

export default Dither
