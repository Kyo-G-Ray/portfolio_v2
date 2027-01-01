import { useEffect, useRef } from 'react';
import { Mesh, Program, Renderer, RenderTarget, Texture, Triangle } from 'ogl';

const vertex = `
attribute vec2 position;
void main(){ gl_Position = vec4(position, 0., 1.); }
`;

const noiseFunctions = `
float hash(vec2 p) {
  return fract(sin(mod(dot(p,vec2(127.1,311.7)), 6.28318))*4375.5453);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float mist(vec2 p) {
  float density=0., strength=.52;
  for(int i=0;i<4;i++){
    density+=strength*noise(p);
    p=mat2(1.66,1.16,-1.16,1.66)*p+3.7;
    strength*=.5;
  }
  return density;
}
`;

const advectInk = `
precision highp float;
uniform sampler2D previous;
uniform vec2 grid;
uniform float aspect, time, dt, wind, seed, sink;
${noiseFunctions}
// A rising column folds back into itself at two eddies. Narrow density
// contours give its edges the appearance of thin ink suspended in water.
float inkColumn(vec2 p,float clock,float seed){
  // Continuous eddies in material coordinates; nothing wraps at a tile edge.
  p+=vec2(.08*sin(clock*.19+seed),.20*sin(clock*.14+seed));
  p.x+=.19*sin(2.1*p.y+seed)+.10*sin(4.7*p.y-.17*clock);
  vec2 curl=p;
  for(int i=0;i<3;i++){
    float layer=float(i);
    vec2 eddy=vec2(.18*sin(layer+seed+clock*.16),layer*1.15-1.15+.22*cos(clock*.21+seed+layer));
    vec2 delta=curl-eddy;
    float twist=(3.1+.65*sin(clock*.18+layer))*exp(-dot(delta,delta)*3.6);
    curl=eddy+mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*delta;
  }
  float grain=mist(vec2(curl.x*3.+seed,curl.y*2.));
  float edge=abs(curl.x+.28*(grain-.5))-(.09+.08*sin(p.y*3.+seed));
  float core=1.-smoothstep(-.11,.10,edge);
  float fold=edge-.10*sin(p.y*6.+grain*4.);
  float veil=.72*exp(-18.*abs(fold))+.32*exp(-62.*abs(fold-.055));
  return clamp(core*(.24+.76*grain)+veil*.39,0.,1.);
}
// Two channels preserve small changes between frames on RGBA8 render targets.
float unpackDye(vec2 rg){ return rg.x+rg.y/255.; }
void main(){
  vec2 uv=gl_FragCoord.xy/grid;
  vec2 scale=vec2(aspect,1.)*2.;
  vec2 p=(uv-.5)*scale;
  float r2=dot(p,p);
  float envelope=exp(-r2/.24);
  float drive=3.8*wind;
  vec2 radial=drive*p*envelope;
  vec2 roll=vec2(-p.y,p.x)*envelope*wind*(.55+.42*sin(4.*p.y+time*.28));
  vec2 drift=.021*vec2(sin(3.*p.y+time*.25),cos(3.*p.x-time*.21));
  // Local currents turn the dye independently of the surface waves.
  vec2 eddy=p-.30*vec2(sin(time*.17),cos(time*.13));
  vec2 swirl=.23*vec2(-eddy.y,eddy.x)*exp(-4.*dot(eddy,eddy));
  // Concentrated ink sinks faster than its translucent fringe. The two
  // counter-rotating shoulders roll the trailing veil around the main drop.
  float localInk=unpackDye(texture2D(previous,uv).rg);
  vec2 fall=vec2(.09*sin(5.*p.y+time*.48),-.32-.98*smoothstep(.04,.52,localInk));
  for(int i=0;i<2;i++){
    float side=float(i)*2.-1.;
    vec2 offset=p-vec2(side*.23,.12+.11*sin(time*.6));
    fall+=side*vec2(-offset.y,offset.x)*1.65*exp(-8.*dot(offset,offset));
  }
  vec2 source=uv-(radial+roll+drift+swirl+sink*fall)*dt/scale;
  float dye=unpackDye(texture2D(previous,clamp(source,0.,1.)).rg);
  if(source.y>1.) dye=0.;
  // The same flux that empties the centre gathers dye at its moving rim.
  float divergence=2.*drive*envelope*(1.-r2/.24);
  dye*=exp(-divergence*dt);
  vec2 q=p*2.;
  float equilibrium=.56*inkColumn(q,time*.35,1.3)
    +.38*inkColumn(q+vec2(1.4,.6),time*.3,4.1)
    +.38*inkColumn(q-vec2(1.35,.45),time*.27,6.2);
  float knot=length((p-vec2(.08*sin(7.*p.y+.16*time),.13))*vec2(1.2,.72));
  equilibrium+=.51*exp(-24.*knot*knot)*(.35+mist(p*6.+time*.08));
  dye=mix(dye,equilibrium,seed>.5 ? 1. : (1.-exp(-dt*.18))*(1.-wind)*(1.-sink));
  dye=clamp(dye,0.,.996);
  float high=floor(dye*255.)/255.;
  gl_FragColor=vec4(high,(dye-high)*255.,0.,1.);
}
`;

