import { useRef, useState } from 'react';
import { useTranslation } from '../../context/I18nContext';
import { trackEvent } from '../../lib/analytics';
import portfolio from '../../data/portfolio.json';
import Button from '../UI/Button';
import './Portfolio.css';

const labels = {
  uk: ['Концепти студії','Завдання','Рішення','Наступний проєкт','Закрити','Концепт студії'],
  ru: ['Концепты студии','Задача','Решение','Следующий проект','Закрыть','Концепт студии'],
  en: ['Studio concepts','Brief','Design approach','Next project','Close','Studio concept']
};

export function ProjectGrid({ items, mixed = false, featured = false }) {
  const groups = items.filter(p=>p.category==='creatives');
  const regular = items.filter(p=>p.category!=='creatives');
  if (mixed && groups.length && regular.length) return <Stories groups={groups} regular={regular} />;
  return <>
    {groups.length>0 && <Stories groups={groups} />}
    {regular.length>0 && <RegularGrid items={regular} featured={featured} />}
  </>;
}

function RegularGrid({items,featured, inserts = []}) {
  const { t, locale } = useTranslation();
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const [,brief,solution,next,close,concept] = labels[locale];
  const project = items[index] || items[0];
  const image = (p, width) => import.meta.env.BASE_URL + 'images/projects/' + p.id + '-' + width + '.jpg';
  function open(i) {
    setIndex(i);
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.scrollTop = 0;
    trackEvent('interaction', 'project_view', items[i].id);
  }
  const pageSize = 4;
  const [limit, setLimit] = useState(pageSize);
  const [more, less] = {
    uk: ['Показати ще', 'Згорнути'],
    ru: ['Показать ещё', 'Свернуть'],
    en: ['Show more', 'Show less']
  }[locale];
  const cards = items.map((p,i) => (
        <button className="portfolio__item" key={p.id} onClick={() => open(i)} aria-haspopup="dialog">
          <span className="nfd-image">
            <img width="720" height="480" src={image(p,720)} alt={p[locale].title}
              srcSet={image(p,720)+' 720w, '+image(p,1440)+' 1440w'} sizes="(max-width:760px) 94vw, 46vw"
              loading={featured ? 'eager' : 'lazy'} />
          </span>
          <span className="nfd-caption">
            <span><small>{featured ? concept : t('portfolio.'+p.category)}</small>
            <strong>{p.id.toUpperCase()}</strong> {p[locale].title}</span>
            <span aria-hidden="true">↗</span>
          </span>
        </button>
  ));
  // Space the Story sets evenly while keeping a stable reading and tab order.
  inserts.forEach((tile,i) => {
    const slot = Math.ceil((i + 0.5) * items.length / inserts.length);
    cards.splice(slot + i, 0, tile);
  });
  const paged = inserts.length > 0 && cards.length > pageSize;
  const hasMore = limit < cards.length;
  function collapse() {
    setLimit(pageSize);
    document.getElementById('portfolio-tab-all')?.focus({preventScroll:true});
    document.getElementById('portfolio')?.scrollIntoView({block:'start'});
  }
  return <>
    <div className={featured ? 'nfd-feature' : 'nfd-grid'}>
      {paged ? cards.slice(0,limit) : cards}
    </div>
    {paged && <div className="portfolio-paging">
      {hasMore && <Button variant="outline" onClick={() =>
        setLimit(cards.length - limit <= pageSize + 1 ? cards.length : limit + pageSize)
      }>{more} ↓</Button>}
      {limit > pageSize && <Button variant="outline" onClick={collapse}>{less} ↑</Button>}
    </div>}
    <dialog ref={dialog} className="nfd-case" aria-label={project[locale].title}
      onClick={e => {if (e.target === dialog.current) dialog.current.close()}}>
      <article>
        <button className="nfd-close" aria-label={close} onClick={() => dialog.current.close()}>×</button>
        <img src={image(project,1440)} loading="lazy" alt={project[locale].title} />
        <div>
          <small>{concept} · {project.id.toUpperCase()}</small>
          <h2>{project[locale].title}</h2>
          <h3>{brief}</h3><p>{project[locale].brief}</p>
          <h3>{solution}</h3><p>{project[locale].solution}</p>
          <div className="nfd-actions">
            <Button variant="gold" href="#contact" onClick={() => dialog.current.close()}>{t('hero.cta_project')}</Button>
            {items.length > 1 && <button onClick={() => open((index+1)%items.length)}>{next} →</button>}
          </div>
        </div>
      </article>
    </dialog>
  </>;
}

