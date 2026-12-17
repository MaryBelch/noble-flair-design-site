import { useTranslation } from '../../context/I18nContext';
import { ProjectGrid } from '../Portfolio/Portfolio';
import projects from '../../data/portfolio.json';
import Button from '../UI/Button';
import './Hero.css';

const copy = {
  uk: ['Ваш бренд','у друці й онлайн','Створюємо візитки, меню та фотокниги. Оформлюємо презентації, рекламу й сайти в єдиному стилі.','Дивитися роботи'],
  ru: ['Ваш бренд','в печати и онлайн','Создаём визитки, меню и фотокниги. Оформляем презентации, рекламу и сайты в едином стиле.','Смотреть работы'],
  en: ['Your brand','in print and online','We design business cards, menus and photo books. We bring the same visual identity to presentations, campaigns and websites.','Explore projects']
};

export default function Hero() {
  const { t,locale } = useTranslation();
  const [title,accent,desc,cta] = copy[locale];
  return <section id="hero" className="nfd-hero">
    <div className="container">
      <div>
        <small className="nfd-kicker">Noble Flair Design</small>
        <h1>{title} <em>{accent}</em></h1>
        <p>{desc}</p>
        <div className="nfd-actions">
          <Button variant="gold" href="#contact">{t('hero.cta_project')}</Button>
          <Button variant="outline" href="#portfolio">{cta} ↓</Button>
        </div>
      </div>
      <ProjectGrid items={[projects.find(p => p.id === 'luma')]} featured />
    </div>
  </section>;
}
