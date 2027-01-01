import { useEffect, useRef } from 'react';

type Point = {x:number; y:number};

function project(u:number,v:number,phase:number,settling:number,width:number,height:number):Point {
  // The left edge holds its rake; the raised right corner falls and the
  // broad, shallow fold continues across the free end after it settles.
  const bow=Math.sin(Math.PI*u);
  const ripple=Math.sin(5.2*u-1.3*v-phase);
  const lift=u*u*(1-.48*v)*settling;
  const z=.12*bow*(1-.24*v)+.0255*u*ripple+.07*lift;
  const perspective=1/(1-z);
  const x=.12+.84*u-.104*v+.018*z;
  const y=.085+.11*u+.73*v+.072*bow*(1.-.68*v)-.20*lift+.0205*u*ripple;
  return {x:width*(.5+(x-.5)*perspective),y:height*(.5+(y-.5)*perspective)};
}

// A pair of triangles maps each material cell to its projected corners.
function patch(ctx:CanvasRenderingContext2D,texture:HTMLCanvasElement,a:Point,b:Point,c:Point,
               sx:number,sy:number,dx:number,dy:number){
  const xx=(b.x-a.x)/dx, xy=(b.y-a.y)/dx;
  const yx=(c.x-a.x)/dy, yy=(c.y-a.y)/dy;
  ctx.save();
  ctx.setTransform(xx,xy,yx,yy,a.x-sx*xx-sy*yx,a.y-sx*xy-sy*yy);
  const padX=Math.sign(dx)*.65, padY=Math.sign(dy)*.65;
  ctx.beginPath();
  ctx.moveTo(sx-padX,sy-padY);
  ctx.lineTo(sx+dx+2*padX,sy-padY);
  ctx.lineTo(sx-padX,sy+dy+2*padY);
  ctx.closePath(); ctx.clip();
  const x=Math.max(0,Math.min(sx,sx+dx)-1), y=Math.max(0,Math.min(sy,sy+dy)-1);
  const w=Math.min(texture.width-x,Math.abs(dx)+3), h=Math.min(texture.height-y,Math.abs(dy)+3);
  ctx.drawImage(texture,x,y,w,h,x,y,w,h);
  ctx.restore();
}
export function WaveSheet({ index, active }: { index: number; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active || !ref.current) return;
    const canvas = ref.current;
    const host = canvas.parentElement!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const material = document.createElement('canvas');
    const paint = material.getContext('2d')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const arrived=performance.now();
    let frame = 0;
    let painted = -Infinity;
    let width = 0, height = 0;
    let previousImage: HTMLImageElement | null | undefined;

    function bake(image: HTMLImageElement | null) {
      material.width = width;
      material.height = height;
      const base = paint.createLinearGradient(0,0,width,height);
      base.addColorStop(0,'#162221');
      base.addColorStop(.52,'#253231');
      base.addColorStop(1,'#0c171a');
      paint.fillStyle = base;
      paint.fillRect(0,0,width,height);
      if (!image) {
        // Broad reflected light gives the bare material a visible fold
        // without adding an ornamental border around the text.
        const sheen = paint.createRadialGradient(width*.70,height*.27,0,width*.70,height*.27,width*.62);
        sheen.addColorStop(0,'rgba(139,157,148,.24)');
        sheen.addColorStop(.48,'rgba(91,111,105,.10)');
        sheen.addColorStop(1,'rgba(16,23,24,0)');
        paint.fillStyle=sheen;
        paint.fillRect(0,0,width,height);
      }
      const isSpecialty = !!image?.closest('#experience, #services, #skills');
      if (image) {
        const scale = Math.max(width/image.naturalWidth,height/image.naturalHeight);
        const w = image.naturalWidth*scale, h = image.naturalHeight*scale;
        paint.save();
        if (isSpecialty) paint.filter = `blur(${.55*width/Math.max(1,host.clientWidth)}px)`;
        paint.drawImage(image,(width-w)/2,(height-h)/2,w,h);
        paint.restore();
      }
      const shade = paint.createLinearGradient(0,height,width,height*.15);
      shade.addColorStop(0,'rgba(4,15,18,.91)');
      shade.addColorStop(.55,'rgba(5,17,21,.52)');
      shade.addColorStop(1,'rgba(7,18,20,.12)');
      if (isSpecialty) paint.globalAlpha=.42;
      paint.fillStyle = shade;
      paint.fillRect(0,0,width,height);
      paint.globalAlpha=1;
    }

    function draw(now: number) {
      frame = 0;
      if (document.hidden || !width || !height) return;
      if (now-painted >= 30 || reduced.matches) {
        painted = now;
        const artwork = host.querySelector<HTMLImageElement>('.card-art');
        const image = artwork?.complete && artwork.naturalWidth ? artwork : null;
        if (image !== previousImage) { bake(image); previousImage=image; }
        const elapsed=Math.max(0,(now-arrived)/1000-.34);
        const phase=reduced.matches ? .7 : elapsed*1.2+index*.38;
        const settling=reduced.matches ? 0 : .18*Math.exp(-elapsed*3.8);
        ctx.clearRect(0,0,width,height);
        const columns=24, rows=8;
        let top=Array.from({length:columns+1},(_,i)=>project(i/columns,0,phase,settling,width,height));
        for(let j=0;j<rows;j++){
          const bottom=Array.from({length:columns+1},(_,i)=>project(i/columns,(j+1)/rows,phase,settling,width,height));
          const dx=width/columns, dy=height/rows;
          for(let i=0;i<columns;i++){
            patch(ctx,material,top[i],top[i+1],bottom[i],i*dx,j*dy,dx,dy);
            patch(ctx,material,bottom[i+1],bottom[i],top[i+1],(i+1)*dx,(j+1)*dy,-dx,-dy);
          }
          top=bottom;
        }
        host.classList.add('projected');
      }
      if (!reduced.matches) frame=requestAnimationFrame(draw);
    }
    function refresh() {
      previousImage=undefined;
      painted=-Infinity;
      const bounds=host.getBoundingClientRect();
      const ratio=Math.min(devicePixelRatio,1.4);
      width=canvas.width=Math.round(canvas.clientWidth*ratio);
      height=canvas.height=Math.round(canvas.clientHeight*ratio);
      if(bounds.width && !frame) frame=requestAnimationFrame(draw);
    }
    const resize=new ResizeObserver(refresh);
    resize.observe(host);
    resize.observe(canvas);
    const changes=new MutationObserver(refresh);
    changes.observe(host.querySelector('.chapter-body')!,{childList:true,subtree:true});
    host.addEventListener('load',refresh,true);
    reduced.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    refresh();
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect(); changes.disconnect();
      host.removeEventListener('load',refresh,true);
      reduced.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
    };
  },[active,index]);
  return <canvas ref={ref} className="wave-sheet" aria-hidden="true"/>;
}
