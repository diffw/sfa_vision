/* sfa.vision: Google Analytics 4 (property "sfa.vision", account "See From Afar Vision").
 *
 * Follows the Bible 2460 analytics spec (specs/s2-analytics-privacy.md):
 * - Counts only on https://sfa.vision. Anywhere else (a local copy, a preview) it
 *   stays off unless the address has ?ga_debug=1: then hits go to GA's DebugView
 *   only (a "developer traffic" filter keeps them out of the reports).
 * - Visitors in Europe (EU/EEA, UK, Switzerland) are asked first: a one-line banner
 *   at the bottom, and nothing is loaded from Google until they press Accept. The
 *   site has no server that knows a visitor's country, so the device's time zone
 *   decides: any European time zone gets the banner, and so does an unknown one.
 *   As a second net, Google's own consent mode treats those countries as "not
 *   agreed" (no cookies) whatever the time zone says.
 * - The choice is kept for 12 months in localStorage "sfa-consent". The footer's
 *   "Cookies" button (Europe only) takes it back: cookies gone, banner back.
 * - No ads features, no Google signals, nothing that names a visitor.
 *
 * What it sends:
 *   page_view        on load, and when the language changes in place (the address
 *                    changes too); every event carries content_language, the
 *                    language on screen
 *   language_change  language picked in the menu        previous_language
 *   get_app_click    an app's button                    app_name, link_type
 *   contact_click    the "Get in touch" e-mail link
 *
 * For testing: ?ga_debug=1 turns it on anywhere; ?ga_region=eu or ?ga_region=other
 * (only together with ga_debug) pretends to be in or out of Europe.
 */
(function () {
  'use strict';

  var ID = 'G-GS4P7ETSY0';
  var KEY = 'sfa-consent';
  var KEEP_MS = 365 * 24 * 60 * 60 * 1000;
  // EU 27, Iceland, Liechtenstein, Norway, UK, Switzerland: the consent-mode safety net.
  var CONSENT_COUNTRIES = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
    'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];

  var root = document.documentElement;
  var query = location.search;
  var debug = /[?&]ga_debug=1(&|$)/.test(query);
  if (location.hostname !== 'sfa.vision' && !debug) return;

  function europe() {
    var forced = debug && (query.match(/[?&]ga_region=(eu|other)(&|$)/) || [])[1];
    if (forced) return forced === 'eu';
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (!tz) return true;
    return /^(Europe\/|Arctic\/Longyearbyen$|Atlantic\/(Azores|Madeira|Canary|Reykjavik|Faroe|Faeroe)$|Asia\/(Nicosia|Famagusta)$)/.test(tz) ||
      // France's overseas regions are in the EU
      /^(America\/(Guadeloupe|Martinique|Cayenne|St_Barthelemy|Marigot)|Indian\/(Reunion|Mayotte))$/.test(tz) ||
      /^(GB|GB-Eire|Eire|Iceland|Poland|Portugal|WET|CET|MET|EET)$/.test(tz);
  }

  function agreed() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return !!(v && v.v === 'granted' && Date.now() - v.t < KEEP_MS);
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------ Google tag
  var on = false;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (on) return;
    on = true;
    window['ga-disable-' + ID] = false;
    // Ads storage is off everywhere; analytics is on except in the consent countries.
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: CONSENT_COUNTRIES });
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    // Asked and agreed: that overrides the country default.
    if (inEurope) gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    // The page view is sent below, by hand, so it carries the page language too.
    gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    send('page_view', { page_location: location.href, page_title: document.title });
  }

  function stop() {
    if (on) {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      window['ga-disable-' + ID] = true;
      on = false;
    }
    // Google's cookies: _ga and _ga_<id>, set on sfa.vision and .sfa.vision
    var host = location.hostname;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      [host, '.' + host].forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + d;
      });
      document.cookie = name + '=; Max-Age=0; path=/';
    });
  }

  // Every event carries the page language. (The Google tag no longer copies values
  // given to gtag('set') or 'config' onto events, so each event gets them itself.)
  function send(name, params) {
    if (!on) return;
    var p = { content_language: root.lang };
    for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k];
    if (debug) p.debug_mode = true; // only when testing: any value, even false, turns DebugView on
    gtag('event', name, p);
  }

  // ------------------------------------------------------------ the banner (Europe only)
  var inEurope = europe();
  var banner = document.querySelector('.consent');
  var cookiesBtn = document.querySelector('.footer-cookies');

  function showBanner(show) {
    if (!banner) return;
    banner.hidden = !show;
    // keep the end of the page clear of it
    document.body.style.paddingBottom = show ? banner.offsetHeight + 'px' : '';
  }

  if (inEurope) {
    if (cookiesBtn) cookiesBtn.hidden = false;
    if (agreed()) start(); else showBanner(true);
    if (banner) {
      banner.querySelector('.consent-ok').addEventListener('click', function () {
        try { localStorage.setItem(KEY, JSON.stringify({ v: 'granted', t: Date.now() })); } catch (e) {}
        showBanner(false);
        start();
      });
    }
    if (cookiesBtn) {
      cookiesBtn.addEventListener('click', function () {
        try { localStorage.removeItem(KEY); } catch (e) {}
        stop();
        showBanner(true);
        var ok = banner && banner.querySelector('.consent-ok');
        if (ok) ok.focus();
      });
    }
    // the banner's height changes with the language and the window
    window.addEventListener('resize', function () { if (banner && !banner.hidden) showBanner(true); });
  } else {
    start();
  }

  // ------------------------------------------------------------ events
  // i18n.js tells when the language on screen changes (menu, or Back/Forward).
  document.addEventListener('sfa:lang', function (e) {
    var d = e.detail || {};
    if (banner && !banner.hidden) showBanner(true);
    if (!on) return;
    if (d.how === 'menu') send('language_change', { previous_language: d.from });
    send('page_view', { page_location: location.href, page_title: document.title });
  });

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (/^mailto:/i.test(href)) { send('contact_click'); return; }
    var card = a.closest('.product');
    if (card && a.classList.contains('btn')) {
      var h = card.querySelector('h2');
      send('get_app_click', {
        app_name: h ? h.textContent.trim() : '',
        link_type: /apps\.apple\.com/.test(href) ? 'app_store' : 'website'
      });
    }
  });
})();
