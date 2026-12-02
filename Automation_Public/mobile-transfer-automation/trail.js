const find = selector => document.querySelector(selector);
const groupNames = { waypoints: 'Waypoints', cubbies: 'Cubbies', vouchers: 'Vouchers', ledgers: 'Ledgers' };
const stations = ['Amber arch', 'Fern kiosk', 'Ivory booth'];
let profile;
let owned = false;
let screen = 'transfer-list';
let selected;
let pending = false;

async function request(path, method = 'GET', body) {
  const response = await fetch('/fixture/profiles' + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

async function run(action) {
  if (pending) return;
  pending = true;
  try {
    find('#status').textContent = await action() ?? '';
  } catch (error) {
    find('#status').textContent = error.message;
  } finally {
    pending = false;
  }
}

function element(tag, value = '') {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function button(label, action, id) {
  const node = element('button', label);
  if (id) node.id = id;
  node.onclick = action;
  return node;
}

function apply(action, fields, message) {
  return run(async () => {
    profile = await request('/' + profile.id, 'POST', { action, ...fields });
    render();
    return message;
  });
}

function renderTransfers() {
  find('#transfers').replaceChildren(...profile.transfers.map(transfer => {
    const article = element('article');
    article.dataset.transfer = transfer.id;
    article.append(element('h3', transfer.route), element('p', transfer.stage));
    article.append(button('View details', () => {
      selected = transfer.id;
      screen = 'details';
      render();
    }));
    if (!transfer.settled && transfer.stage !== 'FADED') {
      article.append(button('Use sample voucher', () => apply('settle', {
        transfer: transfer.id, value: 'sample'
      }, 'Voucher applied')));
    }
    return article;
  }));
}

function renderDetails() {
  const details = find('#details');
  const item = profile.transfers.find(transfer => transfer.id === selected);
  const fields = { transfer: item.id };
  const state = element('p', item.stage + ' · ' + item.station +
    (item.nextWindow ? ' · Next window' : '') + (item.settled ? ' · Voucher applied' : ''));
  state.id = 'transfer-state';
  details.replaceChildren(element('h3', item.route), state);
  if (item.stage === 'FADED') return;

  if (item.stage !== 'SUNBEAM') details.append(button('Advance phase',
    () => apply('advance', fields, 'Phase advanced'), 'advance'));
  const station = element('select');
  station.id = 'station';
  station.setAttribute('aria-label', 'New station');
  station.append(...stations.map(name => element('option', name)));
  station.value = item.station;
  details.append(station, button('Reroute', () => apply('reroute', { ...fields, value: station.value }, 'Transfer rerouted'), 'reroute'));
  details.append(button('Move to next window', () => apply('delay', fields, 'Transfer postponed'), 'postpone'));
  if (!item.settled) {
    const vouchers = element('select');
    vouchers.id = 'voucher';
    vouchers.setAttribute('aria-label', 'Voucher option');
    vouchers.append(...['sample', ...profile.saved.vouchers].map(name => element('option', name)));
    details.append(vouchers, button('Apply voucher', () => apply('settle', { ...fields, value: vouchers.value }, 'Voucher applied'), 'apply-voucher'));
    details.append(button('Fade transfer', () => apply('fade', fields, 'Transfer faded'), 'fade'));
  }
}

function renderSaved() {
  find('#saved-data').replaceChildren(...Object.entries(groupNames).map(([group, name]) => {
    const panel = element('div');
    const input = element('input');
    input.id = group + '-value';
    input.setAttribute('aria-label', 'New ' + name.toLowerCase() + ' entry');
    panel.append(element('h3', name), input, button('Add', () =>
      apply('add', { group, value: input.value }, 'Saved'), group + '-add'));
    const list = element('ul');
    if (!profile.saved[group].length) list.append(element('li', 'No saved entries'));
    for (const value of profile.saved[group]) {
      const row = element('li', value + ' ');
      row.append(button('Remove', () => apply('remove', { group, value }, 'Removed')));
      list.append(row);
    }
    panel.append(list);
    return panel;
  }));
}

function render() {
  find('#welcome').hidden = Boolean(profile);
  find('#profile').hidden = !profile;
  if (!profile) return;
  find('#profile-label').textContent = profile.label;
  for (const id of ['transfer-list', 'details', 'saved-data']) find('#' + id).hidden = id !== screen;
  if (screen === 'transfer-list') renderTransfers();
  if (screen === 'details') renderDetails();
  if (screen === 'saved-data') renderSaved();
}

find('#enter').onclick = () => run(async () => {
  const id = new URLSearchParams(location.search).get('profile');
  profile = id ? await request('/' + id) : await request('', 'POST');
  owned = !id;
  screen = 'transfer-list';
  render();
});
find('#create').onsubmit = event => {
  event.preventDefault();
  apply('create', { value: find('#route').value }, 'Transfer created');
};
find('#home').onclick = () => { screen = 'transfer-list'; render(); };
find('#saved').onclick = () => { screen = 'saved-data'; render(); };
find('#leave').onclick = () => run(async () => {
  if (owned) await request('/' + profile.id, 'DELETE');
  profile = undefined;
  render();
  return 'Signed out';
});
