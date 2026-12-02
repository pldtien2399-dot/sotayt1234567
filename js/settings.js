(function () {
  window.SB_SETTINGS_KEY = 'sb_settings';

  const VALID_THEMES = ['light', 'dark', 'system'];
  const VALID_FONT_SIZES = ['small', 'default', 'large'];
  const VALID_PAGE_WIDTHS = ['standard', 'wide'];
  const VALID_SIDEBARS = ['expanded', 'collapsed'];

  const defaults = {
    fontSize: 'default',
    pageWidth: 'standard',
    theme: 'system',
    sidebar: 'expanded',
    expandedNodes: {}
  };

  function sanitize(raw) {
    const data = raw && typeof raw === 'object' ? raw : {};
    return {
      fontSize: VALID_FONT_SIZES.includes(data.fontSize) ? data.fontSize : defaults.fontSize,
      pageWidth: VALID_PAGE_WIDTHS.includes(data.pageWidth) ? data.pageWidth : defaults.pageWidth,
      theme: VALID_THEMES.includes(data.theme) ? data.theme : defaults.theme,
      sidebar: VALID_SIDEBARS.includes(data.sidebar) ? data.sidebar : defaults.sidebar,
      expandedNodes:
        data.expandedNodes && typeof data.expandedNodes === 'object' && !Array.isArray(data.expandedNodes)
          ? { ...data.expandedNodes }
          : {}
    };
  }

  function load() {
    try {
      return sanitize(JSON.parse(localStorage.getItem(window.SB_SETTINGS_KEY) || '{}'));
    } catch (_) {
      return sanitize({});
    }
  }

  function save(patch) {
    const next = sanitize({ ...load(), ...(patch || {}) });
    try {
      localStorage.setItem(window.SB_SETTINGS_KEY, JSON.stringify(next));
    } catch (_) {}
    return next;
  }

  function isDark(theme) {
    const mode = VALID_THEMES.includes(theme) ? theme : load().theme;
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function applyTheme(theme) {
    const mode = VALID_THEMES.includes(theme) ? theme : load().theme;
    const dark = isDark(mode);
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    root.dataset.theme = mode;
    return dark;
  }

  window.SBSettings = { load, save, defaults, isDark, applyTheme };

  // Áp dụng sớm ngay khi load script trong <head> để tránh chớp trắng (FOUC)
  const initial = load();
  applyTheme(initial.theme);
  document.documentElement.dataset.fontSize = initial.fontSize;
  document.documentElement.dataset.pageWidth = initial.pageWidth;
})();
