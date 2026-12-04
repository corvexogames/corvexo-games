/* site languages: English lives in the HTML, the rest load from assets/i18n/<code>.json */
(() => {
  const LANGS = ['en', 'ru', 'es', 'pt', 'de', 'fr'];
  const MAIL = 'corvexogames@gmail.com';
  const root = document.documentElement;
  const select = document.querySelector('.lang select');
  const code = document.querySelector('.lang-code');
  const metaDesc = document.querySelector('meta[name="description"]');

  /* the page as written is the English dictionary */
  const en = {
    'meta.title': document.title,
    'meta.description': metaDesc?.content || '',
    'order.mail': "Hi Corvexo team!\n\nMy idea in a few words:\n\nWhat I need (a full game / a game for my business / a quick trial version / game testing / launch and support):\n\nRough budget:\n\nWhen I'd like it ready:\n",
  };
  document.querySelectorAll('[data-i18n]').forEach((el) => { en[el.dataset.i18n] = el.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { en[el.dataset.i18nHtml] = el.innerHTML; });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => { en[el.dataset.i18nLabel] = el.dataset.label; });

  const cache = { en };
  const load = (lang) => cache[lang] || (cache[lang] = fetch(`assets/i18n/${lang}.json`).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }));

  function pick() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch {}
    const wanted = [fromUrl, saved, ...(navigator.languages || [navigator.language])];
    for (const l of wanted) {
      const c = (l || '').toLowerCase().split('-')[0];
      if (LANGS.includes(c)) return c;
    }
    return 'en';
  }

  function apply(lang, dict) {
    const t = (k) => dict[k] ?? en[k];
    root.lang = lang;
    document.title = t('meta.title');
    if (metaDesc) metaDesc.content = t('meta.description');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => { el.dataset.label = t(el.dataset.i18nLabel); });
    document.querySelectorAll('[data-i18n-mail]').forEach((el) => {
      el.href = `mailto:${MAIL}?subject=${encodeURIComponent('Game order')}&body=${encodeURIComponent(t(el.dataset.i18nMail))}`;
    });
    /* the journey rail is built from the section labels */
    const stages = [...document.body.querySelectorAll('[data-stage]')];
    document.querySelectorAll('.rail a').forEach((a, i) => {
      const label = stages[i]?.dataset.label;
      if (!label) return;
      const span = a.querySelector('span');
      if (span) span.textContent = label;
      a.setAttribute('aria-label', label);
    });
    if (select) select.value = lang;
    if (code) code.textContent = lang.toUpperCase();
    /* longer or shorter text moves the sections: let the scroll stops re-measure */
    dispatchEvent(new Event('resize'));
  }

  let current = 'en';
  async function setLang(lang, remember) {
    if (!LANGS.includes(lang)) lang = 'en';
    current = lang;
    if (remember) { try { localStorage.setItem('lang', lang); } catch {} }
    const wanted = lang;
    let dict = en;
    try { dict = await load(lang); } catch { lang = 'en'; }
    /* a newer choice may have come in while this one was loading */
    if (wanted === current) apply(lang, dict);
  }

  select?.addEventListener('change', () => setLang(select.value, true));
  /* the rail is built by the main script, which runs right after this one */
  setLang(pick(), false);
  addEventListener('DOMContentLoaded', () => setLang(current, false), { once: true });
})();
