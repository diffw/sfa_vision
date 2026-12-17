/* Languages for sfa.vision.
 *
 * The page is written in English. The language to show is picked in <head>
 * before the page draws (a ?lang= link, then the visitor's last choice, then
 * the browser's languages) and written to <html lang>. This file swaps in the
 * words for that language and runs the menus: a language menu and a light/dark
 * menu, each shown twice (above the logo, and in the bar that slides down once
 * the logo has scrolled away). The light/dark choice, like the language, is
 * first picked in <head>; it is kept as data-theme on <html>, which styles.css
 * reads (no data-theme: follow the system).
 *
 * Elements marked data-i18n take their text from the table below; data-i18n-alt
 * sets an image's alt text, data-i18n-aria a label read out by screen readers.
 * English is read from the page itself, so English copy lives only in the HTML.
 *
 * Each language also has a page of its own, already written in that language
 * (sfa.vision/zh-hans/, /ja/ ...), made by tools/build.mjs so that search engines
 * and AI crawlers, which mostly don't run scripts, can read every language.
 * Those pages carry the English words in <script id="i18n-en">. The language
 * menu is a list of real links to them; picking one swaps the words in place
 * and moves the address to that language's page, without reloading.
 */
(function () {
  'use strict';

  var KEY = 'sfa-lang';
  var LANGS = [
    { code: 'en', name: 'English' },
    { code: 'zh-Hans', name: '简体中文' },
    { code: 'zh-Hant', name: '繁體中文' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'de', name: 'Deutsch' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'it', name: 'Italiano' }
  ];

  // Intro lines and the Light / Dark / System words come from the design canvas. Bible Tracker and MyBoaty subtitles
  // are each app's App Store subtitle in that language.
  var T = {
    'zh-Hans': {
      'lang': '语言',
      'tag': '为在基督里的生命，打造工具。',
      'intro': 'See from Afar 是一间一人工作室，设计并开发帮助基督徒更深入、更丰盛地活出信仰的工具。',
      'loc': '坐标：美国德州达拉斯。',
      'touch': '联系我们。',
      'logo': '切换 SFA.Vision 的字体',
      'bt.sub': '圣经阅读进度、专注计时',
      'bt.desc': '一卷一卷读圣经：选一卷书，定好进度，读完一章勾一章。',
      'bt.btn': '了解 Bible Tracker',
      'bt.icon': 'Bible Tracker 应用图标',
      'bt.shot': 'iPhone 上的 Bible Tracker，显示创世记和约书亚记的阅读进度',
      'b2460.sub': '每日经文与灵修',
      'b2460.desc': '一次一节经文，在主屏幕上、每日灵修中、祷告里，与神相遇。',
      'b2460.btn': '了解 Bible 2460',
      'b2460.icon': 'Bible 2460 应用图标',
      'b2460.shot': 'iPhone 上的 Bible 2460，显示每日经文',
      'mb.sub': '陪孩子认识耶稣',
      'mb.desc': '温柔讲述的圣经故事，孩子会在故事里听到自己的名字，最后以一节经文和一段祷告结束。',
      'mb.btn': '了解 MyBoaty',
      'mb.icon': 'MyBoaty 应用图标',
      'mb.shot': 'iPhone 上的 MyBoaty',
      'soon': '即将推出…',
      'theme': '主题',
      'light': '浅色',
      'dark': '深色',
      'system': '跟随系统',
      'cookie.text': '我们使用 Cookie 来了解网站的使用情况。',
      'cookie.more': '了解更多',
      'cookie.ok': '接受',
      'privacy': '隐私政策',
      'cookies': 'Cookie'
    },
    'zh-Hant': {
      'lang': '語言',
      'tag': '為在基督裡的生命，打造工具。',
      'intro': 'See from Afar 是一間一人工作室，設計並開發幫助基督徒更深入、更豐盛地活出信仰的工具。',
      'loc': '坐標：美國德州達拉斯。',
      'touch': '聯絡我們。',
      'logo': '切換 SFA.Vision 的字體',
      'bt.sub': '聖經閱讀進度、專注計時',
      'bt.desc': '一卷一卷讀聖經：選一卷書，定好進度，讀完一章勾一章。',
      'bt.btn': '了解 Bible Tracker',
      'bt.icon': 'Bible Tracker App 圖示',
      'bt.shot': 'iPhone 上的 Bible Tracker，顯示創世記和約書亞記的閱讀進度',
      'b2460.sub': '每日經文與靈修',
      'b2460.desc': '一次一節經文，在主畫面上、每日靈修中、禱告裡，與神相遇。',
      'b2460.btn': '了解 Bible 2460',
      'b2460.icon': 'Bible 2460 App 圖示',
      'b2460.shot': 'iPhone 上的 Bible 2460，顯示每日經文',
      'mb.sub': '陪孩子認識耶穌',
      'mb.desc': '溫柔講述的聖經故事，孩子會在故事裡聽到自己的名字，最後以一節經文和一段禱告結束。',
      'mb.btn': '了解 MyBoaty',
      'mb.icon': 'MyBoaty App 圖示',
      'mb.shot': 'iPhone 上的 MyBoaty',
      'soon': '即將推出…',
      'theme': '主題',
      'light': '淺色',
      'dark': '深色',
      'system': '跟隨系統',
      'cookie.text': '我們使用 Cookie 來了解網站的使用情況。',
      'cookie.more': '了解更多',
      'cookie.ok': '接受',
      'privacy': '隱私權政策',
      'cookies': 'Cookie'
    },
    'ja': {
      'lang': '言語',
      'tag': 'キリストにある歩みのための道具を。',
      'intro': 'See from Afar は、クリスチャンが信仰をより深く、より豊かに生きるためのツールをデザイン・開発する、ひとりのスタジオです。',
      'loc': '拠点：アメリカ・テキサス州ダラス。',
      'touch': 'お問い合わせ',
      'logo': 'SFA.Vision の書体を変える',
      'bt.sub': '毎日読む習慣と集中タイマー',
      'bt.desc': '聖書を一巻ずつ通読。読む書を選び、ペースを決めて、読み終えた章にチェックを入れていきます。',
      'bt.btn': 'Bible Tracker を見る',
      'bt.icon': 'Bible Tracker のアプリアイコン',
      'bt.shot': '創世記とヨシュア記の読み進み具合を表示した iPhone の Bible Tracker',
      'b2460.sub': '毎日のみことばとデボーション',
      'b2460.desc': '一節ずつ、みことばを通して神さまと出会う。ホーム画面で、毎日のデボーションで、そして祈りの中で。',
      'b2460.btn': 'Bible 2460 を見る',
      'b2460.icon': 'Bible 2460 のアプリアイコン',
      'b2460.shot': '今日のみことばを表示した iPhone の Bible 2460',
      'mb.sub': '親子でイエスさまを知る',
      'mb.desc': 'お子さまの名前が登場する、やさしい語りの聖書のお話。最後はみことばとお祈りで締めくくります。',
      'mb.btn': 'MyBoaty を見る',
      'mb.icon': 'MyBoaty のアプリアイコン',
      'mb.shot': 'iPhone の MyBoaty',
      'soon': '近日公開…',
      'theme': 'テーマ',
      'light': 'ライト',
      'dark': 'ダーク',
      'system': 'システムに合わせる',
      'cookie.text': 'サイトの利用状況を把握するために Cookie を使用しています。',
      'cookie.more': '詳しく見る',
      'cookie.ok': '同意する',
      'privacy': 'プライバシーポリシー',
      'cookies': 'Cookie'
    },
    'ko': {
      'lang': '언어',
      'tag': '그리스도 안의 삶을 위한 도구를 만듭니다.',
      'intro': 'See from Afar는 그리스도인이 믿음을 더 깊고 풍성하게 살아가도록 돕는 도구를 디자인하고 개발하는 1인 스튜디오입니다.',
      'loc': '미국 텍사스주 댈러스에 있습니다.',
      'touch': '문의하기',
      'logo': 'SFA.Vision 서체 바꾸기',
      'bt.sub': '말씀 읽는 습관 & 집중 타이머',
      'bt.desc': '성경을 한 권씩 읽어요. 읽을 책을 고르고, 속도를 정하고, 다 읽은 장을 체크하세요.',
      'bt.btn': 'Bible Tracker 살펴보기',
      'bt.icon': 'Bible Tracker 앱 아이콘',
      'bt.shot': '창세기와 여호수아의 읽기 진도를 보여 주는 iPhone 속 Bible Tracker',
      'b2460.sub': '매일 말씀 & 묵상',
      'b2460.desc': '한 구절씩 말씀으로 하나님을 만나요. 홈 화면에서, 매일의 묵상에서, 그리고 기도 가운데.',
      'b2460.btn': 'Bible 2460 살펴보기',
      'b2460.icon': 'Bible 2460 앱 아이콘',
      'b2460.shot': '오늘의 말씀을 보여 주는 iPhone 속 Bible 2460',
      'mb.sub': '아이와 함께 예수님을 알아가요',
      'mb.desc': '아이 이름을 불러 주며 다정하게 들려주는 성경 이야기. 마지막은 말씀 한 구절과 기도로 마무리해요.',
      'mb.btn': 'MyBoaty 살펴보기',
      'mb.icon': 'MyBoaty 앱 아이콘',
      'mb.shot': 'iPhone 속 MyBoaty',
      'soon': '출시 예정…',
      'theme': '테마',
      'light': '라이트',
      'dark': '다크',
      'system': '시스템 설정',
      'cookie.text': '사이트 이용 현황을 파악하기 위해 쿠키를 사용합니다.',
      'cookie.more': '자세히 보기',
      'cookie.ok': '동의',
      'privacy': '개인정보처리방침',
      'cookies': '쿠키'
    },
    'de': {
      'lang': 'Sprache',
      'tag': 'Werkzeuge für ein Leben in Christus.',
      'intro': 'See from Afar ist ein Ein-Personen-Studio, das Werkzeuge gestaltet und entwickelt, die Christen helfen, ihren Glauben tiefer und erfüllter zu leben.',
      'loc': 'Mit Sitz in Dallas, Texas.',
      'meta': 'See from Afar ist ein Ein-Personen-Studio in Dallas, Texas. Es entwickelt Werkzeuge, die Christen helfen, ihren Glauben tiefer und erfüllter zu leben.',
      'touch': 'Kontakt aufnehmen.',
      'logo': 'Schrift von SFA.Vision wechseln',
      'bt.sub': 'Bibellese & Fokus-Timer',
      'bt.desc': 'Die Bibel Buch für Buch lesen: Buch wählen, Tempo festlegen und jedes Kapitel abhaken.',
      'bt.btn': 'Bible Tracker entdecken',
      'bt.icon': 'App-Symbol von Bible Tracker',
      'bt.shot': 'Bible Tracker auf dem iPhone mit dem Lesefortschritt in Genesis und Josua',
      'b2460.sub': 'Tagesvers & Andacht',
      'b2460.desc': 'Gott in der Schrift begegnen, Vers für Vers: auf dem Home-Bildschirm, in der täglichen Andacht und im Gebet.',
      'b2460.btn': 'Bible 2460 entdecken',
      'b2460.icon': 'App-Symbol von Bible 2460',
      'b2460.shot': 'Bible 2460 auf dem iPhone mit dem Vers des Tages',
      'mb.sub': 'Mit Kindern Jesus kennenlernen',
      'mb.desc': 'Behutsam erzählte Bibelgeschichten, in denen Kinder ihren eigenen Namen hören – mit einem Bibelvers und einem Gebet zum Schluss.',
      'mb.btn': 'MyBoaty entdecken',
      'mb.icon': 'App-Symbol von MyBoaty',
      'mb.shot': 'MyBoaty auf dem iPhone',
      'soon': 'Bald verfügbar…',
      'theme': 'Design',
      'light': 'Hell',
      'dark': 'Dunkel',
      'system': 'System',
      'cookie.text': 'Wir verwenden Cookies, um zu verstehen, wie diese Website genutzt wird.',
      'cookie.more': 'Mehr erfahren',
      'cookie.ok': 'Akzeptieren',
      'privacy': 'Datenschutz',
      'cookies': 'Cookies'
    },
    'fr': {
      'lang': 'Langue',
      'tag': 'Des outils pour la vie en Christ.',
      'intro': 'See from Afar est un studio indépendant, tenu par une seule personne, qui conçoit et développe des outils pour aider les chrétiens à vivre leur foi plus profondément et plus pleinement.',
      'loc': 'Basé à Dallas, au Texas.',
      'meta': 'See from Afar, studio d’une seule personne à Dallas (Texas), conçoit des outils pour aider les chrétiens à vivre leur foi plus profondément et pleinement.',
      'touch': 'Nous contacter.',
      'logo': 'Changer la police de SFA.Vision',
      'bt.sub': 'Suivi de lecture & minuteur',
      'bt.desc': 'Lire la Bible un livre à la fois : choisir un livre, fixer son rythme et cocher chaque chapitre.',
      'bt.btn': 'Découvrir Bible Tracker',
      'bt.icon': 'Icône de l’app Bible Tracker',
      'bt.shot': 'Bible Tracker sur iPhone, avec la progression de lecture de la Genèse et de Josué',
      'b2460.sub': 'Verset du jour & méditation',
      'b2460.desc': 'Rencontrer Dieu dans l’Écriture, un verset à la fois : sur l’écran d’accueil, dans une méditation quotidienne et dans la prière.',
      'b2460.btn': 'Découvrir Bible 2460',
      'b2460.icon': 'Icône de l’app Bible 2460',
      'b2460.shot': 'Bible 2460 sur iPhone, avec le verset du jour',
      'mb.sub': 'Découvrir Jésus en famille',
      'mb.desc': 'Des histoires bibliques racontées avec douceur, où votre enfant entend son propre prénom, et qui se terminent par un verset et une prière.',
      'mb.btn': 'Découvrir MyBoaty',
      'mb.icon': 'Icône de l’app MyBoaty',
      'mb.shot': 'MyBoaty sur iPhone',
      'soon': 'Bientôt disponible…',
      'theme': 'Thème',
      'light': 'Clair',
      'dark': 'Sombre',
      'system': 'Système',
      'cookie.text': 'Nous utilisons des cookies pour comprendre comment ce site est utilisé.',
      'cookie.more': 'En savoir plus',
      'cookie.ok': 'Accepter',
      'privacy': 'Confidentialité',
      'cookies': 'Cookies'
    },
    'es': {
      'lang': 'Idioma',
      'tag': 'Herramientas para la vida en Cristo.',
      'intro': 'See from Afar es un estudio unipersonal que diseña y desarrolla herramientas para ayudar a los cristianos a vivir su fe de forma más profunda y plena.',
      'loc': 'Con sede en Dallas, Texas.',
      'meta': 'See from Afar es un estudio unipersonal de Dallas, Texas, que crea herramientas para ayudar a los cristianos a vivir su fe de forma más profunda y plena.',
      'touch': 'Contáctanos.',
      'logo': 'Cambiar la tipografía de SFA.Vision',
      'bt.sub': 'Hábito diario y temporizador',
      'bt.desc': 'Lee la Biblia un libro a la vez: elige un libro, define tu ritmo y marca cada capítulo leído.',
      'bt.btn': 'Explorar Bible Tracker',
      'bt.icon': 'Icono de la app Bible Tracker',
      'bt.shot': 'Bible Tracker en iPhone con el progreso de lectura de Génesis y Josué',
      'b2460.sub': 'Versículo diario y devocional',
      'b2460.desc': 'Encuentra a Dios en las Escrituras, un versículo a la vez: en tu pantalla de inicio, en un devocional diario y en la oración.',
      'b2460.btn': 'Explorar Bible 2460',
      'b2460.icon': 'Icono de la app Bible 2460',
      'b2460.shot': 'Bible 2460 en iPhone con el versículo del día',
      'mb.sub': 'Historias bíblicas en audio',
      'mb.desc': 'Historias bíblicas narradas con ternura, donde tus hijos escuchan su propio nombre, y que terminan con un versículo y una oración.',
      'mb.btn': 'Explorar MyBoaty',
      'mb.icon': 'Icono de la app MyBoaty',
      'mb.shot': 'MyBoaty en iPhone',
      'soon': 'Próximamente…',
      'theme': 'Tema',
      'light': 'Claro',
      'dark': 'Oscuro',
      'system': 'Sistema',
      'cookie.text': 'Usamos cookies para entender cómo se utiliza este sitio.',
      'cookie.more': 'Más información',
      'cookie.ok': 'Aceptar',
      'privacy': 'Privacidad',
      'cookies': 'Cookies'
    },
    'it': {
      'lang': 'Lingua',
      'tag': 'Strumenti per la vita in Cristo.',
      'intro': 'See from Afar è uno studio individuale che progetta e sviluppa strumenti per aiutare i cristiani a vivere la propria fede in modo più profondo e pieno.',
      'loc': 'Con sede a Dallas, in Texas.',
      'meta': 'See from Afar è uno studio individuale di Dallas, in Texas, che crea strumenti per aiutare i cristiani a vivere la fede in modo più profondo e pieno.',
      'touch': 'Contattaci.',
      'logo': 'Cambia il carattere di SFA.Vision',
      'bt.sub': 'Costanza e timer Focus',
      'bt.desc': 'Leggi la Bibbia un libro alla volta: scegli un libro, imposta il tuo ritmo e spunta ogni capitolo.',
      'bt.btn': 'Scopri Bible Tracker',
      'bt.icon': 'Icona dell’app Bible Tracker',
      'bt.shot': 'Bible Tracker su iPhone con i progressi di lettura di Genesi e Giosuè',
      'b2460.sub': 'Versetto del giorno e devozionale',
      'b2460.desc': 'Incontra Dio nella Scrittura, un versetto alla volta: nella schermata Home, in un devozionale quotidiano e nella preghiera.',
      'b2460.btn': 'Scopri Bible 2460',
      'b2460.icon': 'Icona dell’app Bible 2460',
      'b2460.shot': 'Bible 2460 su iPhone con il versetto del giorno',
      'mb.sub': 'Scopri Gesù con i tuoi bambini',
      'mb.desc': 'Storie bibliche narrate con dolcezza, in cui i tuoi bambini sentono il proprio nome, e che si chiudono con un versetto e una preghiera.',
      'mb.btn': 'Scopri MyBoaty',
      'mb.icon': 'Icona dell’app MyBoaty',
      'mb.shot': 'MyBoaty su iPhone',
      'soon': 'Prossimamente…',
      'theme': 'Tema',
      'light': 'Chiaro',
      'dark': 'Scuro',
      'system': 'Sistema',
      'cookie.text': 'Usiamo i cookie per capire come viene utilizzato questo sito.',
      'cookie.more': 'Scopri di più',
      'cookie.ok': 'Accetta',
      'privacy': 'Privacy',
      'cookies': 'Cookie'
    }
  };

  var root = document.documentElement;
  var codes = LANGS.map(function (l) { return l.code; });
  var nameOf = {};
  LANGS.forEach(function (l) { nameOf[l.code] = l.name; });

  // Each language's own page: English at the root, the others under their code.
  function pathOf(code) { return code === 'en' ? '/' : '/' + code.toLowerCase() + '/'; }
  function langOfPath(path) {
    var seg = String(path || '/').split('/')[1] || '';
    for (var i = 0; i < codes.length; i++) if (codes[i].toLowerCase() === seg.toLowerCase() && codes[i] !== 'en') return codes[i];
    return 'en';
  }
  // Only pages written for this (they have data-page-lang) move the address.
  var ownPage = root.hasAttribute('data-page-lang');

  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function tidy(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  // English: from <script id="i18n-en"> on the other languages' pages, otherwise
  // read once from the page itself before anything is changed.
  var EN = { 'lang': 'Language', 'theme': 'Theme', 'light': 'Light', 'dark': 'Dark', 'system': 'System' };
  var enJson = document.getElementById('i18n-en'), enOk = false;
  if (enJson) {
    try {
      var o = JSON.parse(enJson.textContent);
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) EN[k] = o[k];
      enOk = true;
    } catch (e) {}
  }
  if (!enOk) {
    each('[data-i18n]', function (el) { EN[el.getAttribute('data-i18n')] = tidy(el.textContent); });
    each('[data-i18n-alt]', function (el) { EN[el.getAttribute('data-i18n-alt')] = el.getAttribute('alt') || ''; });
    each('[data-i18n-aria]', function (el) { EN[el.getAttribute('data-i18n-aria')] = el.getAttribute('aria-label') || ''; });
  }

  // The tab title and the search description, made from the page's own words
  // (tools/build.mjs writes the same into each page's <head>).
  var BRAND = 'See From Afar Vision';
  var CJK = { 'zh-Hans': 1, 'zh-Hant': 1, 'ja': 1, 'ko': 0 };
  function titleOf(lang) { return BRAND + ' — ' + word(lang, 'tag').replace(/[.。．!！]+$/, ''); }
  // 'meta' is a shorter search description, for languages where intro + loc
  // runs past the ~160 characters search results show.
  function descOf(lang) {
    if (T[lang] && T[lang].meta) return T[lang].meta;
    return word(lang, 'intro') + (CJK[lang] ? '' : ' ') + word(lang, 'loc');
  }

  function word(lang, key) {
    var t = T[lang];
    return t && t[key] != null ? t[key] : EN[key];
  }

  // ------------------------------------------------------------ menus
  var THEME_KEY = 'sfa-theme';
  var THEMES = ['light', 'dark', 'system'];
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function themeNow() {
    var t = root.getAttribute('data-theme-choice');
    return THEMES.indexOf(t) >= 0 ? t : 'system';
  }

  var menus = [];
  each('[data-menu]', function (box) {
    var kind = box.getAttribute('data-menu') === 'theme' ? 'theme' : 'lang';
    var btn = box.querySelector('.pref-btn');
    var list = box.querySelector('.pref-menu');
    if (!btn || !list) return;
    var opts = kind === 'theme' ? THEMES : codes;
    var m = { kind: kind, box: box, btn: btn, list: list, opts: opts, items: [], texts: [] };
    opts.forEach(function (code) {
      // Languages are real links already in the page (/zh-hans/ and so on), so
      // search engines can follow them; the theme choices are buttons made here.
      var b = kind === 'lang' ? list.querySelector('.pref-item[hreflang="' + code + '"]') : null;
      if (!b) {
        var li = document.createElement('li');
        if (kind === 'lang') {
          b = document.createElement('a');
          b.href = pathOf(code);
          b.setAttribute('hreflang', code);
          b.lang = code;
          b.textContent = nameOf[code];
        } else {
          b = document.createElement('button');
          b.type = 'button';
          // the same sun / moon / screen drawing as on the button, a little smaller
          var label = document.createElement('span');
          label.className = 'pref-item-label';
          var ico = btn.querySelector('.ti-' + code + ' svg');
          if (ico) {
            ico = ico.cloneNode(true);
            ico.setAttribute('width', '16');
            ico.setAttribute('height', '16');
            label.appendChild(ico);
          }
          var text = document.createElement('span');
          label.appendChild(text);
          b.appendChild(label);
          m.texts.push(text);
        }
        b.className = 'pref-item';
        li.appendChild(b);
        list.appendChild(li);
      }
      b.addEventListener('click', function (e) {
        // A language opened in a new tab or window is left to the browser.
        if (kind === 'lang' && (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
        e.preventDefault();
        // Picked with the keyboard (Enter/Space, so no pointer): focus goes back to
        // the button. Picked with a tap or click: no focus ring left behind.
        var byKey = e.detail === 0;
        if (kind === 'theme') chooseTheme(code, m, byKey); else chooseLang(code, m, byKey);
      });
      m.items.push(b);
    });
    var items = m.items;
    btn.addEventListener('click', function () { m.list.hidden ? open(m, false) : close(m, false); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(m, true); }
    });
    list.addEventListener('keydown', function (e) {
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    });
    box.addEventListener('focusout', function (e) {
      if (!m.list.hidden && e.relatedTarget && !box.contains(e.relatedTarget)) close(m, false);
    });
    menus.push(m);
  });

  function current(m) { return m.kind === 'theme' ? themeNow() : root.lang; }

  function open(m, focusItem) {
    menus.forEach(function (o) { if (o !== m) close(o, false); });
    m.list.hidden = false;
    m.btn.setAttribute('aria-expanded', 'true');
    if (focusItem) (m.items[m.opts.indexOf(current(m))] || m.items[0]).focus();
  }

  function close(m, refocus) {
    if (m.list.hidden) return;
    m.list.hidden = true;
    m.btn.setAttribute('aria-expanded', 'false');
    if (refocus) m.btn.focus();
  }

  document.addEventListener('pointerdown', function (e) {
    menus.forEach(function (m) { if (!m.box.contains(e.target)) close(m, false); });
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus.forEach(function (m) { if (!m.list.hidden) close(m, m.box.contains(document.activeElement)); });
  });
  // The bar's menus go away with the bar when the page scrolls back to the top.
  var bar = document.querySelector('.topbar');
  window.addEventListener('scroll', function () {
    if (!bar || bar.classList.contains('is-on')) return;
    menus.forEach(function (m) { if (bar.contains(m.box)) close(m, false); });
  }, { passive: true });

  // Labels, the ticked item and what screen readers hear, in the page's language.
  function label() {
    var lang = root.lang, th = themeNow();
    menus.forEach(function (m) {
      var word0 = word(lang, m.kind), now = current(m);
      var name = m.kind === 'theme' ? word(lang, th) : nameOf[lang];
      m.btn.setAttribute('aria-label', word0 + ': ' + name);
      m.list.setAttribute('aria-label', word0);
      m.texts.forEach(function (t, i) { t.textContent = word(lang, m.opts[i]); });
      m.items.forEach(function (b, i) { b.setAttribute('aria-current', m.opts[i] === now ? 'true' : 'false'); });
    });
  }

  // ------------------------------------------------------------ apply
  function apply(lang) {
    if (codes.indexOf(lang) < 0) lang = 'en';
    root.lang = lang;
    each('[data-i18n]', function (el) { el.textContent = word(lang, el.getAttribute('data-i18n')); });
    each('[data-i18n-alt]', function (el) { el.setAttribute('alt', word(lang, el.getAttribute('data-i18n-alt'))); });
    each('[data-i18n-aria]', function (el) { el.setAttribute('aria-label', word(lang, el.getAttribute('data-i18n-aria'))); });
    if (ownPage) {
      document.title = titleOf(lang);
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', descOf(lang));
    }
    label();
    root.classList.remove('i18n-wait');
  }

  // The address shows the page of the language on screen: /zh-hans/ for 简体中文.
  // A ?lang= link only sets the first view, so it is dropped once used.
  function addressFor(lang) {
    var u;
    try { u = new URL(window.location.href); } catch (e) { return null; }
    u.searchParams.delete('lang');
    return pathOf(lang) + u.search + u.hash;
  }
  function moveAddress(lang, push) {
    if (!ownPage || !window.history || !history.replaceState) return;
    var to = addressFor(lang);
    if (!to) return;
    var now = location.pathname + location.search + location.hash;
    if (to === now) return;
    try { push ? history.pushState({ lang: lang }, '', to) : history.replaceState({ lang: lang }, '', to); } catch (e) {}
  }

  function applyTheme(t) {
    if (THEMES.indexOf(t) < 0) t = 'system';
    root.setAttribute('data-theme-choice', t);
    if (t === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    var dark = t === 'dark' || (t === 'system' && !!(mq && mq.matches));
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0F0F10' : '#F8F8F8');
    label();
    // the logo's particle canvas picks up the new ink from this
    try { document.dispatchEvent(new CustomEvent('sfa:theme')); } catch (e) {}
  }

  // analytics.js listens: { from, to, how: 'menu' | 'history' }
  function changed(from, how) {
    if (from === root.lang) return;
    try { document.dispatchEvent(new CustomEvent('sfa:lang', { detail: { from: from, to: root.lang, how: how } })); } catch (e) {}
  }

  function chooseLang(lang, m, byKey) {
    var from = root.lang;
    try { window.localStorage.setItem(KEY, lang); } catch (e) {}
    moveAddress(lang, lang !== root.lang);
    apply(lang);
    close(m, byKey);
    changed(from, 'menu');
  }

  function chooseTheme(t, m, byKey) {
    try { window.localStorage.setItem(THEME_KEY, t); } catch (e) {}
    applyTheme(t);
    close(m, byKey);
  }

  // Following the system: when the system switches, so does the page (styles.css
  // does that by itself; this keeps the address-bar tint and the logo in step).
  if (mq) {
    var onSystem = function () { if (themeNow() === 'system') applyTheme('system'); };
    if (mq.addEventListener) mq.addEventListener('change', onSystem);
    else if (mq.addListener) mq.addListener(onSystem);
  }

  applyTheme(themeNow());
  apply(root.lang);
  moveAddress(root.lang, false);
  // Back and Forward step between the languages picked here.
  window.addEventListener('popstate', function () {
    if (!ownPage) return;
    var from = root.lang;
    apply(langOfPath(location.pathname));
    changed(from, 'history');
  });
})();
