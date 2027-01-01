// Predator marketing site — small, dependency-free enhancements.

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  siteNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Smooth scroll for in-page anchors (respect reduced motion via CSS)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  });
});

// Reveal on scroll
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.feature-list li, .steps li, .section-head, .chip-row').forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });
} else {
  document.querySelectorAll('.feature-list li, .steps li, .section-head, .chip-row').forEach((el) => {
    el.classList.add('is-visible');
  });
}

// Try to surface the latest release tag from GitHub (best-effort, no failure if blocked).
const releaseNote = document.getElementById('release-note');
const dlAll = document.getElementById('dl-all');
const OWNER_REPO = 'Aswanidev-vs/Predator'; // update if the repo moves

async function loadLatestRelease() {
  try {
    const res = await fetch(`https://api.github.com/repos/${OWNER_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error('no release');
    const data = await res.json();
    const tag = data.tag_name || 'latest';
    if (releaseNote) releaseNote.textContent = `Latest release: ${tag}`;
    const asset = Array.isArray(data.assets) && data.assets.find((a) => /windows/i.test(a.name) && /\.exe$/i.test(a.name));
    if (asset && asset.browser_download_url) {
      const cta = document.getElementById('download-cta');
      const win = document.getElementById('dl-windows');
      if (cta) { cta.href = asset.browser_download_url; }
      if (win) { win.href = asset.browser_download_url; }
    }
    if (dlAll && data.html_url) dlAll.href = data.html_url;
  } catch (err) {
    if (releaseNote) releaseNote.textContent = 'Latest release: see GitHub';
  }
}

loadLatestRelease();
