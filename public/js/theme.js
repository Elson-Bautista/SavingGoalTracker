// Theme management — runs on every page
(function () {
  const saved = localStorage.getItem('sgt_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sgt_theme', theme);
    const toggle = document.getElementById('theme-toggle');
    const label = document.getElementById('theme-label');
    if (toggle) toggle.classList.toggle('active', theme === 'dark');
    if (label) label.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(saved);
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    }
  });
})();
