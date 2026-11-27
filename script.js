// Сигнатура: счётчик адресов на первом экране, листается стрелками
const SPOTS = [
  ['Козлёнская, 115', 'Круглосуточно, Хорошее место 2026 на Яндекс Картах', '+79005575566', '+7 900 557-55-66'],
  ['Чернышевского, 60', 'Круглосуточно, рейтинг 4,7 на Яндекс Картах', '+79115011303', '+7 911 501-13-03'],
  ['Советский проспект, 134', 'Запись по телефону мойки', '+79535227555', '+7 953 522-75-55'],
  ['Пошехонское шоссе, 14а', 'Есть шиномонтаж', '+79005051425', '+7 900 505-14-25'],
  ['Застроечный переулок, 4', 'Запись по телефону мойки', '+79005083388', '+7 900 508-33-88'],
  ['Конева, 17', 'ТЦ «Меридиан»', '+79535201117', '+7 953 520-11-17'],
];
const spot = document.querySelector('.spot');
if (spot) {
  const body = spot.querySelector('.spot__body');
  const num = spot.querySelector('.spot__i');
  // первый адрес уже в разметке, остальные дорисовываем в ту же ячейку сетки
  SPOTS.slice(1).forEach(([a, m, t, tt]) => {
    const item = body.firstElementChild.cloneNode(true);
    item.classList.remove('is-on');
    item.querySelector('.spot__addr').textContent = a;
    item.querySelector('.spot__meta').textContent = m;
    const tel = item.querySelector('.spot__tel');
    tel.href = `tel:${t}`; tel.textContent = tt;
    body.append(item);
  });
  const items = [...body.children];
  let i = 0;
  const show = (step) => {
    items[i].classList.remove('is-on');
    i = (i + step + items.length) % items.length;
    items[i].classList.add('is-on');
    num.textContent = i + 1;
  };
  spot.querySelector('.spot__prev').addEventListener('click', () => show(-1));
  spot.querySelector('.spot__next').addEventListener('click', () => show(1));
}

// Вкладки услуг: клик и стрелки ←/→ по ARIA-паттерну
const tabs = [...document.querySelectorAll('.tab')];
const pick = (tab, focus) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    panel.hidden = !on;
    if (on) { panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap'); }
  });
  if (focus) tab.focus();
};
tabs.forEach((t, n) => {
  t.addEventListener('click', () => pick(t));
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); pick(tabs[(n + d + tabs.length) % tabs.length], true); }
  });
});

// До/после: тянем мышью или пальцем по фото, с клавиатуры — стрелками через range
document.querySelectorAll('.ba').forEach((ba) => {
  const range = ba.querySelector('.ba__range');
  if (!range) return;
  const frame = ba.querySelector('.ba__frame');
  const set = (v) => { v = Math.min(100, Math.max(0, v)); ba.style.setProperty('--pos', `${v}%`); range.value = v; };
  range.addEventListener('input', () => set(+range.value));
  let drag = false;
  const at = (e) => { const r = frame.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  frame.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; frame.setPointerCapture(e.pointerId); at(e); });
  frame.addEventListener('dragstart', (e) => e.preventDefault());
  frame.addEventListener('pointermove', (e) => { if (drag) at(e); });
  frame.addEventListener('pointerup', () => { drag = false; });
  frame.addEventListener('pointercancel', () => { drag = false; });
});

// Появление блоков при прокрутке; шаг 50 мс внутри однородных групп
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.rating, .wait__list, .addr').forEach((group) => {
  [...group.children].forEach((el, i) => { el.style.setProperty('--d', `${i * 50}ms`); });
});
document.querySelectorAll('.rise').forEach((el) => {
  if (el.closest('.hero, .bar')) return;
  io.observe(el);
});
requestAnimationFrame(() => {
  document.querySelectorAll('.hero .rise, .bar .rise').forEach((el) => el.classList.add('is-in'));
});

// Липкая кнопка звонка на телефоне — после первого экрана
const callbar = document.querySelector('.callbar');
const bar = document.querySelector('.bar');
const onScroll = () => {
  callbar.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.6);
  bar.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.85);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Cookie: показываем при первом заходе, когда отыграло появление первого экрана; согласие запоминаем
const cookie = document.querySelector('.cookie');
let agreed = false;
try { agreed = localStorage.getItem('severlux-cookie') === '1'; } catch (e) { /* приватный режим */ }
if (!agreed) setTimeout(() => { cookie.hidden = false; document.body.classList.add('cookie-on'); }, 1800);
cookie.querySelector('.cookie__ok').addEventListener('click', () => {
  cookie.hidden = true;
  document.body.classList.remove('cookie-on');
  agreed = true;
  try { localStorage.setItem('severlux-cookie', '1'); } catch (e) { /* приватный режим */ }
});
