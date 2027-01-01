import { useState } from 'react';

export type ChapterCard = { label?: string; title: string; text?: string; image?: string; imageAlt?: string; icons?: {name:string; imageUrl:string}[]; href?: string; link?: string };

export function ChapterCards({id, cards}: {id:string; cards:ChapterCard[]}) {
  const [index,setIndex]=useState(0);
  // Split long quotations at punctuation so a full client comment remains available.
  const pages=cards.flatMap(card=>{
    const parts=(card.text || '').match(/[^。！？\n]{1,86}[。！？]?|[。！？]/gu) || [''];
    const chunks:string[]=[];
    for(const part of parts){
      const last=chunks.length-1;
      if(last>=0 && chunks[last].length+part.length<=86) chunks[last]+=part;
      else chunks.push(part);
    }
    return chunks.map(text=>({...card,text}));
  });
  const current=Math.min(index,Math.max(0,pages.length-1));
  const card=pages[current];
  return <section id={id} className="chapter-cards">
    {card ? <article key={current} className={card.image ? 'chapter-card illustrated' : 'chapter-card'}>
      {card.image && <img className="card-art" src={card.image} alt={card.imageAlt || ""} />}
      <div className="card-copy">
        {card.label && <small>{card.label}</small>}
        <h2>{card.title}</h2>
        {card.icons && <div className="tool-marks">{card.icons.map(icon=>
          <img key={icon.name} src={icon.imageUrl} alt={icon.name} title={icon.name}/>
        )}</div>}
        {card.text && <p>{card.text}</p>}
        {card.href && <a href={card.href}>{card.link || '詳細を見る'} ↗</a>}
      </div>
    </article> : <p>表示できる項目がありません。</p>}
    {pages.length>1 && <nav className="card-controls" aria-label="章内のページ">
      <button type="button" aria-label="前の項目" disabled={!current} onClick={()=>setIndex(current-1)}>←</button>
      <span>{current+1} / {pages.length}</span>
      <button type="button" aria-label="次の項目" disabled={current===pages.length-1} onClick={()=>setIndex(current+1)}>→</button>
    </nav>}
  </section>;
}
