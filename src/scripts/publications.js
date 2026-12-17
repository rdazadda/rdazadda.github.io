const TURN = 6000;
const FADE = 500;
const GLIDE = 450;
const REST = 120;
const SETTLE = 700;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hovers = window.matchMedia('(hover: hover)').matches;
const wide = window.matchMedia('(min-width: 1024px)');

const topBar = document.querySelector('.top');
const masthead = document.querySelector('.masthead');
const box = document.querySelector('[data-box]');
const count = box.querySelector('[data-count]');
const pictures = [...box.querySelector('[data-pictures]').children];
const list = box.querySelector('[data-list]');
const heading = list.querySelector('h2');
const entries = [...list.querySelectorAll('article')];
const rows = entries.map((entry) => entry.querySelector('[data-row]'));
let current = 0;
let aimed = 0;
let wanted = 0;
let shown = 0;
let layer = 1;
let settled = 0;
let held = false;
let seen = false;
let pointed = false;
let focused = false;
let timer;
let resting;
let frame;
let fade;

const look = (index) => {
  wanted = index;
  count.textContent = `${index + 1} / ${entries.length}`;
  box.style.setProperty('--played', (index + 1) / entries.length);
  if (index === shown || fade?.playState === 'running') return;
  shown = index;
  layer += 1;
  pictures[index].style.zIndex = layer;
  fade = pictures[index].animate({ opacity: [0, 1] }, { duration: reduceMotion ? 0 : FADE, easing: 'ease' });
  fade.onfinish = () => look(wanted);
};

const glide = (scroller, to) => {
  cancelAnimationFrame(frame);
  if (reduceMotion) {
    scroller.scrollTop = to;
    return;
  }
  const from = scroller.scrollTop;
  let began;
  const move = (now) => {
    began ??= now;
    const t = Math.min(1, (now - began) / GLIDE);
    scroller.scrollTop = from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    if (t < 1) frame = requestAnimationFrame(move);
  };
  frame = requestAnimationFrame(move);
};

const height = (entry, part) => entry.querySelector(`.${part} > div`).scrollHeight;

const place = (index) => entries.slice(0, index).reduce((top, entry) => top - entry.clientHeight + height(entry, 'small'), entries[index].offsetTop - heading.offsetHeight);

const start = (index) => list.getBoundingClientRect().top + scrollY + place(index) - masthead.offsetHeight;

const close = (entry) => {
  for (const button of entry.querySelectorAll('.actions [aria-expanded="true"]')) {
    button.setAttribute('aria-expanded', 'false');
    document.getElementById(button.getAttribute('aria-controls')).hidden = true;
  }
};

const open = (index, picked) => {
  const entry = entries[index];
  close(entry);
  entries[current].classList.remove('current', 'open');
  entry.classList.add('current', 'open');
  current = index;
  aimed = index;
  look(index);

  if (wide.matches) {
    const top = place(index);
    const end = top + heading.offsetHeight + height(entry, 'large') - list.clientHeight;
    glide(list, picked ? Math.min(top, Math.max(list.scrollTop, end)) : top);
  } else {
    const top = start(index);
    glide(document.scrollingElement, top > scrollY + topBar.offsetHeight ? top : top - topBar.offsetHeight);
  }
};

const point = (event) => {
  const index = entries.findIndex((entry) => entry.contains(event.target));
  if (index === -1 || index === aimed || performance.now() < settled) return;
  aimed = index;
  clearTimeout(resting);
  resting = setTimeout(() => look(index), REST);
};

const stop = () => clearInterval(timer);

const turn = () => {
  stop();
  if (held || pointed || focused || reduceMotion || !seen) return;
  timer = setInterval(() => {
    if (wide.matches && !document.hidden) open((current + 1) % entries.length);
  }, TURN);
};

const hold = () => {
  held = true;
  stop();
  cancelAnimationFrame(frame);
};

for (const button of box.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => {
    hold();
    open((current + Number(button.dataset.step) + entries.length) % entries.length);
  });
}

rows.forEach((row, i) =>
  row.addEventListener('click', () => {
    hold();
    settled = performance.now() + SETTLE;
    open(i, true);
    entries[i].querySelector('h3').focus({ preventScroll: true });
  }),
);

for (const button of list.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => {
    const hidden = entries[current].getBoundingClientRect().top < heading.offsetHeight + masthead.getBoundingClientRect().bottom - 1;
    entries[current].classList.remove('open');
    rows[current].focus({ preventScroll: true });
    if (hidden) glide(document.scrollingElement, start(current) - topBar.offsetHeight);
  });
}

for (const button of list.querySelectorAll('.actions [aria-controls]')) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    const opening = panel.hidden;
    hold();
    close(entries[current]);
    if (!opening) return;
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    if (!wide.matches) return;
    const end = panel.offsetTop + panel.offsetHeight - list.clientHeight;
    glide(list, Math.max(list.scrollTop, Math.min(button.closest('.actions').offsetTop - heading.offsetHeight, end)));
  });
}

list.addEventListener('wheel', hold, { passive: true });
list.addEventListener('pointerdown', hold);

if (hovers) {
  list.addEventListener('mouseover', point);
  list.addEventListener('mousemove', point);
  list.addEventListener('mouseleave', () => {
    clearTimeout(resting);
    aimed = current;
    look(current);
  });
  box.addEventListener('mouseenter', () => {
    pointed = true;
    turn();
  });
  box.addEventListener('mouseleave', () => {
    pointed = false;
    turn();
  });
}

entries.forEach((entry, i) => entry.addEventListener('focusin', () => look(i)));
list.addEventListener('focusout', (event) => {
  if (!list.contains(event.relatedTarget)) look(current);
});
box.addEventListener('focusin', () => {
  focused = true;
  turn();
});
box.addEventListener('focusout', () => {
  focused = false;
  turn();
});

new IntersectionObserver((changes) => {
  seen = changes.at(-1).isIntersecting;
  turn();
}).observe(box);
