const origin = 'http://127.0.0.1:8765';
export const fixtureUrl = origin + '/trail';

async function request(path, method, data) {
  const response = await fetch(origin + '/fixture/profiles' + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

export const seedProfile = () => request('', 'POST');
export const readProfile = id => request('/' + id, 'GET');
export const updateProfile = (id, fields) => request('/' + id, 'POST', fields);
export const removeProfile = id => request('/' + id, 'DELETE');
