/* ===== Edit this object to personalise the site ===== */
const portfolioData = {
  name: "Mohit Kumar", handle: "Mohit",
  phone: "9450100188", email: "kushwaha2905@gmail.com", location: "Lucknow, India",
  linkedin: "#", github: "#", twitter: "#", instagram: "#",   // replace "#" with your profile URLs
  cv: "assets/cv.pdf",
  skills: [
    { title: "Data Structures", sub: "More than 1 years", icon: "binary", items: [["Java", 70], ["Algorithms", 70], ["Leetcode", 20]] },
    { title: "Backend Development", sub: "More than 1 years", icon: "server", items: [["Node.js", 60], ["Databases", 60]] }, // placeholder items
    { title: "Web Developer", sub: "Currently Interning", icon: "code-2", items: [["HTML", 90], ["CSS", 80], ["JavaScript", 60], ["React.js", 70]] }
  ],
  education: [
    { t: "Class 10th, UP", s: "LMPIC SCHOOL, LUCKNOW", d: "2021 - 2022" },
    { t: "Class 12th , CBSE", s: "LMPIC School, LUCKNOW", d: "2023 - 2024" },
    { t: "B.Tech Bachelor of Technology", s: "BBDNIIT", d: "2024 - Present" },
    // { t: "Google Cloud Professional Certification", s: "Google | Cloud Platform - Online", d: "2024" }
  ],
  work: [], // add { t, s, d } entries; empty shows a placeholder
  services: [
    { title: "Database Expert", icon: "database", text: "I design and manage databases, from schema design to queries and optimisation." },
    { title: "AI Developer", icon: "bot", text: "I build AI-powered features such as chatbots and smart assistants for web apps." },
    { title: "Web Developer", icon: "code-2", text: "I build responsive, fast and accessible websites and web apps with modern tooling." }
  ],
  projects: [   // img: path to a ~3:2 screenshot (e.g. assets/images/my-project.jpg); leave "" to show a placeholder
    { title: "Health Sahayak", img: "assets/images/health-sahayak.jpg", url: "Health%20Sahayak/health-sahayak/index.html",
      tags: ["HTML5", "CSS3", "JavaScript", "Bootstrap 5", "Chart.js"],
      text: "Developed a health-care website with integrated chatbot which shows real time location of doctors and hospitals with emergency beds and also shows the availability of beds in hospitals." },
    { title: "Project Two", img: "", url: "#", text: "Placeholder project. Replace this text, image and link in portfolioData.projects." },
    { title: "Project Three", img: "", url: "#", text: "Placeholder project. Replace this text, image and link in portfolioData.projects." }
  ]
};

const D = portfolioData, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const icons = () => window.lucide && lucide.createIcons();
const pad = n => String(n).padStart(2, '0');
const real = u => u && u !== '#';

