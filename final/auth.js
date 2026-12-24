const AUTH_TOKEN_KEY = 'minimalist-assignment4-token';
const AUTH_USER_KEY = 'minimalist-assignment4-user';

function safeDestination() {
  return new URLSearchParams(location.search).get('next') === 'checkout.html' ? 'checkout.html' : 'index.html';
}

function showAuthError(message) {
  const status = document.querySelector('[data-auth-message]');
  if (status) status.textContent = message;
}

async function submitAccountForm(form) {
  const kind = form.dataset.authForm;
  const name = form.elements.name?.value.trim() || '';
  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const passwordConfirm = form.elements.passwordConfirm?.value;
  if (kind === 'register' && name.length < 3) return showAuthError('Enter your name (at least 3 characters).');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showAuthError('Enter a valid email address.');
  if (password.length < 8 || password.length > 128) return showAuthError('Use a password between 8 and 128 characters.');
  if (kind === 'register' && password !== passwordConfirm) return showAuthError('The passwords do not match.');

  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  showAuthError('');
  try {
    const response = await fetch(`/api/auth/${kind}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(kind === 'register' ? { name, email, password } : { email, password })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Could not complete the account request.');
    sessionStorage.setItem(AUTH_TOKEN_KEY, payload.token);
    sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(payload.user));
    location.assign(safeDestination());
  } catch (error) {
    showAuthError(error.message || 'The shop server could not be reached.');
    submit.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('[data-auth-form]');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    submitAccountForm(form);
  });
});
