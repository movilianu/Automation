const { createServer } = require('node:http');
const { randomUUID } = require('node:crypto');

const initialPhases = ['GLIMMER', 'THIMBLE', 'QUILL'];
const progression = [
  ['THIMBLE', 'Intake desk'],
  ['QUILL', 'Routing desk'],
  ['DUSTED', 'Archive desk']
];
const categories = ['specimens', 'shelves', 'contact-points', 'passes', 'statements'];

function makeProfile(label) {
  return {
    id: randomUUID(),
    label,
    revision: 0,
    records: {
      specimens: initialPhases.map((phase, index) => ({
        id: 'item-' + randomUUID(), label: ['Mint tile', 'Cloud ribbon', 'Amber bead'][index], phase
      })),
      shelves: [{ label: 'Satin cabinet' }, { label: 'Mallow nook' }],
      'contact-points': [{ label: 'West conservatory' }],
      passes: [{ label: 'Violet sample pass' }],
      statements: [{ label: 'Orchard worksheet' }]
    },
    completed: new Map()
  };
}

function snapshot(profile) {
  const { completed, ...output } = profile;
  return output;
}

async function bodyOf(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 4096) throw new Error('Request body is too large');
  }
  return JSON.parse(body);
}

function sweep(profile, category) {
  const changes = [];
  for (const key of category === 'all' ? categories : [category]) {
    const records = profile.records[key].splice(0);
    for (const record of records) {
      const transitions = key === 'specimens'
        ? progression.slice(initialPhases.indexOf(record.phase)).map(([phase, desk]) => ({ phase, desk }))
        : [];
      changes.push({ category: key, label: record.label, transitions });
    }
  }
  return changes;
}

function createDemoApi() {
  const workspaces = new Map([
    ['citrine', new Map()], ['indigo', new Map()]
  ]);
  for (const [name, profiles] of workspaces) {
    for (const label of name === 'citrine' ? ['Marble Finch', 'Clover Wren'] : ['Willow Lark']) {
      const profile = makeProfile(label);
      profiles.set(profile.id, profile);
    }
  }

  return createServer(async (request, response) => {
    const reply = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(data));
    };
    const match = /^\/atelier\/workspaces\/(citrine|indigo)\/profiles(?:\/([a-z0-9-]+)(\/sweep)?)?$/.exec(request.url);
    if (!match) return reply(404, { error: 'Unknown demo route' });
    const [, workspace, id, operation] = match;
    const profiles = workspaces.get(workspace);
    const method = request.method;

    if (!id && method === 'GET') {
      return reply(200, [...profiles.values()].map(({ id, label }) => ({ id, label })));
    }
    if (!id && method === 'POST') {
      try {
        const { label } = await bodyOf(request);
        if (typeof label !== 'string' || !label.trim() || label.trim().length > 60) {
          return reply(400, { error: 'Enter a profile name with 1 to 60 characters' });
        }
        const profile = makeProfile(label.trim());
        profiles.set(profile.id, profile);
        return reply(201, snapshot(profile));
      } catch {
        return reply(400, { error: 'Expected a JSON profile' });
      }
    }

    const profile = profiles.get(id);
    if (!profile) return reply(404, { error: 'Profile does not exist in this workspace' });
    if (!operation && method === 'GET') return reply(200, snapshot(profile));
    if (!operation && method === 'DELETE') {
      profiles.delete(id);
      return reply(200, { id });
    }
    if (operation && method === 'POST') {
      try {
        const { category, revision } = await bodyOf(request);
        if (!['all', ...categories].includes(category) || !Number.isInteger(revision)) {
          return reply(400, { error: 'Expected a valid category and revision' });
        }
        if (profiles.get(id) !== profile) return reply(404, { error: 'Profile was deleted' });
        const key = category + ':' + revision;
        if (profile.completed.has(key)) return reply(200, profile.completed.get(key));
        if (revision !== profile.revision) return reply(409, { error: 'Refresh the profile before clearing data' });
        const changes = sweep(profile, category);
        profile.revision += 1;
        const result = { changes, revision: profile.revision };
        profile.completed.set(key, result);
        return reply(200, result);
      } catch {
        return reply(400, { error: 'Expected a JSON sweep request' });
      }
    }
    reply(405, { error: 'Method not supported' });
  });
}

module.exports = { createDemoApi };
