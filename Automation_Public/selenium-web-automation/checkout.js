const find = selector => document.querySelector(selector);
const fields = ['alias', 'destination', 'delivery', 'payment'];
const labels = ['Alias', 'Site', 'Delivery', 'Credit'];
let step = 0;

function show() {
  document.querySelectorAll('[data-step]').forEach(section => {
    section.hidden = Number(section.dataset.step) !== step;
  });
  find('#previous').hidden = step === 0;
  find('#next').textContent = step === 4 ? 'Confirm order' : 'Continue';
  if (step === 4) {
    const summary = find('#summary');
    summary.replaceChildren();
    fields.forEach((name, index) => {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = labels[index];
      detail.textContent = find('#' + name).value;
      summary.append(term, detail);
    });
  }
}

find('#previous').onclick = () => {
  step -= 1;
  find('#order-status').textContent = '';
  show();
};
find('#checkout').onsubmit = event => {
  event.preventDefault();
  const status = find('#order-status');
  if (step === 4) {
    status.textContent = 'Sample order confirmed.';
    find('#previous').hidden = true;
    find('#next').hidden = true;
    return;
  }
  if (!find('#' + fields[step]).value.trim()) {
    status.textContent = 'Complete this step before continuing.';
    return;
  }
  status.textContent = '';
  step += 1;
  show();
};
