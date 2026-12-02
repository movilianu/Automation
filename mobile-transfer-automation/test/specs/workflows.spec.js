import assert from 'node:assert/strict';
import { $, $$ } from '@wdio/globals';
import { TrailPage } from '../pages/trail.page.js';
import { seedProfile, readProfile, updateProfile, removeProfile } from '../support/fixture.js';

describe('Mobile transfer workflows', () => {
  const trail = new TrailPage();
  let profile;

  beforeEach(async () => { profile = await seedProfile(); });
  afterEach(async () => {
    if (profile) await removeProfile(profile.id);
    profile = undefined;
  });

  it('creates a transfer and advances it across three phases', async () => {
    await trail.open(profile.id);
    await trail.choose('#route', 'Kiosk to booth');
    await trail.action('button=Create transfer', 'Transfer created');
    const created = (await readProfile(profile.id)).transfers.at(-1);
    assert.equal(created.route, 'Kiosk to booth');
    await trail.showTransfer(created.id);
    await trail.action('#advance', 'Phase advanced');
    assert.match(await $('#transfer-state').getText(), /LANTERN/);
    await trail.action('#advance', 'Phase advanced');
    assert.equal((await readProfile(profile.id)).transfers.at(-1).stage, 'SUNBEAM');
  });

  it('reroutes to two destinations, postpones, and fades a pending transfer', async () => {
    await trail.open(profile.id);
    await trail.showTransfer(profile.transfers[0].id);
    for (const station of ['Fern kiosk', 'Ivory booth']) {
      await trail.choose('#station', station);
      await trail.action('#reroute', 'Transfer rerouted');
      assert.ok((await $('#transfer-state').getText()).includes(station));
    }
    await trail.action('#postpone', 'Transfer postponed');
    assert.equal((await readProfile(profile.id)).transfers[0].nextWindow, true);
    await trail.action('#fade', 'Transfer faded');
    assert.match(await $('#transfer-state').getText(), /FADED/);
    assert.equal(await $('#reroute').isExisting(), false);
  });

  it('applies a sample voucher from the transfer list', async () => {
    await trail.open(profile.id);
    await trail.action('button=Use sample voucher', 'Voucher applied');
    assert.equal((await readProfile(profile.id)).transfers[0].settled, true);
  });

  it('applies a saved voucher from the details view', async () => {
    await updateProfile(profile.id, { action: 'add', group: 'vouchers', value: 'Elm token' });
    await trail.open(profile.id);
    await trail.showTransfer(profile.transfers[0].id);
    await trail.choose('#voucher', 'Elm token');
    await trail.action('#apply-voucher', 'Voucher applied');
    assert.match(await $('#transfer-state').getText(), /Voucher applied/);
    assert.equal(await $('#fade').isExisting(), false);
  });

  it('checks empty state, rejects missing data and adds/removes all four saved groups', async () => {
    await trail.open(profile.id);
    await $('#saved').click();
    assert.equal((await $$('li=No saved entries')).length, 4);
    await trail.action('#waypoints-add', 'Unknown fixture action or transfer');
    for (const group of ['waypoints', 'cubbies', 'vouchers', 'ledgers']) {
      await $('#' + group + '-value').setValue('Blue marker');
      await trail.action('#' + group + '-add', 'Saved');
      assert.deepEqual((await readProfile(profile.id)).saved[group], ['Blue marker']);
      await trail.action('button=Remove', 'Removed');
      assert.deepEqual((await readProfile(profile.id)).saved[group], []);
    }
    await trail.action('#leave', 'Signed out');
    assert.equal(await $('#enter').isDisplayed(), true);
  });
});
