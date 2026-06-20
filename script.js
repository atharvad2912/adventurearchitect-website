// Adventure Architect — dependency-free, data-driven interactions.
if (localStorage.getItem('aa-v5-authenticated') !== 'true') location.replace('index.html');
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const airports = [
  { city: 'Mumbai', country: 'India', airport: 'Chhatrapati Shivaji Maharaj International Airport', code: 'BOM', group: 'Recent searches' },
  { city: 'London', country: 'United Kingdom', airport: 'Heathrow Airport', code: 'LHR', group: 'Recent searches' },
  { city: 'Dubai', country: 'United Arab Emirates', airport: 'Dubai International Airport', code: 'DXB', group: 'Popular destinations' },
  { city: 'Paris', country: 'France', airport: 'Charles de Gaulle Airport', code: 'CDG', group: 'Popular destinations' },
  { city: 'Singapore', country: 'Singapore', airport: 'Changi Airport', code: 'SIN', group: 'Trending routes' },
  { city: 'New York', country: 'United States', airport: 'John F. Kennedy International Airport', code: 'JFK', group: 'Trending routes' }
];

const flights = [
  { airline:'British Airways', logo:'BA', color:'#173a77', number:'BA 139', aircraft:'Boeing 787-9', depart:'02:30', arrive:'07:55', duration:595, stops:'Non Stop', via:'Direct', terminal:'T2 → T5', price:61483, original:72450, discount:15, seats:1, badge:'Best Value', badgeClass:'value', amenities:['Wi-Fi','Meals','USB','Refundable'], co2:'11% less CO₂' },
  { airline:'Emirates', logo:'EK', color:'#d91d32', number:'EK 504', aircraft:'Airbus A380', depart:'03:40', arrive:'14:30', duration:860, stops:'1 Stop', via:'DXB · 2h 50m', terminal:'T2 → T3', price:57790, original:65630, discount:12, seats:3, badge:'Most Loved', badgeClass:'value', amenities:['Wi-Fi','Flatbed','Meals','Refundable'], co2:'Route average CO₂' },
  { airline:'Qatar Airways', logo:'QR', color:'#681a42', number:'QR 556', aircraft:'Boeing 777-300ER', depart:'01:10', arrive:'09:25', duration:765, stops:'1 Stop', via:'DOH · 2h 10m', terminal:'T2 → T4', price:57510, original:63900, discount:10, seats:5, badge:'Fastest', badgeClass:'fast', amenities:['Wi-Fi','Meals','Lounge','Refundable'], co2:'8% less CO₂' },
  { airline:'IndiGo', logo:'6E', color:'#173a91', number:'6E 123', aircraft:'Airbus A321neo', depart:'05:45', arrive:'14:45', duration:630, stops:'1 Stop', via:'DEL · 1h 35m', terminal:'T2 → T3', price:44344, original:48200, discount:8, seats:4, badge:'Cheapest', badgeClass:'value', amenities:['Meals','USB','Streaming'], co2:'18% less CO₂' },
  { airline:'Air India', logo:'AI', color:'#e21e2c', number:'AI 129', aircraft:'Boeing 787-8', depart:'07:20', arrive:'12:30', duration:580, stops:'Non Stop', via:'Direct', terminal:'T2 → T2', price:53508, original:58800, discount:9, seats:2, badge:'Great timing', badgeClass:'fast', amenities:['Wi-Fi','Meals','USB','Refundable'], co2:'14% less CO₂' }
];

const toast = $('.toast');
function showToast(message) {
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2700);
}

// Dark mode follows a saved choice, otherwise the operating-system preference.
const savedTheme = localStorage.getItem('aa-theme');
const initialTheme = savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = initialTheme;
function syncThemeButton() { const dark = document.documentElement.dataset.theme === 'dark'; $('.theme-toggle span').textContent = dark ? '☾' : '☼'; $('.theme-toggle').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); }
syncThemeButton();
$('.theme-toggle').addEventListener('click', () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; localStorage.setItem('aa-theme', next); syncThemeButton(); });

// Sticky navigation and responsive menu.
addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 28), { passive:true });
$('.menu-toggle').addEventListener('click', event => { const open = $('.main-nav').classList.toggle('open'); event.currentTarget.setAttribute('aria-expanded', open); });
$$('.main-nav a').forEach(link => link.addEventListener('click', () => $('.main-nav').classList.remove('open')));

