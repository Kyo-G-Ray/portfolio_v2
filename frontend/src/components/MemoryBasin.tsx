import { TrackNavigation } from './TrackNavigation';
import { WaveSheet } from './WaveSheet';
import { LivingWater } from './LivingWater';
import { Children, type ReactNode, useEffect, useRef, useState } from 'react';

export const chapters = [
  ['about', 'プロフィール', 'About'], ['works', '制作実績', 'Works'],
  ['experience', '経歴', 'Experience'], ['services', 'サービス', 'Services'],
  ['skills', 'スキル', 'Skills'], ['testimonials', 'お客様の声', 'Voices'],
  ['contact', 'お問い合わせ', 'Contact'],
] as const;

const sectionOrder = ['hero', ...chapters.map(([id])=>id)];

export function MemoryBasin({ children }: { children: ReactNode }) {
  const sections = Children.toArray(children);
  const scene = useRef<HTMLElement>(null);
  const water = useRef({depth:0, breath:0, sink:0});
  const target = useRef(0);
  const wake = useRef<() => void>(() => {});
  const [showHeader,setShowHeader] = useState(false);
  const [active, setActive] = useState(0);

  function move(delta: number) {
    target.current = Math.min(chapters.length, Math.max(0, target.current + delta));
    wake.current();
  }

  useEffect(() => {
    const root = scene.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let depth = 0;
    let frame = 0;
    let touchY = 0;
    let lastInput = 0;
    let accumulated = 0;
    let lastDirection = 0;
    let armed = true;
    let lastStep = -Infinity;
    let previousMagnitude = 0;
    let touchStepped = false;
    function turn(direction: number) {
      move(direction);
    }
    const planes = root.querySelectorAll<HTMLElement>('.memory-frame');
    let destination = 0;
    // Store the visible pose when input reverses in the middle of a fade.
    const pose = Array.from(planes, () => ({opacity:0, distance:-135}));
    let startPose = pose.map(value => ({...value}));
    let originDepth = 0;
    let started = 0;
    let initialBreath = 0;
    let fromHome = false;
    function render(now: number) {
      if (destination !== target.current) {
        startPose = pose.map(value => ({...value}));
        fromHome = destination === 0 && depth < .01;
        originDepth = depth;
        initialBreath = water.current.breath;
        destination = target.current;
        started = now;
      }
      const entry = fromHome && destination > 0;
      const duration = destination === 0 ? 3200 : entry ? 2300 : 1280;
      const t = reduced.matches || !started ? 1 : Math.min(1,(now-started)/duration);
      const ease = t*t*(3-2*t);

      depth = originDepth + (destination-originDepth)*ease;
      const dive = Math.min(1,depth);
      // One outward impulse, followed by time to see the displaced ink settle.
      const breath = reduced.matches ? 0 : initialBreath*(1-t) + (1-initialBreath)*Math.sin(Math.PI*Math.min(1,t/.82));
      const sink = entry && !reduced.matches ? Math.sin(Math.PI*t) : 0;
      water.current = {depth:dive, breath:entry ? 0 : breath, sink};
      const revealTime = entry ? Math.max(0,(t-.52)/.48) : t;
      const reveal = revealTime*revealTime*(3-2*revealTime);
      if (reduced.matches) root.querySelector('canvas')?.dispatchEvent(new Event('water-depth'));
      root.style.setProperty('--depth', String(dive));
      planes.forEach((plane,index)=>{
        const entering = index+1 === destination;
        const from = startPose[index];
        const progress = entering ? reveal*reveal : Math.min(1, t/.65);
        const opacity = from.opacity + ((entering ? 1 : 0)-from.opacity)*progress;
        const distance = from.distance + ((entering ? 0 : 24)-from.distance)*ease;
        pose[index] = opacity === 0 && !entering ? {opacity:0,distance:-135} : {opacity,distance};
        plane.hidden = !entering && opacity === 0;
        if (plane.hidden) return;
        plane.style.opacity = String(opacity);
        plane.style.transform = reduced.matches ? 'none' :
          `perspective(1050px) translateZ(${distance}px) rotateZ(-1.6deg)`;
      });
      const visibility = Math.max(...pose.map(value=>value.opacity));
      root.style.setProperty('--header-opacity',String(visibility));
      setShowHeader(visibility > 0);
      setActive(destination);
      frame = t < 1 ? requestAnimationFrame(render) : 0;
    }
    wake.current = () => { if (!frame) frame = requestAnimationFrame(render); };
    function navigateHash(){
      const index = chapters.findIndex(([id]) => '#'+id === location.hash);
      target.current = index + 1;
      wake.current();
    }
    function navClick(event: MouseEvent){
      const link = event.target instanceof Element && event.target.closest('a[href^="#"]');
      if (link && link.getAttribute('href') === location.hash) navigateHash();
    }
    function wheel(e: WheelEvent) {
      if (!root.contains(e.target as Node) || e.ctrlKey) return;
      if (e.target instanceof Element && e.target.closest('select:focus,textarea:focus,[role="listbox"]')) return;
      e.preventDefault();
      const now = performance.now();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (!delta) return;
      const direction = Math.sign(delta);
      const magnitude = Math.abs(delta);
      const reversed = direction !== lastDirection;
      const fresh = reversed || now-lastInput > 150;
      const renewed = now-lastStep > 800 && magnitude >= 5 && magnitude >= previousMagnitude*1.25;
      const sustained = now-lastStep > 1250 && magnitude >= 5 && magnitude >= previousMagnitude;
      if (fresh || (!armed && (renewed || sustained))) { accumulated = 0; armed = true; }
      accumulated += magnitude;
      if (accumulated >= 22 && armed) {
        turn(direction);
        armed = false;
        lastStep = now;
        accumulated = 0;
      }
      lastInput = now;
      previousMagnitude = magnitude;
      lastDirection = direction;
    }
    function start(e: TouchEvent) {
      touchY = e.touches[0].clientY;
      touchStepped = false;
    }
    function drag(e: TouchEvent) {
      if (touchStepped || e.touches.length !== 1 || (e.target instanceof Element && e.target.closest('input,textarea,select,button,a'))) return;
      const delta = touchY - e.touches[0].clientY;
      if (Math.abs(delta) >= 30) { turn(Math.sign(delta)); touchStepped = true; }
    }
    function key(e: KeyboardEvent) {
      if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable=true]')) return;
      const direction = ['ArrowDown','ArrowRight','PageDown'].includes(e.key) ? 1 :
        ['ArrowUp','ArrowLeft','PageUp'].includes(e.key) ? -1 : 0;
      if (direction && !e.repeat) { e.preventDefault(); turn(direction); }
    }
    navigateHash();
    window.addEventListener('hashchange', navigateHash);
    document.addEventListener('click', navClick);
    window.addEventListener('wheel', wheel, {passive:false,capture:true});
    root.addEventListener('touchstart', start, {passive:true});
    root.addEventListener('touchmove', drag, {passive:true});
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('hashchange', navigateHash);
      document.removeEventListener('click', navClick);
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', wheel, true);
      root.removeEventListener('touchstart', start);
      root.removeEventListener('touchmove', drag);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const chapter = chapters[active - 1];
  return <main className="memory-stage" ref={scene} id="hero">
    <div className="chamber" aria-hidden="true"><LivingWater water={water}/></div>
    <div className="memory-passage">
      {chapters.map(([id,label],index) => <div className="memory-frame" key={id}
        inert={active !== index+1} aria-hidden={active !== index+1}>
        <div className="floating-sheet">
        <WaveSheet index={index} active={active === index+1}/>
        <div className="chapter-body" role="region" aria-label={label} tabIndex={active === index+1 ? 0 : -1}>
          {sections[index]}
        </div>
        </div>
      </div>)}
    </div>
    <div className="memory-title" aria-hidden={active !== 0}><small>KYOGO / PORTFOLIO</small>
      <h1>AI &amp; Web<br/><i>Developer.</i></h1></div>
    {showHeader && <div className="track-fade"><TrackNavigation activeSection={chapter?.[0] || 'hero'} sectionOrder={sectionOrder}/></div>}
  </main>;
}
