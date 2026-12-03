const root = document.documentElement;
const toggle = document.getElementById('theme');
function apply(theme) {
  root.dataset.theme = theme;
  if (!toggle) return;
  const light = theme === 'light';
  toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  toggle.querySelector('use').setAttribute('href', '/assets/icons.svg#' + (light ? 'moon' : 'sun'));
}
let saved;
try { saved = localStorage.getItem('webworth.theme'); } catch {}
apply(saved === 'light' ? 'light' : 'dark');
toggle?.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  apply(next);
  try { localStorage.setItem('webworth.theme', next); } catch {}
});

const sampleButtons = [...document.querySelectorAll('[data-sample]')];
const sampleDescriptions = {
  coverage: 'Synthetic HTML demonstrates the report layout.',
  groups: 'Search visibility, accessibility, delivery, navigation and visible technology.'
};
sampleButtons.forEach(button => button.addEventListener('click', () => {
  sampleButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.getElementById('sample-detail').textContent = sampleDescriptions[button.dataset.sample];
}));
