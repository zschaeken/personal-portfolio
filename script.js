// =============================================
// PORTFOLIO · scroll-animaties zonder bibliotheken
// Regel: golven en lijnen bewegen, tekst staat stil.
// =============================================

// De CSS verbergt .reveal-elementen alleen als deze klasse er staat.
// Zo blijft de pagina leesbaar als het script niet laadt.
document.documentElement.classList.add('js');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// ---------------------------------------------
// Taalkeuze NL / EN
// ---------------------------------------------

// Het Nederlands staat in de HTML zelf, het Engels in data-en op hetzelfde element.
// Zo staan beide versies naast elkaar en vergeet je er geen als je een tekst aanpast.
function setupLanguage() {
  const buttons = document.querySelectorAll('.lang-switch button');
  const texts = document.querySelectorAll('[data-en]');
  const images = document.querySelectorAll('[data-en-alt]');
  const labels = document.querySelectorAll('[data-en-label]');

  // Bewaar het Nederlands één keer, anders kunnen we later niet meer terugschakelen
  texts.forEach(function (item) { item.dataset.nl = item.innerHTML; });
  images.forEach(function (item) { item.dataset.nlAlt = item.alt; });
  labels.forEach(function (item) { item.dataset.nlLabel = item.getAttribute('aria-label'); });

  function readStartLanguage() {
    // ?lang=en in de link wint, handig voor de link op een Engels cv
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'nl') return fromUrl;

    // localStorage kan geblokkeerd zijn (privémodus), dan blijft het Nederlands
    try {
      return localStorage.getItem('lang') === 'en' ? 'en' : 'nl';
    } catch (error) {
      return 'nl';
    }
  }

  function saveLanguage(lang) {
    try {
      localStorage.setItem('lang', lang);
    } catch (error) {
      // Niet erg: de keuze geldt dan alleen voor dit bezoek
    }
  }

  function applyLanguage(lang) {
    const isEnglish = lang === 'en';

    texts.forEach(function (item) {
      item.innerHTML = isEnglish ? item.dataset.en : item.dataset.nl;
    });
    images.forEach(function (item) {
      item.alt = isEnglish ? item.dataset.enAlt : item.dataset.nlAlt;
    });
    labels.forEach(function (item) {
      item.setAttribute('aria-label', isEnglish ? item.dataset.enLabel : item.dataset.nlLabel);
    });

    // Schermlezers kiezen hun uitspraak op basis van dit attribuut
    document.documentElement.lang = lang;

    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });

    // Engelse tekst is korter of langer, dus de pagina verandert van hoogte.
    // Een resize-signaal laat de scroll-effecten opnieuw rekenen.
    window.dispatchEvent(new Event('resize'));
  }

  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyLanguage(button.dataset.lang);
      saveLanguage(button.dataset.lang);
    });
  });

  applyLanguage(readStartLanguage());
}

// ---------------------------------------------
// Naam in de hero
// ---------------------------------------------

// Elke letter krijgt een eigen <span>, zodat ze één voor één omhoog kunnen komen.
function splitHeroName() {
  const words = document.querySelectorAll('[data-split]');
  let index = 0;

  words.forEach(function (word) {
    const letters = word.textContent.trim().split('');
    word.textContent = '';

    letters.forEach(function (letter) {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = letter;
      // De teller loopt door over beide woorden, anders start de golf twee keer
      span.style.setProperty('--i', index);
      word.appendChild(span);
      index++;
    });
  });
}

// ---------------------------------------------
// Verschijnen bij scrollen
// ---------------------------------------------