// Profile menu, explicit back navigation, and a local demo login state.
$('.profile').addEventListener('click', event => {
  event.stopPropagation();
  const menu = $('.profile-menu');
  const open = menu.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', open);
});
document.addEventListener('click', event => { if (!event.target.closest('.profile-wrap')) $('.profile-menu').classList.remove('open'); });
$('.back-button').addEventListener('click', () => {
  if (document.referrer && document.referrer !== location.href) history.back();
  else location.href = 'dashboard.html';
});
$('[data-action="logout"]').addEventListener('click', () => {
  localStorage.removeItem('aa-v5-authenticated');
  sessionStorage.setItem('aa-logout-message', 'You have been logged out safely.');
  location.replace('index.html');
});

// Airport autocomplete supports mouse and keyboard selection.
function suggestionMarkup(items) {
  let group = '';
  return items.map(item => {
    const heading = item.group !== group ? `<div class="suggestion-group">${group = item.group}</div>` : '';
    return `${heading}<button type="button" class="suggestion" role="option" data-code="${item.code}" data-city="${item.city}"><i>✈</i><span><b>${item.city}</b><small>${item.airport} · ${item.country}</small></span><b>${item.code}</b></button>`;
  }).join('');
}
function setupAutocomplete(input, panel) {
  let active = -1;
  function render() {
    const query = input.value.toLowerCase().replace(/\(.+\)/, '').trim();
    const matches = airports.filter(item => `${item.city} ${item.country} ${item.airport} ${item.code}`.toLowerCase().includes(query)).slice(0, 6);
    panel.innerHTML = suggestionMarkup(matches.length ? matches : airports.slice(0, 5));
    panel.classList.add('open'); active = -1;
    $$('.suggestion', panel).forEach(button => button.addEventListener('click', () => select(button)));
  }
  function select(button) { input.value = `${button.dataset.city} (${button.dataset.code})`; panel.classList.remove('open'); input.closest('.airport-field').querySelector(':scope > small').textContent = airports.find(item => item.code === button.dataset.code).airport; }
  input.addEventListener('focus', render); input.addEventListener('input', render);
  input.addEventListener('keydown', event => {
    const options = $$('.suggestion', panel);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); active = event.key === 'ArrowDown' ? Math.min(active + 1, options.length - 1) : Math.max(active - 1, 0); options.forEach((item,index) => item.setAttribute('aria-selected', index === active)); options[active]?.focus(); }
    if (event.key === 'Escape') panel.classList.remove('open');
  });
}
setupAutocomplete($('#fromInput'), $('#fromSuggestions')); setupAutocomplete($('#toInput'), $('#toSuggestions'));
document.addEventListener('click', event => { if (!event.target.closest('.airport-field')) $$('.suggestions').forEach(panel => panel.classList.remove('open')); });

