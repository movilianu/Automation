import { once } from 'node:events';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFixture } from '../serve.mjs';

test('seeded transfers have an isolated lifecycle and are removed by teardown', async t => {
  const service = createFixture().listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => service.close(resolve)));
  await once(service, 'listening');
  const endpoint = 'http://127.0.0.1:' + service.address().port + '/fixture/profiles';
  const post = (url, body) => fetch(url, { method: 'POST', body: JSON.stringify(body) });
  const profile = await (await post(endpoint)).json();
  const second = await (await post(endpoint)).json();
  assert.notEqual(profile.id, second.id);
  const own = endpoint + '/' + profile.id;
  const transfer = profile.transfers[0].id;
  assert.equal((await post(own, { action: 'advance', transfer })).status, 200);
  assert.equal((await post(own, { action: 'fade', transfer })).status, 200);
  assert.equal((await post(own, { action: 'advance', transfer })).status, 409);
  assert.equal((await fetch(endpoint + '/' + second.id)).status, 200);
  assert.equal((await fetch(own, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(own)).status, 404);
});
