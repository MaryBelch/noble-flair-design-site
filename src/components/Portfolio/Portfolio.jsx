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

export function ProjectGrid({ items, featured = false }) {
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
  return <>
    <div className={featured ? 'nfd-feature' : 'nfd-grid'}>
      {items.map((p,i) => (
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
      ))}
    </div>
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
      {['all','printing','presentations','banners','websites'].map(cat =>
        <button key={cat} id={'portfolio-tab-'+cat} aria-pressed={filter===cat}
          onClick={() => {setFilter(cat);trackEvent('interaction','filter',cat)}}>{t('portfolio.'+cat)}</button>)}
    </div>
    <ProjectGrid key={filter} items={portfolio.filter(p => filter==='all'||p.category===filter)} />
  </section>;
}
