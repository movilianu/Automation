const entries = [
  { studio: 'Tern Glass', zone: 'north', period: 'Spring', credits: 80 },
  { studio: 'Echo Tile', zone: 'south', period: 'Spring', credits: 35 },
  { studio: 'Fern Press', zone: 'north', period: 'Autumn', credits: 50 },
  { studio: 'Loam Loom', zone: 'south', period: 'Autumn', credits: 75 }
];
const segments = new Map([['Featured', 70]]);
const find = selector => document.querySelector(selector);
let ascending = true;

function element(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function render() {
  const zone = find('#zone').value;
  const period = find('#period').value;
  const visible = entries.filter(entry => (zone === 'all' || entry.zone === zone) &&
    (period === 'all' || entry.period === period));
  visible.sort((a, b) => ascending ? a.credits - b.credits : b.credits - a.credits);
  const sum = visible.reduce((count, entry) => count + entry.credits, 0);
  find('#total').textContent = visible.length;
  find('#credits').textContent = sum;
  find('#average').textContent = visible.length ? (sum / visible.length).toFixed(1) : '—';
  find('#sort').closest('th').setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
  find('#entries').replaceChildren(...visible.map(entry => {
    const row = element('tr', '');
    row.append(...Object.values(entry).map(value => element('td', value)));
    return row;
  }));
  find('#chart').replaceChildren(...visible.map(entry => {
    const bar = element('button', entry.studio);
    const meter = element('meter', '');
    meter.max = 100;
    meter.value = entry.credits;
    bar.append(meter);
    const show = () => {
      find('#chart-detail').textContent = entry.studio + ': ' + entry.credits + ' credits';
    };
    bar.addEventListener('mouseenter', show);
    bar.addEventListener('focus', show);
    bar.addEventListener('click', show);
    return bar;
  }));
  find('#chart-detail').textContent = visible.length ? 'Select a bar to see its credits.' : 'No chart data.';
  find('#empty').hidden = visible.length !== 0;
}

function renderSegments() {
  find('#segment-list').replaceChildren(...[...segments].map(([label, cutoff]) => {
    const count = entries.filter(entry => entry.credits >= cutoff).length;
    return element('li', label + ' · ' + cutoff + ' credits · ' + count + ' matching entries');
  }));
}

find('#sort').onclick = () => { ascending = !ascending; render(); };
find('#zone').onchange = render;
find('#period').onchange = render;
find('#dashboard').onclick = () => { find('#metrics').hidden = false; find('#segments').hidden = true; };
find('#settings').onclick = () => { find('#metrics').hidden = true; find('#segments').hidden = false; };
find('#segment-form').onsubmit = event => {
  event.preventDefault();
  const label = find('#segment-name').value.trim();
  const cutoff = Number(find('#threshold').value);
  if (!label || !Number.isInteger(cutoff) || cutoff < 1 || cutoff > 200) {
    find('#segment-status').textContent = 'Enter a label and a whole credit threshold from 1 to 200.';
    return;
  }
  if ([...segments.keys()].some(existing => existing.toLowerCase() === label.toLowerCase())) {
    find('#segment-status').textContent = 'Segment labels must be unique.';
    return;
  }
  segments.set(label, cutoff);
  find('#segment-status').textContent = 'Segment saved.';
  event.target.reset();
  renderSegments();
};
render();
renderSegments();