// Swap route values with a smooth half-turn.
$('.swap').addEventListener('click', event => { const from = $('#fromInput'); const to = $('#toInput'); [from.value, to.value] = [to.value, from.value]; event.currentTarget.animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'}); });

// Calendar includes low-fare, weekend and holiday states.
const calendar = $('#calendar');
const calendarGrid = $('#calendarGrid');
for (let day = 1; day <= 31; day += 1) {
  const date = new Date(2026, 4, day); const button = document.createElement('button'); button.type = 'button'; button.className = 'day'; button.textContent = day;
  if ([0,6].includes(date.getDay())) button.classList.add('weekend'); if ([6,12,20,27].includes(day)) button.classList.add('low'); if ([1,25].includes(day)) { button.classList.add('holiday'); button.title = day === 1 ? 'Labour Day' : 'Spring Bank Holiday'; }
  button.addEventListener('click', () => { const target = calendar.dataset.target; $$('.day').forEach(item => item.classList.remove('selected')); button.classList.add('selected'); $(`#${target}Value`).textContent = `${day} May, 2026`; calendar.classList.remove('open'); }); calendarGrid.appendChild(button);
}
$$('.date-field').forEach(button => button.addEventListener('click', () => { calendar.dataset.target = button.dataset.date; calendar.classList.toggle('open'); $('.traveler-popover').classList.remove('open'); }));

// Traveler count and class popover.
let travelers = 1;
$('.travelers-field').addEventListener('click', event => { const open = $('.traveler-popover').classList.toggle('open'); event.currentTarget.setAttribute('aria-expanded', open); calendar.classList.remove('open'); });
$$('.stepper').forEach(button => button.addEventListener('click', () => { travelers = Math.max(1, Math.min(9, travelers + Number(button.dataset.step))); $('#travelerCount').textContent = travelers; $('.travelers-field strong').textContent = `${travelers} Traveler${travelers > 1 ? 's' : ''}`; }));
$('#cabin').addEventListener('change', event => $('.travelers-field em').textContent = event.target.value);

$$('.trip-tabs button').forEach(button => button.addEventListener('click', () => { $$('.trip-tabs button').forEach(item => { item.classList.remove('active'); item.setAttribute('aria-selected','false'); }); button.classList.add('active'); button.setAttribute('aria-selected','true'); if (button.dataset.trip === 'Round Trip') $('#returnValue').textContent = '27 May, 2026'; }));

function formatMoney(amount) { return `₹ ${amount.toLocaleString('en-IN')}`; }
function flightCard(flight, index) {
  const hours = Math.floor(flight.duration / 60), mins = flight.duration % 60;
  return `<article class="flight-card flight-${index + 1}" data-index="${index}"><div class="badges"><span class="badge ${flight.badgeClass}">${flight.badge}</span><span class="badge">${flight.discount}% off</span></div><div class="airline"><span class="airline-logo logo-${index + 1}">${flight.logo}</span><div><h3>${flight.airline}</h3><p>${flight.number} · ${flight.aircraft}</p><div class="amenities" aria-label="Amenities"><span title="Wi-Fi">⌁</span><span title="Meal">♨</span><span title="Power">⌁</span><span title="Entertainment">◉</span></div></div></div><div class="times"><div class="time"><strong>${flight.depart}</strong><span>BOM</span><small>Chhatrapati Shivaji<br>Terminal ${flight.terminal.split('→')[0].trim()}</small></div><div class="route"><p>${hours}h ${mins ? `${mins}m` : ''}</p><div class="route-line"><span></span></div><small>${flight.stops}</small></div><div class="time"><strong>${flight.arrive}</strong><span>LHR</span><small>Heathrow Airport<br>Terminal ${flight.terminal.split('→')[1].trim()}</small></div></div><div class="fare"><s>${formatMoney(flight.original)}</s><strong>${formatMoney(flight.price)}</strong><span class="seats">${flight.seats} seat${flight.seats > 1 ? 's' : ''} left at this price</span><button class="select-flight" type="button">Select Flight</button></div><div class="flight-meta">${flight.amenities.map(item => `<span>✓ ${item}</span>`).join('')}<span>♻ ${flight.co2}</span><span>Terminal ${flight.terminal}</span></div></article>`;
}
function renderFlights(list = flights) { $('#flightList').innerHTML = list.map((flight,index) => flightCard(flight,index)).join(''); bindSelectButtons(list); }
function bindSelectButtons(list) { $$('.select-flight').forEach((button,index) => button.addEventListener('click', () => { $$('.flight-card').forEach(card => card.classList.remove('selected')); button.closest('.flight-card').classList.add('selected'); const selected = list[index]; $('#baseFare').textContent = formatMoney(selected.price); $('#grandTotal').textContent = formatMoney(selected.price + 7284); localStorage.setItem('selectedFlight', JSON.stringify({ airline:selected.airline, logo:selected.logo, color:selected.color, number:selected.number, aircraft:selected.aircraft, fromCity:'Mumbai', fromCode:'BOM', toCity:'London', toCode:'LHR', depart:selected.depart, arrive:selected.arrive, duration:selected.duration, stops:selected.stops, date:'20 May, 2026', basePrice:selected.price })); showToast(`${selected.airline} selected — opening fare options…`); setTimeout(() => { location.href = 'flight-details.html'; }, 500); })); }
renderFlights();

function showSkeletons() { $('#flightList').innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>'; }
$('#flightSearch').addEventListener('submit', event => { event.preventDefault(); if (!$('#fromInput').value.trim() || !$('#toInput').value.trim()) { showToast('Choose both departure and destination airports.'); return; } showSkeletons(); showToast('Searching live-style demo fares…'); setTimeout(() => { renderFlights(); $('#results').scrollIntoView({behavior:'smooth'}); }, 850); });

// Sort controls update the same source data without mutating it.
$('#sortTop').addEventListener('change', event => { const sorted = [...flights]; if (event.target.value === 'price') sorted.sort((a,b) => a.price - b.price); if (event.target.value === 'duration') sorted.sort((a,b) => a.duration - b.duration); showSkeletons(); setTimeout(() => renderFlights(sorted), 380); });
$$('.filters button').forEach(button => button.addEventListener('click', () => showToast(`${button.textContent.trim()} options opened in demo mode.`)));

// Generic demo actions, newsletter feedback and scroll reveals.
$$('[data-toast]').forEach(button => button.addEventListener('click', () => showToast(button.dataset.toast)));
$('#newsletterForm').addEventListener('submit', event => { event.preventDefault(); showToast('Welcome to the private dispatch.'); event.currentTarget.reset(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold:.1 });
$$('.reveal').forEach(element => observer.observe(element));

// Close floating surfaces with Escape for keyboard accessibility.
document.addEventListener('keydown', event => { if (event.key === 'Escape') { calendar.classList.remove('open'); $('.traveler-popover').classList.remove('open'); $$('.suggestions').forEach(panel => panel.classList.remove('open')); } });