function setupReveal() {
  const items = document.querySelectorAll('.reveal');

  // Oude browsers zonder IntersectionObserver tonen gewoon alles
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (item) { item.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      // Eén keer tonen is genoeg, daarna hoeft de browser dit element niet meer te volgen
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  items.forEach(function (item) { observer.observe(item); });
}

// ---------------------------------------------
// Navigatie
// ---------------------------------------------

function setupNav() {
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav-toggle');
  const links = nav.querySelectorAll('.nav-links a');

  function closeMenu() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Na een klik op een link moet het mobiele menu weer dicht
  links.forEach(function (link) { link.addEventListener('click', closeMenu); });

  if (!('IntersectionObserver' in window)) return;

  // Markeer de link van de sectie die rond het midden van het scherm staat
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (link) {
        const isCurrent = link.getAttribute('href') === '#' + entry.target.id;
        link.setAttribute('aria-current', String(isCurrent));
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  document.querySelectorAll('main section[id]').forEach(function (section) {
    observer.observe(section);
  });
}

// ---------------------------------------------
// Hero: vloeiende lijnen op een canvas
// ---------------------------------------------

function setupHeroLines() {
  const canvas = document.querySelector('.hero-lines');
  if (!canvas || !canvas.getContext) return;

  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let time = 0;
  let isRunning = false;

  // base = hoogte van de lijn (deel van het scherm), length = lengte van één golf in px
  const lines = [
    { base: 0.72, amplitude: 26, length: 420, speed: 0.50, color: 'rgba(255, 190, 0, 0.55)', lineWidth: 2.5 },
    { base: 0.78, amplitude: 30, length: 480, speed: 0.42, color: 'rgba(255, 190, 0, 0.34)', lineWidth: 2 },
    { base: 0.84, amplitude: 34, length: 540, speed: 0.36, color: 'rgba(255, 255, 255, 0.20)', lineWidth: 1.5 },
    { base: 0.90, amplitude: 38, length: 600, speed: 0.30, color: 'rgba(255, 190, 0, 0.22)', lineWidth: 1.5 },
    { base: 0.96, amplitude: 42, length: 660, speed: 0.26, color: 'rgba(255, 255, 255, 0.13)', lineWidth: 1 }
  ];

  function resize() {
    // Hoogstens 2x scherper tekenen: meer kost rekenkracht en je ziet het verschil niet
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function lineHeightAt(line, x) {
    // De lijnen lopen schuin omhoog naar rechts, zoals de golflijnen van de oude site
    const slope = (x / width - 0.5) * -height * 0.38;
    const mainWave = Math.sin(x / line.length + time * line.speed) * line.amplitude;
    const smallWave = Math.sin(x / (line.length * 0.45) - time * line.speed * 0.7) * line.amplitude * 0.35;
    return height * line.base + slope + mainWave + smallWave;
  }

  function draw() {
    context.clearRect(0, 0, width, height);

    lines.forEach(function (line) {
      context.beginPath();
      for (let x = -20; x <= width + 20; x += 14) {
        context.lineTo(x, lineHeightAt(line, x));
      }
      context.strokeStyle = line.color;
      context.lineWidth = line.lineWidth;
      context.stroke();
    });
  }

  function loop() {
    if (!isRunning) return;
    time += 0.016;
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();

  // Stilstaand beeld is genoeg als de bezoeker geen beweging wil
  if (reducedMotion || !('IntersectionObserver' in window)) return;

  // Alleen tekenen terwijl de hero in beeld is, dat spaart de processor
  const observer = new IntersectionObserver(function (entries) {
    const wasRunning = isRunning;
    isRunning = entries[0].isIntersecting;
    if (isRunning && !wasRunning) requestAnimationFrame(loop);
  });
  observer.observe(canvas);
}

// ---------------------------------------------
// Alles wat aan de scrollpositie hangt
// ---------------------------------------------

function setupScrollEffects() {
  const root = document.documentElement;
  const nav = document.getElementById('nav');
  const hero = document.querySelector('.hero');
  const timeline = document.getElementById('timeline');
  let isTicking = false;

  function updatePageProgress() {
    const scrollable = root.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    root.style.setProperty('--p', progress.toFixed(4));
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }

  // De hero-inhoud zakt trager weg dan de pagina en vervaagt
  function updateHero() {
    if (reducedMotion || window.scrollY > window.innerHeight) return;
    hero.style.setProperty('--hero-shift', (window.scrollY * 0.3).toFixed(1));
    hero.style.setProperty('--hero-fade', clamp(1 - window.scrollY / (window.innerHeight * 0.75), 0, 1).toFixed(3));
  }

  // De gele lijn in het traject is zo ver getekend als je gescrold bent
  function updateTimeline() {
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const progress = clamp((window.innerHeight * 0.7 - rect.top) / rect.height, 0, 1);
    timeline.style.setProperty('--draw', progress.toFixed(4));
  }

  function update() {
    updatePageProgress();
    updateHero();
    updateTimeline();
    isTicking = false;
  }

  // Scroll-events komen veel vaker dan het scherm kan tekenen.
  // Daarom hoogstens één update per beeldje.
  function requestUpdate() {
    if (isTicking) return;
    isTicking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  // Afbeeldingen veranderen de hoogte van de pagina, dus daarna opnieuw rekenen
  window.addEventListener('load', requestUpdate);

  update();
}

// ---------------------------------------------
// Start
// ---------------------------------------------

// Taal eerst: de andere functies meten de pagina, en die moet dan al de juiste tekst hebben
setupLanguage();
splitHeroName();
setupReveal();
setupNav();
setupHeroLines();
setupScrollEffects();