const fragment = `
precision highp float;
uniform vec2 size, ripple;
uniform float time, impulse, depth, smokeLift;
uniform sampler2D environment, ink;
${noiseFunctions}
// Analytic slopes keep small highlights continuous as different wave trains cross.
vec2 slopes(vec2 p) {
  vec2 dir=vec2(.87,.49), slope=vec2(0.);
  float frequency=9., amplitude=.052;
  for(int i=0;i<6;i++){
    float phase=dot(p,dir)*frequency-time*sqrt(frequency)*.56;
    slope+=dir*amplitude*(cos(phase)+.23*cos(2.*phase));
    p+=dir*.018*sin(phase);
    dir=mat2(-.64,-.77,.77,-.64)*dir;
    frequency*=1.76;
    amplitude*=.79;
  }
  vec2 offset=p-ripple;
  float r=length(offset);
  return slope+.22*offset/max(.005,r)*cos(39.*r-impulse*9.)*
    exp(-6.*abs(r-impulse*.23)-impulse*.85);
}
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  float dive=smoothstep(0.,1.,depth);
  float homeRadius=min(size.x*.435,size.y*.445);
  float zoom=1.+dive*length(size)/homeRadius;
  vec2 axes=homeRadius*vec2(1.02,1.)*zoom;
  vec2 pixel=gl_FragCoord.xy-size*vec2(.48,.52);
  vec2 bowl=pixel/axes;
  float radius=length(bowl);
  float rimWidth=.012*(1.-smoothstep(.15,.95,dive));
  if(radius>1.+rimWidth){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  if(radius>1. && rimWidth>0.){
    float angle=atan(bowl.y,bowl.x);
    float highlight=pow(.5+.5*cos(angle+.91),9.)+.58*pow(.5+.5*cos(angle-1.8),12.);
    float bevel=sin(3.14159*(radius-1.)/rimWidth);
    vec3 brass=mix(vec3(.10,.084,.059),vec3(.89,.80,.56),clamp(highlight,0.,1.));
    gl_FragColor=vec4(brass*(.28+.72*bevel),1.);return;
  }
  vec2 cameraUV=.5+(uv-.5)/mix(.73,1.,dive);
  vec2 layerUV=cameraUV*vec2(.96,.76)+vec2(.02,.15-.06*dive);
  vec2 field=(layerUV-.5)*2.*vec2(size.x/size.y,1.);
  vec2 slope=slopes(field);
  vec3 n=normalize(vec3(-slope,1.));
  vec3 eye=normalize(vec3(-field.x*.38,-.68-field.y*.35,1.));
  vec3 reflection=reflect(-eye,n);
  vec2 sceneUV=clamp(layerUV+slope*.052,0.,1.);
  vec3 transmitted=texture2D(environment,sceneUV).rgb;
  vec2 q=field*2.6+slope*.12;
  q+=vec2(mist(q+time*.055),mist(q.yx-time*.047))*2.;
  float vapor=mist(q*1.45);
  vec2 inkUV=clamp(layerUV+slope*.009,0.,1.);
  vec2 pigment=texture2D(ink,inkUV).rg;
  float density=pigment.x+pigment.y/255.;
  if(smokeLift>.001){
    vec2 reach=vec2(4.)/size;
    vec2 weights=vec2(1.,1./255.);
    float fringe=max(dot(texture2D(ink,inkUV+vec2(reach.x,0.)).rg,weights),
                     dot(texture2D(ink,inkUV-vec2(reach.x,0.)).rg,weights));
    fringe=max(fringe,max(dot(texture2D(ink,inkUV+vec2(0.,reach.y)).rg,weights),
                          dot(texture2D(ink,inkUV-vec2(0.,reach.y)).rg,weights)));
    density=mix(density,max(density,fringe),.7*smokeLift)*(1.+.09*smokeLift);
  }
  vec3 water=mix(vec3(.07,.20,.22),vec3(.60,.79,.78),vapor);
  water=mix(water,transmitted,mix(.18,.26,dive));
  water=mix(vec3(.009,.040,.047),water,exp(-3.3*density));
  float sky=exp(-3.2*length(reflection.xy-vec2(-.2,.52)));
  float fresnel=.055+.945*pow(1.-max(0.,dot(n,eye)),5.);
  vec3 color=mix(water,vec3(.52,.70,.72)*(.45+sky),fresnel);
  float glint=pow(max(dot(reflection,normalize(vec3(-.24,.54,.82))),0.),95.);
  color+=vec3(.83,.94,.93)*(glint*.19+sky*.08);
  float poolLight=exp(-2.6*dot(bowl-vec2(.03,-.26),bowl-vec2(.03,-.26)));
  color*=mix(.29+.80*poolLight,.82,dive)*(1.-smoothstep(1.-1./min(axes.x,axes.y),1.,radius));
  gl_FragColor=vec4(color,1.);
}
`;

