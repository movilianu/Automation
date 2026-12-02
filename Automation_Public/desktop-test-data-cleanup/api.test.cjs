const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createDemoApi } = require('./api.cjs');

test('isolates workspaces, supports selective and full cleanup, and retries safely', async t => {
  const server = createDemoApi().listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const path = '/atelier/workspaces/citrine/profiles';
  const fetchApi = (route, method = 'GET', body) => fetch(origin + route, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const added = await fetchApi(path, 'POST', { label: 'Kestrel Sample' });
  assert.equal(added.status, 201);
  const { id, records } = await added.json();
  const profile = path + '/' + id;
  assert.equal((await fetchApi(profile.replace('citrine', 'indigo'))).status, 404);
  assert.equal(records.specimens.length, 3);

  const first = { category: 'specimens', revision: 0 };
  const cleared = await (await fetchApi(profile + '/sweep', 'POST', first)).json();
  assert.deepEqual(cleared.changes.map(item => item.transitions.at(-1).phase), ['DUSTED', 'DUSTED', 'DUSTED']);
  assert.deepEqual(await (await fetchApi(profile + '/sweep', 'POST', first)).json(), cleared);
  assert.equal((await fetchApi(profile + '/sweep', 'POST', { category: 'all', revision: 0 })).status, 409);
  assert.equal((await (await fetchApi(profile)).json()).records.shelves.length, 2);

  const all = await fetchApi(profile + '/sweep', 'POST', { category: 'all', revision: 1 });
  assert.equal(all.status, 200);
  assert.equal((await all.json()).changes.length, 5);
  assert.ok(Object.values((await (await fetchApi(profile)).json()).records).every(items => !items.length));
  assert.equal((await fetchApi(profile, 'DELETE')).status, 200);
  assert.equal((await fetchApi(profile)).status, 404);
});
