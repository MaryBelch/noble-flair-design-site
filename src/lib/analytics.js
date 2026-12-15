const ID = 'G-VT5WGL0CV0';
const IS_DEV = import.meta.env.DEV;
let enabled = false;
let initialized = false;

export function setAnalytics(allow) {
  if (IS_DEV || location.hostname !== 'marybelch.github.io') return;
  enabled = allow;
  window['ga-disable-' + ID] = !allow;
  if (!allow || initialized) return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', ID, {
    allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: 'none', cookie_path: import.meta.env.BASE_URL,
    cookie_prefix: 'nfd',
  });
  const js = document.createElement('script');
  js.async = true;
  js.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(js);

}

export function trackEvent(category, action, label) {
  if (IS_DEV) {
    console.log('[Analytics] ' + category + ' / ' + action + (label ? ' / ' + label : ''));
  } else if (enabled) {
    window.gtag('event', action, { category, label, send_to: ID });
  }
}

export function trackPageView(section) {
  if (IS_DEV) console.log('[Analytics] PageView: ' + (section || 'home'));
  else if (enabled) window.gtag('event', 'page_view', {page_path: section, send_to: ID});
}
