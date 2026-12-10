// Apply saved theme/language before first paint to avoid a flash.
// Loaded synchronously in <head>.
(function () {
  var d = document.documentElement;

  // Storage can throw (e.g. cookies/site data blocked): never let that break the page
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function valid(lang) {
    lang = String(lang || '').toLowerCase();
    return lang === 'es' || lang === 'en' ? lang : null;
  }
  // Browser language: first of the user's preferred languages that we support
  function browserLang() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = valid(String(list[i]).slice(0, 2));
      if (code) return code;
    }
    return 'en';
  }

  var params = new URLSearchParams(location.search);
  var theme = read('theme');
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  var lang = valid(params.get('lang')) || valid(read('lang')) || browserLang();

  d.setAttribute('data-theme', theme);
  d.setAttribute('data-lang', lang);
  d.setAttribute('lang', lang);
})();
