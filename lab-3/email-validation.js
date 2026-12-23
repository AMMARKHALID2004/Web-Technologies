const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailInput = document.querySelector('#emailInput');
const emailMessage = document.querySelector('#emailMessage');

emailInput.addEventListener('input', () => {
  const isValid = EMAIL_PATTERN.test(emailInput.value);
  const icon = emailMessage.querySelector('.validation-icon');
  const message = emailMessage.querySelector('span:last-child');

  emailInput.setAttribute('aria-invalid', String(!isValid));
  emailMessage.dataset.state = isValid ? 'valid' : 'invalid';
  icon.textContent = isValid ? '✓' : '!';
  message.textContent = isValid
    ? 'Email address looks valid.'
    : 'Enter a valid email address, such as name@example.com.';
});
