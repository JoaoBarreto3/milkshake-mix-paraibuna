// Abas do cardápio: marca a categoria visível e mantém a aba ativa à vista.
(() => {
  const tabs = [...document.querySelectorAll('.menu-tabs a')];
  const byId = new Map(tabs.map((a) => [a.hash.slice(1), a]));
  const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  let current = null;

  const setActive = (id) => {
    if (id === current) return;
    current = id;
    tabs.forEach((a) => a.removeAttribute('aria-current'));
    const tab = byId.get(id);
    if (!tab) return;
    tab.setAttribute('aria-current', 'true');
    const bar = tab.parentElement;
    bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  };

  const io = new IntersectionObserver((entries) => {
    const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (hit) setActive(hit.target.id);
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach((s) => io.observe(s));
})();

// Se o 3D não aparecer em 7 s (sem WebGL, CDN fora do ar), mostra a foto do milkshake.
(() => {
  const stage = document.querySelector('[data-hero-stage]');
  if (!stage) return;
  setTimeout(() => { if (!stage.classList.contains('is-3d')) stage.classList.add('no-3d'); }, 7000);
})();
