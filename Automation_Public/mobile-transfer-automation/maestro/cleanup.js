if (output.profile) {
  const response = http.delete('http://127.0.0.1:8765/fixture/profiles/' + output.profile);
  if (!response.ok) throw new Error('Unable to remove the demo profile');
}