export function LivingWater({ water }: { water: {current: {depth:number; breath:number; sink:number}} }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current!;
    const gl = surface.getContext('webgl', { alpha:false, antialias:false });
    if (!gl) return;
    const renderer = new Renderer({canvas:surface, webgl:1, alpha:false, dpr:Math.min(devicePixelRatio,1.25)});
    const env = new Texture(gl,{generateMipmaps:false});
    const photo = new Image();
    const uniforms = {size:{value:[1,1]}, ripple:{value:[0,0]}, time:{value:0}, impulse:{value:20}, depth:{value:0}, smokeLift:{value:0}, ink:{value:env}, environment:{value:env}};
    const program = new Program(gl,{vertex,fragment,uniforms});
    const geometry = new Triangle(gl);
    const mesh = new Mesh(gl,{geometry,program});
    const buffers = [0,1].map(()=>new RenderTarget(gl,{width:4,height:4,depth:false}));
    const flow = {previous:{value:buffers[0].texture}, grid:{value:[4,4]}, aspect:{value:1},
      time:{value:0}, dt:{value:0}, wind:{value:0}, sink:{value:0}, seed:{value:1}};
    const inkProgram = new Program(gl,{vertex,fragment:advectInk,uniforms:flow});
    const inkPass = new Mesh(gl,{geometry,program:inkProgram});
    let read = 0, previousTime = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0, lastRipple=-20000;
    function draw(now:number){
      frame=0;
      if (document.hidden) return;
      uniforms.depth.value=water.current.depth;
      flow.time.value=reduced.matches ? 0 : now*.001;
      flow.dt.value=reduced.matches ? 0 : Math.min(.04,(now-previousTime)*.001);
      previousTime=now;
      uniforms.smokeLift.value=Math.max(water.current.breath,water.current.sink);
      flow.wind.value=water.current.breath;
      flow.sink.value=water.current.sink;
      flow.previous.value=buffers[read].texture;
      read=1-read;
      renderer.render({scene:inkPass,target:buffers[read]});
      flow.seed.value=0;
      uniforms.ink.value=buffers[read].texture;
      uniforms.time.value=reduced.matches ? 0 : now*.001;
      uniforms.impulse.value=reduced.matches ? 20 : (now-lastRipple)*.001;
      renderer.render({scene:mesh});
      if (!reduced.matches) frame=requestAnimationFrame(draw);
    }
    function schedule(){ if (!frame) frame=requestAnimationFrame(draw); }
    photo.onload=()=>{env.image=photo; schedule();};
    photo.src='/figs/ink-depth.jpg';
    surface.addEventListener('water-depth',schedule);
    function resize(){
      renderer.setSize(surface.parentElement!.clientWidth,surface.parentElement!.clientHeight);
      uniforms.size.value=[gl!.drawingBufferWidth,gl!.drawingBufferHeight];
      const [w,h]=uniforms.size.value;
      const factor=Math.min(1,720/Math.max(w,h));
      const grid=[Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor))];
      if (grid[0]!==flow.grid.value[0] || grid[1]!==flow.grid.value[1]){
        buffers.forEach(buffer=>buffer.setSize(grid[0],grid[1]));
        flow.grid.value=grid; flow.aspect.value=w/Math.max(1,h); flow.seed.value=1;
      }
      schedule();
    }
    function disturb(e:PointerEvent){
      const rect=surface.getBoundingClientRect();
      const u=(e.clientX-rect.left)/rect.width, v=(rect.bottom-e.clientY)/rect.height;
      const depth=water.current.depth;
      const dive=depth*depth*(3-2*depth);
      const zoom=.73+.27*dive;
      uniforms.ripple.value=[(u-.5)*1.92*rect.width/rect.height/zoom,((v-.5)*.76/zoom+.03-.06*dive)*2];
      lastRipple=performance.now();
    }
    const observer=new ResizeObserver(resize);
    observer.observe(surface.parentElement!);
    window.addEventListener('pointerdown',disturb);
    document.addEventListener('visibilitychange',schedule);
    reduced.addEventListener('change',schedule);
    resize();
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame); photo.onload=null;
      surface.removeEventListener('water-depth',schedule);
      gl.deleteTexture(env.texture);
      window.removeEventListener('pointerdown',disturb);
      document.removeEventListener('visibilitychange',schedule);
      reduced.removeEventListener('change',schedule);
      buffers.forEach(buffer=>{gl.deleteTexture(buffer.texture.texture); gl.deleteFramebuffer(buffer.buffer);});
      inkProgram.remove(); geometry.remove(); program.remove();
    };
  }, [water]);
  return <canvas ref={canvas} aria-hidden="true"/>;
}
