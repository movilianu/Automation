import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const staticFiles = new Map([
  ['/trail', ['index.html', 'text/html']],
  ['/trail.js', ['trail.js', 'text/javascript']],
  ['/trail.css', ['trail.css', 'text/css']]
]);
const stages = ['WISP', 'LANTERN', 'SUNBEAM'];
const groups = ['waypoints', 'cubbies', 'vouchers', 'ledgers'];
const stations = ['Amber arch', 'Fern kiosk', 'Ivory booth'];

function newTransfer(route) {
  return { id: randomUUID(), route, stage: stages[0], station: stations[0], nextWindow: false, settled: false };
}

function changeTransfer(item, action, value, profile) {
  if (item.stage === 'FADED') return 'A faded transfer cannot be changed';
  if (action === 'advance') {
    const next = stages[stages.indexOf(item.stage) + 1];
    if (!next) return 'This transfer is already at its last phase';
    item.stage = next;
  } else if (action === 'reroute' && stations.includes(value)) {
    item.station = value;
  } else if (action === 'delay') {
    item.nextWindow = true;
  } else if (action === 'fade' && !item.settled) {
    item.stage = 'FADED';
  } else if (action === 'settle' && !item.settled && (value === 'sample' || profile.saved.vouchers.includes(value))) {
    item.settled = true;
  } else {
    return 'This action cannot be applied';
  }
}

export function createFixture() {
  const profiles = new Map();
  return createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://127.0.0.1');
    const reply = (code, payload) => {
      response.writeHead(code, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(payload));
    };
    try {
      if (request.method === 'GET' && staticFiles.has(pathname)) {
        const [file, type] = staticFiles.get(pathname);
        const contents = await readFile(new URL(file, import.meta.url));
        return response.writeHead(200, {
          'Content-Type': type + '; charset=utf-8',
          'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'"
        }).end(contents);
      }
      if (request.method === 'POST' && pathname === '/fixture/profiles') {
        const profile = {
          id: randomUUID(),
          label: 'Indigo Swallow',
          transfers: [newTransfer('Arch to kiosk')],
          saved: Object.fromEntries(groups.map(name => [name, []]))
        };
        profiles.set(profile.id, profile);
        return reply(201, profile);
      }
      const match = /^\/fixture\/profiles\/([0-9a-f-]+)$/.exec(pathname);
      const profile = match && profiles.get(match[1]);
      if (!profile) return reply(404, { error: 'Fixture profile not found' });
      if (request.method === 'GET') return reply(200, profile);
      if (request.method === 'DELETE') {
        profiles.delete(profile.id);
        return reply(200, { id: profile.id });
      }
      if (request.method !== 'POST') return reply(405, { error: 'Method not supported' });
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 4096) return reply(413, { error: 'Fixture request is too large' });
      }
      const { action, transfer, value, group } = JSON.parse(body);
      if (profiles.get(profile.id) !== profile) return reply(404, { error: 'Fixture profile was removed' });
      if (action === 'create' && ['Arch to kiosk', 'Kiosk to booth', 'Booth to arch'].includes(value)) {
        profile.transfers.push(newTransfer(value));
      } else if (['add', 'remove'].includes(action) && groups.includes(group) &&
                 typeof value === 'string' && value.trim() && value.length <= 60) {
        const items = profile.saved[group];
        profile.saved[group] = action === 'add'
          ? [...new Set([...items, value.trim()])]
          : items.filter(item => item !== value);
      } else {
        const item = profile.transfers.find(item => item.id === transfer);
        const error = item ? changeTransfer(item, action, value, profile) : 'Unknown fixture action or transfer';
        if (error) return reply(409, { error });
      }
      return reply(200, profile);
    } catch (error) {
      if (!response.headersSent) reply(error instanceof SyntaxError ? 400 : 500, { error: 'Fixture request failed' });
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  createFixture().listen(8765, '127.0.0.1', () => console.log('Transfer Demo: http://127.0.0.1:8765/trail'));
}
