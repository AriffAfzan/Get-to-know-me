const header = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
const progress = document.querySelector('.scroll-progress');
const cursorGlow = document.querySelector('.cursor-glow');
const backToTop = document.querySelector('.back-to-top');
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.site-nav a')];
const typingTarget = document.querySelector('#typing-text');
const phrase = 'IT Student • Web Developer • Future Software Engineer';

window.addEventListener('load', () => document.querySelector('.loader')?.classList.add('hidden'));
document.querySelector('#year').textContent = new Date().getFullYear();

const hour = new Date().getHours();
const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
document.querySelector('#greeting').textContent = greeting;

let typeIndex = 0;
function typeHeroText() {
  if (!typingTarget) return;
  typingTarget.textContent = phrase.slice(0, typeIndex);
  typeIndex = typeIndex >= phrase.length ? 0 : typeIndex + 1;
  setTimeout(typeHeroText, typeIndex === 0 ? 1100 : 62);
}
typeHeroText();

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const percent = max > 0 ? (scrollY / max) * 100 : 0;
  progress.style.width = `${percent}%`;
  header.classList.toggle('scrolled', scrollY > 30);
  backToTop.classList.toggle('show', scrollY > 520);

  let current = sections[0]?.id;
  sections.forEach((section) => {
    if (scrollY >= section.offsetTop - 180) current = section.id;
  });
  navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}
addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

navToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks.forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  navToggle?.setAttribute('aria-expanded', 'false');
}));

backToTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

addEventListener('pointermove', (event) => {
  if (cursorGlow) {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }
  document.querySelector('.hero-visual')?.style.setProperty('--mx', `${(event.clientX / innerWidth - .5) * 10}deg`);
});

document.querySelectorAll('.magnetic').forEach((element) => {
  element.addEventListener('pointermove', (event) => {
    const rect = element.getBoundingClientRect();
    element.style.transform = `translate(${(event.clientX - rect.left - rect.width / 2) * .08}px, ${(event.clientY - rect.top - rect.height / 2) * .08}px)`;
  });
  element.addEventListener('pointerleave', () => { element.style.transform = ''; });
});

document.querySelectorAll('.btn, .contact-links a').forEach((button) => {
  button.addEventListener('click', (event) => {
    const ripple = document.createElement('span');
    const size = Math.max(button.clientWidth, button.clientHeight);
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${event.offsetX - size / 2}px`;
    ripple.style.top = `${event.offsetY - size / 2}px`;
    button.append(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.transform = `rotateX(${y * -8}deg) rotateY(${x * 8}deg) translateY(-8px)`;
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

const revealElements = document.querySelectorAll('.reveal');
const skillBars = document.querySelectorAll('.skill');
const counters = document.querySelectorAll('[data-count]');
const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    if (entry.target.classList.contains('skill')) entry.target.querySelector('i').style.width = `${entry.target.dataset.level}%`;
    if (entry.target.hasAttribute('data-count')) animateCounter(entry.target);
    observer.unobserve(entry.target);
  });
}, { threshold: .2 }) : null;

revealElements.forEach((element) => observer ? observer.observe(element) : element.classList.add('visible'));
skillBars.forEach((element) => observer ? observer.observe(element) : element.querySelector('i').style.width = `${element.dataset.level}%`);
counters.forEach((element) => observer ? observer.observe(element) : element.textContent = element.dataset.count);

function animateCounter(element) {
  const total = Number(element.dataset.count);
  let current = 0;
  const timer = setInterval(() => {
    current += 1;
    element.textContent = current;
    if (current >= total) clearInterval(timer);
  }, 70);
}

const lightbox = document.querySelector('.lightbox');
const lightboxImg = document.querySelector('.lightbox img');
document.querySelectorAll('.gallery-item').forEach((item) => item.addEventListener('click', () => {
  lightboxImg.src = item.dataset.src;
  lightbox.classList.add('open');
}));
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox || event.target.tagName === 'BUTTON') lightbox.classList.remove('open');
});

const canvas = document.querySelector('#particle-canvas');
const ctx = canvas?.getContext('2d');
let particles = [];
function resizeCanvas() {
  if (!canvas) return;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  particles = Array.from({ length: Math.min(72, Math.floor(innerWidth / 18)) }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 2 + .8 }));
}
function drawParticles() {
  if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(34,197,94,.7)';
  particles.forEach((p) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
resizeCanvas();
addEventListener('resize', resizeCanvas);
drawParticles();

const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIndex = 0;
addEventListener('keydown', (event) => {
  konamiIndex = event.key === konami[konamiIndex] ? konamiIndex + 1 : 0;
  if (konamiIndex === konami.length) {
    document.querySelector('.mission')?.classList.add('show');
    setTimeout(() => document.querySelector('.mission')?.classList.remove('show'), 1900);
    konamiIndex = 0;
  }
});
