const AUTH_KEY = 'aa-v5-authenticated';

// The landing page is the public entry point. Returning signed-in users continue to the dashboard.
if (localStorage.getItem(AUTH_KEY) === 'true') location.replace('dashboard.html');

const form = document.querySelector('#landingLoginForm');
const password = document.querySelector('#landingPassword');
const status = document.querySelector('.landing-status');

document.querySelector('.landing-eye').addEventListener('click', event => {
  password.type = password.type === 'password' ? 'text' : 'password';
  event.currentTarget.setAttribute('aria-label', password.type === 'password' ? 'Show password' : 'Hide password');
});

function enterDashboard(message) {
  localStorage.setItem(AUTH_KEY, 'true');
  status.textContent = message;
  setTimeout(() => { location.href = 'dashboard.html'; }, 500);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  enterDashboard('Welcome back — opening your dashboard…');
});

document.querySelector('#createAccount').addEventListener('click', () => enterDashboard('Your demo account is ready…'));
document.querySelector('.landing-menu').addEventListener('click', () => document.querySelector('.landing-nav').classList.toggle('open'));
