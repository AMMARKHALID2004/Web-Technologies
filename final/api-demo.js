document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('[data-run-api]');
  const status = document.querySelector('[data-api-status]');
  const output = document.querySelector('[data-api-response]');
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Loading…';
    output.textContent = '';
    try {
      const response = await fetch('/api/products', { headers: { Accept: 'application/json' } });
      const payload = await response.json();
      status.textContent = `${response.status} ${response.statusText}`;
      status.classList.toggle('api-status-success', response.ok);
      status.classList.toggle('api-status-error', !response.ok);
      output.textContent = JSON.stringify(payload, null, 2);
    } catch {
      status.textContent = 'Unavailable';
      status.classList.remove('api-status-success');
      status.classList.add('api-status-error');
      output.textContent = 'Could not connect. Start the Express server and seed MongoDB first.';
    } finally {
      button.disabled = false;
    }
  });
});
