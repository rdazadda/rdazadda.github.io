import { START, diagram, legend, panel } from '../lib/invariance-views.js';

const root = document.querySelector('.invariance');
const result = JSON.parse(root.querySelector('.invariance-result').textContent);
const state = { ...START };
const buttons = [...root.querySelectorAll('button[data-key]')];
const controls = [...root.querySelectorAll('[data-part]')];

const value = (button) => (Number.isNaN(Number(button.dataset.value)) ? button.dataset.value : Number(button.dataset.value));

function draw() {
  for (const button of buttons) button.setAttribute('aria-pressed', String(state[button.dataset.key] === value(button)));
  for (const control of controls) control.hidden = Number(control.dataset.part) !== state.part;
  root.querySelector('.diagram').innerHTML = diagram(result, state);
  root.querySelector('.legend').textContent = legend(result, state);
  root.querySelector('.panel').innerHTML = panel(result, state);
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    state[button.dataset.key] = value(button);
    draw();
  });
}
