(function () {
  var I18N = window.I18N || {}, EN = window.I18N_EN_MSG || {};

  // ---- language switch ----
  var nodes = document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-ph]');
  nodes.forEach(function (el) {
    if (el.dataset.i18n) el.dataset.en = el.textContent;
    if (el.dataset.i18nHtml) el.dataset.en = el.innerHTML;
    if (el.dataset.i18nPh) el.dataset.enPh = el.placeholder;
  });
  var lang = 'en';
  function t(key) { return (I18N[lang] && I18N[lang][key]) || EN[key] || key; }
  function setLang(l) {
    lang = I18N[l] ? l : 'en';
    document.documentElement.lang = lang;
    var d = I18N[lang] || {};
    nodes.forEach(function (el) {
      if (el.dataset.i18n) el.textContent = d[el.dataset.i18n] || el.dataset.en;
      if (el.dataset.i18nHtml) el.innerHTML = d[el.dataset.i18nHtml] || el.dataset.en;
      if (el.dataset.i18nPh) el.placeholder = d[el.dataset.i18nPh] || el.dataset.enPh;
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  setLang(saved || (nav === 'uk' ? 'uk' : nav === 'ru' ? 'ru' : 'en'));
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });

  // ---- mobile menu ----
  var menuBtn = document.querySelector('.menu-btn'), menu = document.getElementById('mobileMenu');
  function closeMenu() { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  // ---- YouTube loads only when pressed ----
  document.querySelectorAll('.media[data-yt]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.yt + '?autoplay=1&rel=0';
      f.title = btn.getAttribute('aria-label');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      btn.replaceChildren(f);
      btn.style.cursor = 'default';
    }, { once: true });
  });

  // ---- project filter ----
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      document.querySelectorAll('.work').forEach(function (w) {
        w.hidden = !(f === 'all' || w.dataset.cat === f);
      });
    });
  });

  // ---- "Order" buttons fill the form ----
  var form = document.getElementById('quoteForm');
  document.querySelectorAll('[data-order]').forEach(function (a) {
    a.addEventListener('click', function () {
      form.service.value = a.dataset.order;
      if (a.dataset.order === 'game') form.budget.selectedIndex = 2; // $100 – $300
      setTimeout(function () { form.task.focus({ preventScroll: true }); }, 500);
    });
  });

  // ---- copy helper ----
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); } finally { ta.remove(); }
    });
  }

  // ---- quote form: build request, copy it, open Telegram ----
  var msg = document.getElementById('formMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var task = form.task.value.trim();
    if (task.length < 5) {
      msg.textContent = t('msg.empty'); msg.className = 'form-msg err'; form.task.focus(); return;
    }
    function sel(s) { return s.options[s.selectedIndex].text; }
    var contact = form.contact.value.trim();
    var text = t('req.head') + '\n' +
      '• ' + t('req.service') + ': ' + sel(form.service) + '\n' +
      '• ' + t('req.budget') + ': ' + sel(form.budget) + '\n' +
      '• ' + t('req.deadline') + ': ' + sel(form.deadline) + '\n' +
      (contact ? '• ' + t('req.contact') + ': ' + contact + '\n' : '') +
      '• ' + t('req.task') + ': ' + task;
    // copy first (needs the click), then open Telegram
    copy(text).then(function () {
      msg.textContent = t('msg.copied'); msg.className = 'form-msg';
    }, function () {
      msg.textContent = t('msg.nocopy'); msg.className = 'form-msg err';
    });
    var win = window.open('https://t.me/Monstor_ebett', '_blank', 'noopener');
    if (!win) setTimeout(function () { location.href = 'https://t.me/Monstor_ebett'; }, 300);
  });

  // ---- Discord username copy ----
  var dMsg = document.getElementById('discordMsg');
  document.getElementById('copyDiscord').addEventListener('click', function () {
    copy('monstorgrozny').then(function () { dMsg.textContent = t('msg.discord'); },
      function () { dMsg.textContent = t('msg.discord2'); });
  });

  // ---- reveal on scroll ----
  var els = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }
})();
