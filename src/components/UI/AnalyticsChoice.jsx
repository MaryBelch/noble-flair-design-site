import { useEffect, useState } from 'react';
import { useTranslation } from '../../context/I18nContext';
import { setAnalytics } from '../../lib/analytics';
import './AnalyticsChoice.css';

const key = 'nfd:analytics-v1';
const text = {
  uk: ['Дозволити Google Analytics використовувати файли cookie для підрахунку переглядів і переходів за посиланнями? Вибір можна змінити внизу сторінки.', 'Дозволити', 'Відхилити', 'Докладніше'],
  ru: ['Разрешить Google Analytics использовать файлы cookie для подсчёта просмотров и переходов по ссылкам? Выбор можно изменить внизу страницы.', 'Разрешить', 'Отклонить', 'Подробнее'],
  en: ['Allow Google Analytics cookies to count page views and link clicks? You can change your choice in the footer.', 'Allow', 'Decline', 'Learn more'],
};
export default function AnalyticsChoice() {
  const {locale, loading} = useTranslation();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (loading) return;
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* optional storage */ }
    setShow(!saved);
    setAnalytics(saved === 'yes');
    const open = () => setShow(true);
    window.addEventListener('nfd:privacy', open);
    return () => window.removeEventListener('nfd:privacy', open);
  }, [loading]);
  const choose = allow => {
    try { localStorage.setItem(key, allow ? 'yes' : 'no'); } catch { /* session only */ }
    setAnalytics(allow);
    setShow(false);
  };
  if (!show) return null;
  const [message, yes, no, more] = text[locale];
  return <aside className="analytics-choice" aria-label="Google Analytics">
    <p>{message} <a href={'https://policies.google.com/technologies/partner-sites?hl=' + locale} target="_blank" rel="noreferrer">{more}</a></p>
    <button onClick={() => choose(false)}>{no}</button>
    <button onClick={() => choose(true)}>{yes}</button>
  </aside>;
}
