const find = selector => document.querySelector(selector);
const categories = {
  specimens: 'Specimens',
  shelves: 'Saved shelves',
  'contact-points': 'Contact points',
  passes: 'Sample passes',
  statements: 'Worksheets'
};
let screen = 'workspaces';
let layout;
let profile;
let busy = false;

function node(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function show(next) {
  screen = next;
  for (const id of ['workspaces', 'profiles', 'actions']) find('#' + id).hidden = id !== screen;
  find('#back').hidden = screen === 'workspaces';
}

function message(text, isError = false) {
  const status = find('#status');
  status.textContent = text;
  status.dataset.error = String(isError);
}

async function run(action) {
  if (busy) return;
  busy = true;
  find('main').setAttribute('aria-busy', 'true');
  message('Working…');
  try {
    message(await action() ?? '');
  } catch (error) {
    message(error.message, true);
  } finally {
    busy = false;
    find('main').setAttribute('aria-busy', 'false');
  }
}

async function showProfiles() {
  const entries = await window.atelier.list(layout);
  const items = entries.map(({ id, label }) => {
    const row = node('li', '');
    const open = node('button', label);
    open.onclick = () => run(async () => {
      profile = await window.atelier.preview(layout, id);
      find('#activity').hidden = true;
      renderActions();
      show('actions');
    });
    const remove = node('button', 'Remove');
    remove.className = 'secondary';
    remove.setAttribute('aria-label', 'Remove ' + label);
    remove.onclick = () => run(async () => {
      await window.atelier.remove(layout, id);
      await showProfiles();
      return 'Profile removed.';
    });
    row.append(open, remove);
    return row;
  });
  find('#profiles-list').replaceChildren(...items);
  show('profiles');
}

function renderActions() {
  find('#profile-name').textContent = profile.label;
  find('[data-category="all"]').disabled = !Object.values(profile.records).some(records => records.length);
  const items = Object.entries(categories).map(([key, title]) => {
    const records = profile.records[key];
    const row = node('li', '');
    const bar = node('div', '');
    const button = node('button', 'Clear ' + title.toLowerCase());
    button.className = 'secondary';
    button.disabled = records.length === 0;
    button.onclick = () => clear(key);
    bar.append(node('strong', title + ' (' + records.length + ')'), button);
    row.append(bar);
    if (records.length) {
      const list = node('ul', '');
      list.append(...records.map(({ label, phase }) => node('li', phase ? label + ' · ' + phase : label)));
      row.append(list);
    }
    return row;
  });
  find('#categories').replaceChildren(...items);
}

function clear(category) {
  return run(async () => {
    const { changes } = await window.atelier.clear(layout, profile.id, category, profile.revision);
    profile = await window.atelier.preview(layout, profile.id);
    renderActions();
    const rows = changes.map(change => {
      const route = change.transitions.map(({ desk, phase }) => desk + ' → ' + phase);
      return node('li', change.label + ' · ' + (route.join(' / ') || 'Removed from ' + categories[change.category].toLowerCase()));
    });
    find('#changes').replaceChildren(...rows);
    find('#activity').hidden = rows.length === 0;
    return 'Cleared ' + changes.length + ' records.';
  });
}

document.querySelectorAll('[data-layout]').forEach(button => {
  button.onclick = () => run(async () => {
    layout = button.dataset.layout;
    await showProfiles();
  });
});
find('#back').onclick = () => run(async () => {
  if (screen === 'actions') await showProfiles();
  else show('workspaces');
});
find('#new-profile').onsubmit = event => {
  event.preventDefault();
  run(async () => {
    await window.atelier.create(layout, find('#label').value);
    event.target.reset();
    await showProfiles();
    return 'Profile added.';
  });
};
find('#refresh').onclick = () => run(async () => {
  profile = await window.atelier.preview(layout, profile.id);
  renderActions();
  return 'Profile refreshed.';
});
find('[data-category="all"]').onclick = () => clear('all');