/* fill config values */
$$('[data-k]').forEach(e => e.textContent = D[e.dataset.k]);
$('a[data-k="phone"]').href = 'tel:' + D.phone.replace(/\s+/g, '');
$('a[data-k="email"]').href = 'mailto:' + D.email;
$$('[data-s]').forEach(a => {
  const u = D[a.dataset.s];
  if (real(u)) { a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  else a.addEventListener('click', e => e.preventDefault());   // no URL configured yet: do nothing
});
$('#cv').href = D.cv;
$('#copy').textContent = `© ${D.handle}. All rights reserved.`;

/* skills */
$('#skills-list').innerHTML = D.skills.map((s, i) => `
  <article class="skill-card rv" style="--d:${i * 100}ms">
    <div class="skill-head"><span class="icon-tile"><i data-lucide="${s.icon}"></i></span><div><h3>${s.title}</h3><small>${s.sub}</small></div></div>
    <ul class="skill-list">${s.items.map(([n, p]) => `<li><div class="skill-row"><span>${n}</span><span>${p}%</span></div><div class="bar" role="progressbar" aria-label="${n}" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="--w:${p}%"></i></div></li>`).join('')}</ul>
  </article>`).join('');

/* qualification tabs + timeline */
$$('[data-count]').forEach(e => e.textContent = pad(D[e.dataset.count].length));
function timeline(k) {
  const l = D[k];
  $('#tl').setAttribute('aria-labelledby', 'tab-' + k);
  $('#tl').innerHTML = l.length ? l.map((e, i) => `<div class="tl-item" style="--i:${i}"><span class="tl-dot"></span><div class="tl-card"><span class="tl-date"><i data-lucide="calendar"></i>${e.d}</span><h3>${e.t}</h3><span class="sub">${e.s}</span></div></div>`).join('')
    : '<p class="tl-empty">Nothing added here yet.</p>';
  icons();
}
const tabs = $$('.tb');
function selectTab(b, focus) {
  tabs.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
  timeline(b.dataset.t); if (focus) b.focus();
}
tabs.forEach((b, i) => {
  b.onclick = () => selectTab(b);
  b.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); selectTab(tabs[(i + d + tabs.length) % tabs.length], true); }
  });
});
selectTab(tabs[0]);

/* services + modal */
$('#svc').innerHTML = D.services.map((s, i) => `
  <article class="svc rv" style="--d:${i * 100}ms">
    <div class="svc-top"><span class="icon-tile"><i data-lucide="${s.icon}"></i></span><span class="svc-no">${pad(i + 1)}</span></div>
    <h3>${s.title}</h3><p>${s.text}</p>
    <button class="more" data-i="${i}">View more <i data-lucide="arrow-right"></i></button>
  </article>`).join('');
const modal = $('#modal'); let opener;
const hideModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', true); document.body.style.overflow = ''; };
const closeModal = () => { hideModal(); opener && opener.focus(); };
$$('.more').forEach(b => b.onclick = () => {
  opener = b; const s = D.services[b.dataset.i];
  $('#mt').textContent = s.title; $('#mp').textContent = s.text;
  $('#modal .icon-tile').innerHTML = `<i data-lucide="${s.icon}"></i>`; icons();
  modal.classList.add('open'); modal.setAttribute('aria-hidden', false); document.body.style.overflow = 'hidden'; $('#mx').focus();
});
$('#mx').onclick = closeModal;
$('#mc').onclick = hideModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (modal.classList.contains('open')) closeModal(); closeMenu(); } });

/* portfolio carousel */
const PH = '<div class="pimg ph"><i data-lucide="image"></i><span>Screenshot coming soon</span></div>';
let cur = 0; const n = D.projects.length, track = $('#ptrack');
track.innerHTML = D.projects.map((p, i) => `
  <article class="proj" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
    <div class="frame"><div class="frame-bar"><i></i><i></i><i></i><span></span></div>
      <div class="frame-shot">${p.img ? `<img class="pimg" src="${p.img}" alt="${p.title} screenshot" width="1200" height="800" ${i ? 'loading="lazy"' : ''}>` : PH}</div></div>
    <div class="proj-body">
      <span class="proj-no">Project ${pad(i + 1)}</span><h3>${p.title}</h3><p>${p.text}</p>
      ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
      <a class="btn" href="${p.url}" ${real(p.url) ? 'target="_blank" rel="noopener"' : ''}>Demo <i data-lucide="arrow-right"></i></a>
    </div>
  </article>`).join('');
