const AUTH_KEY = 'aa-v5-authenticated';
if (localStorage.getItem(AUTH_KEY) !== 'true') location.replace('index.html');
document.querySelector('.dashboard-logout').addEventListener('click', () => { localStorage.removeItem(AUTH_KEY); sessionStorage.clear(); location.replace('index.html'); });
