const origin = 'http://127.0.0.1:8765';
const response = http.post(origin + '/fixture/profiles', { body: '{}' });
if (!response.ok) throw new Error('Unable to seed a demo profile');
output.profile = JSON.parse(response.body).id;