$$('.proj .btn').forEach((a, i) => { if (!real(D.projects[i].url)) a.addEventListener('click', e => e.preventDefault()); });
/* missing screenshot -> tidy placeholder instead of a broken image */
$$('.pimg').forEach(img => {
  const fallback = () => { img.outerHTML = PH; icons(); };
  img.addEventListener('error', fallback, { once: true });
  if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') fallback();
});
$('#dots').innerHTML = D.projects.map((p, i) => `<button role="tab" aria-label="Project ${i + 1}"></button>`).join('');
const dots = $$('#dots button'), slides = $$('.proj');
function go(i) {
  cur = (i + n) % n;
  track.style.transform = `translateX(-${cur * 100}%)`;
  dots.forEach((d, j) => { d.classList.toggle('on', j === cur); d.setAttribute('aria-selected', j === cur); });
  slides.forEach((s, j) => { s.inert = j !== cur; s.setAttribute('aria-hidden', j !== cur); });
  $('#pcount').innerHTML = `<b>${pad(cur + 1)}</b> / ${pad(n)}`;
}
dots.forEach((d, i) => d.onclick = () => go(i));
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
$('#pv').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); });
let x0 = 0;
$('#pv').addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
$('#pv').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
go(0);

/* contact form (frontend only: validates, then opens a mailto if an email is configured) */
const rules = { name: v => v ? '' : 'Please enter your name', email: v => !v ? 'Please enter your e-mail' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid e-mail address', subject: v => v ? '' : 'Please enter a subject', message: v => v ? '' : 'Please write a message' };
$('#cf').addEventListener('input', e => { const w = e.target.closest('.fw'); if (w) { w.querySelector('.err').textContent = ''; e.target.removeAttribute('aria-invalid'); } $('#ok').textContent = ''; });
$('#cf').onsubmit = e => {
  e.preventDefault(); const f = e.target; let ok = true;
  Object.keys(rules).forEach(k => {
    const el = f.elements[k], m = rules[k](el.value.trim());
    el.closest('.fw').querySelector('.err').textContent = m; el.setAttribute('aria-invalid', !!m); if (m) ok = false;
  });
  $('#ok').textContent = ok ? 'Message ready to send!' : '';
  if (ok) {
    const d = new FormData(f);
    if (D.email.includes('@')) location.href = `mailto:${D.email}?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + ' <' + d.get('email') + '>')}`;
    f.reset();
  } else { const bad = f.querySelector('[aria-invalid="true"]'); bad && bad.focus(); }
};

/* theme (dark default, persisted) */
const root = document.documentElement, tb = $('#theme');
function setTheme(light) {
  root.classList.toggle('light', light);
  tb.innerHTML = `<i data-lucide="${light ? 'sun' : 'moon'}"></i>`; icons();
  tb.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  const m = $('meta[name="theme-color"]'); m && m.setAttribute('content', light ? '#f3f8fb' : '#0a1520');
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
}
tb.onclick = () => setTheme(!root.classList.contains('light'));

/* mobile menu */
const menu = $('#menu'), hb = $('#hamb'), hd = $('#hd');
const closeMenu = () => { menu.classList.remove('open'); hd.classList.remove('menu-open'); hb.setAttribute('aria-expanded', false); };
hb.onclick = e => { e.stopPropagation(); const o = menu.classList.toggle('open'); hd.classList.toggle('menu-open', o); hb.setAttribute('aria-expanded', o); };
$$('#menu a').forEach(a => a.onclick = closeMenu);
document.addEventListener('click', e => { if (!menu.contains(e.target) && !hb.contains(e.target)) closeMenu(); });
matchMedia('(min-width:768px)').addEventListener('change', closeMenu);

/* scroll: active link, header background, back-to-top */
const secs = $$('main section[id]'), map = { qualification: 'skills', cta: 'portfolio' };
function onScroll() {
  const y = scrollY + 140; let id = secs[0].id;
  secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) id = 'contact';
  $$('.nl').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (map[id] || id)));
  hd.classList.toggle('sc', scrollY > 10);
  $('#up').classList.toggle('show', scrollY > 350);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* reveal on scroll (skill bars fill when their card is revealed) */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
}), { threshold: .12 });
$$('main section:not(.hero) .wrap > *, .rv').forEach(e => { e.classList.add('rv'); io.observe(e); });

setTheme(root.classList.contains('light'));