export default function Portfolio() {
  const { t,locale } = useTranslation();
  const [filter,setFilter] = useState('all');
  return <section id="portfolio" className="section container">
    <small className="nfd-kicker">{labels[locale][0]}</small>
    <h2>{t('portfolio.title')}</h2>
    <div className="nfd-filters" role="group" aria-label={t('portfolio.filter_aria')}>
      {['all','printing','presentations','creatives','websites'].map(cat =>
        <button key={cat} id={'portfolio-tab-'+cat} aria-pressed={filter===cat}
          onClick={() => {setFilter(cat);trackEvent('interaction','filter',cat)}}>{t('portfolio.'+cat)}</button>)}
    </div>
    <ProjectGrid mixed={filter==='all'} key={filter} items={portfolio.filter(p => filter==='all'||p.category===filter)} />
  </section>;
}

function Stories({groups,regular}) {
  const {t,locale}=useTranslation();
  const [current,setCurrent]=useState(0);
  const viewer=useRef(null);
  const start=useRef(null);
  const total=groups.length*6;
  const group=groups[Math.floor(current/6)];
  const [prev,next,close]={
    uk:['Попередній креатив','Наступний креатив','Закрити'],
    ru:['Предыдущий креатив','Следующий креатив','Закрыть'],
    en:['Previous creative','Next creative','Close']
  }[locale];
  const src=i=>import.meta.env.BASE_URL+'images/projects/'+groups[Math.floor(i/6)].id+'-'+(i%6+1)+'.jpg';
  function show(i){
    const index=(i+total)%total;
    setCurrent(index);
    if(!viewer.current.open) viewer.current.showModal();
    viewer.current.scrollTop=0;
    trackEvent('interaction','creative_view',groups[Math.floor(index/6)].id+'-'+(index%6+1));
  }
  const thumbnails = (p,k,offset,count) => (
    <div className="story-grid">
      {Array.from({length:count},(_,j)=>{
        const i=k*6+offset+j;
        return <button key={i} aria-haspopup="dialog" onClick={()=>show(i)}>
          <img loading="lazy" src={src(i)} alt={p[locale].title+' · '+(offset+j+1)+' / 6'} />
        </button>;
      })}
    </div>
  );
  const inserts = regular && [0,3].flatMap(offset=>groups.map((p,k)=>
    <div className="story-trio" key={p.id+offset}>
      {thumbnails(p,k,offset,3)}
      <div className="nfd-caption">
        <span><small>{t('portfolio.creatives')}</small>
          <strong>{p.id.toUpperCase()}</strong> {p[locale].title}
        </span>
      </div>
    </div>
  ));
  return <>
    {regular ? <RegularGrid items={regular} inserts={inserts} /> :
      <div className="stories">
        <small className="nfd-kicker">{t('portfolio.creatives')} · {total}</small>
        {groups.map((p,k)=><section key={p.id}>
          <h3>{p.id.toUpperCase()} · {p[locale].title}</h3>
          {thumbnails(p,k,0,6)}
        </section>)}
      </div>}
    <dialog className="story-view" ref={viewer} aria-label={t('portfolio.creatives')}
      onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}
      onKeyDown={e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}}>
      <article>
        <div className="story-tools">
          <button aria-label={prev} onClick={()=>show(current-1)}>←</button>
          <span aria-live="polite">{group.id.toUpperCase()} · {current+1} / {total}</span>
          <button aria-label={next} onClick={()=>show(current+1)}>→</button>
          <button aria-label={close} onClick={()=>viewer.current.close()}>×</button>
        </div>
        <img src={src(current)} alt={group[locale].title+' '+(current%6+1)} loading="lazy"
          onTouchStart={e=>{start.current=e.touches[0]}}
          onTouchEnd={e=>{
            if(!start.current)return;
            const dx=e.changedTouches[0].clientX-start.current.clientX;
            const dy=e.changedTouches[0].clientY-start.current.clientY;
            if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));
            start.current=null;
          }} />
        <a href="#contact" onClick={()=>viewer.current.close()}>{t('hero.cta_project')} ↗</a>
        <p>{group[locale].brief} {group[locale].solution}</p>
      </article>
    </dialog>
  </>
}
