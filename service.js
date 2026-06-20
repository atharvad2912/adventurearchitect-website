const AUTH_KEY = 'aa-v5-authenticated';
if (localStorage.getItem(AUTH_KEY) !== 'true') location.replace('index.html');
const service = document.body.dataset.service;
const names = { hotels:'Hotels', airbnb:'Airbnb', villas:'Villas', buses:'Buses', trains:'Trains', cruise:'Cruise' };
document.querySelector('[data-service-name]').textContent = names[service] || 'Travel';
document.querySelector('.service-search-form').addEventListener('submit', event => { event.preventDefault(); document.querySelector('.service-message').textContent = `Searching the best ${names[service]} options for your adventure…`; });
document.querySelector('.service-logout').addEventListener('click', () => { localStorage.removeItem(AUTH_KEY); location.replace('index.html'); });
