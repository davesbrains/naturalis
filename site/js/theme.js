// Theme switching: System, The Illuminated Manuscript (light), The Midnight
// Observatory (dark). The choice persists in localStorage; "System" follows the
// operating-system preference live. Instruments are styled by CSS tokens, so they
// re-colour without redrawing; `naturalis:theme` is dispatched for any canvas use.
const KEY = 'naturalis-theme';
const media = matchMedia('(prefers-color-scheme: dark)');
const read = () => { try { return localStorage.getItem(KEY) || 'system'; } catch { return 'system'; } };

function apply(pref) {
  const theme = pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-theme-pref', pref);
  document.dispatchEvent(new CustomEvent('naturalis:theme', { detail: { theme, pref } }));
}

const select = document.getElementById('theme-select');
if (select) {
  select.value = read();
  select.addEventListener('change', () => {
    try { localStorage.setItem(KEY, select.value); } catch { /* not persisted */ }
    apply(select.value);
  });
}
media.addEventListener('change', () => { if (read() === 'system') apply('system'); });
