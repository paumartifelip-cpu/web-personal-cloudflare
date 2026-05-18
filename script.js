/* =========================================================
   PAU MARTÍ FELIP — script.js
   Features: Navbar scroll, mobile menu, stat counters,
             scroll reveal animations
   ========================================================= */

'use strict';

// ----- NAVBAR SCROLL EFFECT -----
const navbar = document.getElementById('navbar');
const onScroll = () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
};
window.addEventListener('scroll', onScroll, { passive: true });

// ----- MOBILE HAMBURGER MENU -----
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
  // Animate hamburger lines
  const spans = hamburger.querySelectorAll('span');
  if (open) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});

// Close menu on nav link click
navLinks?.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

// ----- SMOOTH SCROLL for hero CTA "Contáctame" -----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ----- SCROLL REVEAL -----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

const revealSelectors = [
  '.about-text p',
  '.about-skills',
  '.skill-tag',
  '.service-card',
  '.timeline-item',
  '.contact-card',
  '.section-title',
];

revealSelectors.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${i * 0.07}s`;
    revealObserver.observe(el);
  });
});

// ----- ANIMATED STAT COUNTERS -----
const statNumbers = document.querySelectorAll('.stat-number');
let countersStarted = false;

const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

function animateCounter(el) {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start    = performance.now();

  const tick = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(easeOutQuart(progress) * target);
    el.textContent = value.toLocaleString('es-ES');
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const statsSection = document.querySelector('.hero-stats');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !countersStarted) {
      countersStarted = true;
      statNumbers.forEach(el => animateCounter(el));
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

if (statsSection) statsObserver.observe(statsSection);

// ----- ACTIVE NAV LINK on scroll -----
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// Add active nav style dynamically
const activeStyle = document.createElement('style');
activeStyle.textContent = '.nav-link.active { color: var(--white); background: var(--bg-card); }';
document.head.appendChild(activeStyle);

// ----- TILT EFFECT on service cards (subtle) -----
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-4px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ----- PARTICLE / CURSOR TRAIL (lightweight) -----
const canvas  = document.createElement('canvas');
canvas.id     = 'cursor-trail';
canvas.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:9999;opacity:0.35;';
document.body.appendChild(canvas);

const ctx    = canvas.getContext('2d');
let particles = [];
let mouse    = { x: -999, y: -999 };

const resize = () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
};
resize();
window.addEventListener('resize', resize, { passive: true });

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  // Only add particle on desktop
  if (window.innerWidth > 900) {
    particles.push({
      x: e.clientX,
      y: e.clientY,
      r: Math.random() * 3 + 1,
      alpha: 0.7,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5 - 0.5,
      hue: Math.random() > 0.5 ? 270 : 190,
    });
  }
}, { passive: true });

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.alpha > 0.01);
  particles.forEach(p => {
    p.x      += p.vx;
    p.y      += p.vy;
    p.alpha  *= 0.93;
    p.r      *= 0.97;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${p.hue}, 85%, 65%, ${p.alpha})`;
    ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
drawParticles();

// ----- LOG -----
console.log('%c👋 Hola! Soy Pau Martí Felip — paumartifelip@gmail.com', 'color:#a855f7;font-size:14px;font-weight:bold;');
