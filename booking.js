// Shared booking-flow engine. Every new booking page declares its step with data-booking-page.
const page = document.body.dataset.bookingPage;
const AUTH_KEY = 'aa-v5-authenticated';
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const money = value => `₹ ${Math.round(value).toLocaleString('en-IN')}`;
const flight = read('selectedFlight');
const cabin = read('selectedCabin');
const seat = read('selectedSeat');
const passenger = read('passengerDetails');
let addons = read('selectedAddons') || [];

if (localStorage.getItem(AUTH_KEY) !== 'true') location.replace('index.html');
if(page==='payment'&&!flight)location.replace('flights.html');
if(page==='payment'&&flight&&(!cabin||!seat))location.replace('seat-selection.html');
const required = { details:[flight,'flights.html'], seats:[cabin,'flight-details.html'], passenger:[seat,'seat-selection.html'], addons:[passenger,'passenger-details.html'], payment:[flight&&cabin&&seat,'seat-selection.html'], confirmation:[localStorage.getItem('paymentMethod')&&localStorage.getItem('totalPaid')&&read('bookingConfirmation'),'payment.html'] };
if (required[page] && !required[page][0]) location.replace(required[page][1]);

function calculateFare(discount = read('fareSummary')?.discount || 0) {
  const base = flight?.basePrice || 0;
  const upgrade = cabin?.upgrade || 0;
  const seatCharge = seat?.price || 0;
  const addonTotal = addons.reduce((sum,item) => sum + item.price, 0);
  const subtotal = base + upgrade + seatCharge + addonTotal;
  const taxes = Math.round(subtotal * .18);
  const convenience = 799;
  const total = subtotal + taxes + convenience - discount;
  const summary = { base, upgrade, seatCharge, addonTotal, taxes, convenience, discount, total };
  write('fareSummary', summary); return summary;
}

function flightSummary() {
  if (!flight) return '';
  const durationHours = Math.floor(flight.duration / 60), durationMinutes = flight.duration % 60;
  return `<article class="booking-flight-card"><span class="booking-airline-logo">${flight.logo}</span><div><strong>${flight.airline}</strong><small>${flight.number} · ${flight.aircraft}</small></div><div class="booking-time"><strong>${flight.depart}</strong><small>${flight.fromCity} (${flight.fromCode})</small></div><div class="booking-route"><span>${durationHours}h ${durationMinutes}m</span><i></i><small>${flight.stops}</small></div><div class="booking-time"><strong>${flight.arrive}</strong><small>${flight.toCity} (${flight.toCode})</small></div><div><small>${flight.date}</small><strong>${money(flight.basePrice)}</strong></div></article>`;
}

function fareMarkup(summary = calculateFare()) {
  return `<h2>Fare Summary</h2><dl><div><dt>Base fare</dt><dd>${money(summary.base)}</dd></div><div><dt>Cabin upgrade</dt><dd>${money(summary.upgrade)}</dd></div><div><dt>Seat charge</dt><dd>${money(summary.seatCharge)}</dd></div><div><dt>Add-ons</dt><dd>${money(summary.addonTotal)}</dd></div><div><dt>Taxes (18%)</dt><dd>${money(summary.taxes)}</dd></div><div><dt>Convenience fee</dt><dd>${money(summary.convenience)}</dd></div><div class="discount-row"><dt>Discount</dt><dd>− ${money(summary.discount)}</dd></div></dl><div class="booking-total"><span>Grand Total</span><strong>${money(summary.total)}</strong></div>`;
}

function initCommon() {
  document.querySelector('[data-flight-summary]')?.insertAdjacentHTML('beforeend', flightSummary());
  const fareBox = document.querySelector('[data-fare-summary]'); if (fareBox) fareBox.innerHTML = fareMarkup();
  document.querySelectorAll('.booking-logout').forEach(button => button.addEventListener('click', () => { localStorage.removeItem(AUTH_KEY); location.replace('index.html'); }));
}

function initDetails() {
  const cabins = [
    {name:'Economy',upgrade:0,bags:'7kg cabin + 15kg check-in',meal:'Paid meals',seat:'Standard legroom',refund:'Partial / non-refundable',remaining:18,features:['Cabin baggage','Standard seat','Basic support'],tone:'economy'},
    {name:'Premium Economy',upgrade:8000,bags:'7kg cabin + 25kg check-in',meal:'Complimentary meal',seat:'Extra legroom',refund:'Partial refund',remaining:9,features:['Priority boarding','Extra legroom','Meal included'],tone:'premium',badge:'Recommended'},
    {name:'Business',upgrade:35000,bags:'12kg cabin + 35kg check-in',meal:'Premium meals',seat:'Recliner / lie-flat',refund:'Flexible refund',remaining:5,features:['Lounge access','Priority check-in','Premium meal','Extra baggage'],tone:'business'},
    {name:'First Class',upgrade:75000,bags:'15kg cabin + 45kg check-in',meal:'Luxury dining',seat:'Private suite',refund:'Fully flexible',remaining:2,features:['Private cabin','Luxury lounge','Chauffeur option','Premium dining'],tone:'first',badge:'Luxury'}
  ];
  document.querySelector('#cabinGrid').innerHTML = cabins.map((item,index) => `<article class="cabin-card ${item.tone}">${item.badge?`<span class="cabin-badge">${item.badge}</span>`:''}<div class="cabin-image cabin-image-${index+1}"></div><p class="eyebrow">${item.remaining} seats remaining</p><h3>${item.name}</h3><p>${item.seat}</p><div class="cabin-price"><strong>${money(flight.basePrice + item.upgrade)}</strong><s>${money((flight.basePrice + item.upgrade)*1.16)}</s></div><ul><li>▣ ${item.bags}</li><li>♨ ${item.meal}</li><li>⌑ ${item.refund}</li>${item.features.map(feature=>`<li>✓ ${feature}</li>`).join('')}</ul><button class="primary-button cabin-select" data-index="${index}">Select ${item.name}</button></article>`).join('');
  document.querySelectorAll('.cabin-select').forEach(button => button.addEventListener('click', () => { const chosen = cabins[Number(button.dataset.index)]; write('selectedCabin',{class:chosen.name,upgrade:chosen.upgrade,price:flight.basePrice+chosen.upgrade,facilities:chosen.features,baggage:chosen.bags}); localStorage.removeItem('selectedSeat'); location.href='seat-selection.html'; }));
}

const seatConfigs = {
  'Economy':{rows:[12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28],groups:['ABC','DEF'],base:0,extra:[12,13],premium:[14,15]},
  'Premium Economy':{rows:[6,7,8,9,10,11],groups:['AB','CDEF','GH'],base:1500,extra:[6,7],premium:[8,9]},
  'Business':{rows:[1,2,3,4,5],groups:['A','BC','D'],base:5000,extra:[1,2],premium:[3,4,5]},
  'First Class':{rows:[1,2],groups:['A','F'],base:15000,extra:[1],premium:[2]}
};

function initSeats() {
  const config = seatConfigs[cabin.class];
  document.querySelector('[data-cabin-name]').textContent = cabin.class;
  const map = document.querySelector('#seatMap'); map.className = `seat-map ${cabin.class.toLowerCase().replaceAll(' ','-')}`;
  let html = `<div class="aircraft-nose">${cabin.class === 'First Class' ? 'PRIVATE SUITES' : 'FRONT'}</div>`;
  config.rows.forEach((row,rowIndex) => { html += `<div class="seat-row"><b>${row}</b>`; config.groups.forEach((group,groupIndex) => { html += '<div class="seat-group">'; [...group].forEach((letter,seatIndex) => { const label = `${row}${letter}`; const occupied = (row + groupIndex + seatIndex) % 5 === 0; const type = config.extra.includes(row)?'extra':config.premium.includes(row)?'preferred':'standard'; const price = config.base + (type==='extra'?2000:type==='preferred'?800:0); html += `<button type="button" class="seat ${occupied?'occupied':type} ${cabin.class==='First Class'?'suite':''}" data-label="${label}" data-price="${price}" ${occupied?'disabled':''} aria-label="${occupied?'Occupied':type} seat ${label}, ${money(price)}">${cabin.class==='First Class'?`Suite ${label}`:letter}</button>`; }); html += '</div>'; }); html += '</div>'; });
  map.innerHTML = html + '<div class="aircraft-tail">REAR</div>';
  const continueButton = document.querySelector('#seatContinue');
  continueButton.textContent = 'Continue to Payment →';
  document.querySelectorAll('.seat:not(.occupied)').forEach(button => button.addEventListener('click', () => { const already = button.classList.contains('selected'); document.querySelectorAll('.seat.selected').forEach(item=>item.classList.remove('selected')); if (already) { localStorage.removeItem('selectedSeat'); continueButton.disabled=true; } else { button.classList.add('selected'); write('selectedSeat',{label:button.dataset.label,price:Number(button.dataset.price),class:cabin.class}); continueButton.disabled=false; document.querySelector('[data-selected-seat]').textContent=button.dataset.label; document.querySelector('[data-fare-summary]').innerHTML=fareMarkup(calculateFare()); } }));
  continueButton.addEventListener('click',()=>location.href='payment.html');
}

function initPassenger() {
  document.querySelector('#passengerForm').addEventListener('submit', event => { event.preventDefault(); if(!event.currentTarget.checkValidity()){event.currentTarget.reportValidity();return;} const data=Object.fromEntries(new FormData(event.currentTarget)); write('passengerDetails',data); location.href='addons.html'; });
}

function initAddons() {
  const items=[['Extra baggage','Add 10kg check-in allowance',2400,'▣'],['Travel insurance','Trip and medical protection',899,'◇'],['Airport lounge access','Relax before your flight',1800,'◌'],['Priority boarding','Board at your convenience',600,'→'],['Window seat preference','Prioritise a window seat',350,'▤'],['In-flight meal upgrade','Chef-curated premium meal',650,'♨'],['Flexible cancellation','More freedom if plans change',1200,'↻'],['Cab pickup/drop','Private airport transfer',1400,'⌖']];
  const selected=new Map(addons.map(item=>[item.title,item]));
  document.querySelector('#addonGrid').innerHTML=items.map(([title,desc,price,icon])=>`<article class="addon-card ${selected.has(title)?'added':''}"><span>${icon}</span><div><h3>${title}</h3><p>${desc}</p></div><strong>${money(price)}</strong><button type="button" data-title="${title}" data-price="${price}">${selected.has(title)?'Remove':'Add'}</button></article>`).join('');
  document.querySelectorAll('.addon-card button').forEach(button=>button.addEventListener('click',()=>{const title=button.dataset.title,price=Number(button.dataset.price);if(selected.has(title))selected.delete(title);else selected.set(title,{title,price});addons=[...selected.values()];write('selectedAddons',addons);button.closest('.addon-card').classList.toggle('added',selected.has(title));button.textContent=selected.has(title)?'Remove':'Add';document.querySelector('[data-fare-summary]').innerHTML=fareMarkup(calculateFare());}));
  document.querySelector('#addonsContinue').addEventListener('click',()=>{addons=[...selected.values()];write('selectedAddons',addons);calculateFare();location.href='payment.html';});
}

function showBookingToast(message){const toast=document.querySelector('.booking-toast');if(!toast)return;toast.textContent=message;toast.classList.add('show');clearTimeout(showBookingToast.timer);showBookingToast.timer=setTimeout(()=>toast.classList.remove('show'),2600);}

function initPayment() {
  const fareColumn=document.querySelector('.payment-fare-column');const fareToggle=document.createElement('button');fareToggle.type='button';fareToggle.className='mobile-fare-toggle';fareToggle.textContent='View Fare Summary';fareColumn.prepend(fareToggle);fareToggle.addEventListener('click',()=>{const open=fareColumn.classList.toggle('open');fareToggle.textContent=open?'Hide Fare Summary':'View Fare Summary';});
  document.querySelector('[data-passenger-summary]').textContent=passenger?`${passenger.firstName} ${passenger.lastName}`:'Traveler details will be collected after booking';
  document.querySelector('[data-seat-summary]').textContent=`${seat.label} · ${cabin.class}`;
  document.querySelector('[data-addon-summary]').textContent=addons.length?addons.map(item=>item.title).join(', '):'₹ 0';
  document.querySelector('#applyCoupon').addEventListener('click',()=>{const input=document.querySelector('#coupon');if(input.value.trim().toUpperCase()==='ADVENTURE10'){const current=calculateFare(0);const discount=Math.min(2000,Math.round((current.base+current.upgrade+current.seatCharge+current.addonTotal)*.1));document.querySelector('[data-fare-summary]').innerHTML=fareMarkup(calculateFare(discount));document.querySelector('.coupon-message').textContent='ADVENTURE10 applied — you saved '+money(discount)+'.';}else document.querySelector('.coupon-message').textContent='Enter valid code ADVENTURE10.';});
  let method='UPI';
  document.querySelectorAll('.payment-method-option').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.payment-method-option').forEach(item=>item.classList.remove('active'));document.querySelectorAll('.payment-method-panel').forEach(item=>item.hidden=true);button.classList.add('active');method=button.dataset.method;document.querySelector(`#${button.dataset.panel}`).hidden=false;document.querySelector('[data-pay-method]').textContent=method;}));
  document.querySelectorAll('[data-demo-pay]').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();const active=document.querySelector('.payment-method-panel:not([hidden])');const fields=[...active.querySelectorAll('[required]')];const invalid=fields.find(field=>!field.checkValidity());if(invalid){invalid.reportValidity();return;}const total=calculateFare().total;localStorage.setItem('paymentMethod',method);localStorage.setItem('totalPaid',String(total));const confirmation={pnr:`AA${Math.random().toString(36).slice(2,8).toUpperCase()}`,bookingId:`ADV-${Date.now().toString().slice(-8)}`,paid:total,paymentMethod:method,bookedAt:new Date().toLocaleString('en-IN')};write('bookingConfirmation',confirmation);const loader=document.querySelector('.payment-processing');loader.classList.add('show');setTimeout(()=>location.href='booking-confirmation.html',1400);}));
}

function initConfirmation() {
  const confirmation=read('bookingConfirmation');
  document.querySelector('[data-pnr]').textContent=confirmation.pnr;document.querySelector('[data-booking-id]').textContent=confirmation.bookingId;document.querySelector('[data-confirm-passenger]').textContent=passenger?`${passenger.firstName} ${passenger.lastName}`:'Primary Traveler';document.querySelector('[data-confirm-cabin]').textContent=cabin.class;document.querySelector('[data-confirm-seat]').textContent=seat.label;document.querySelector('[data-confirm-method]').textContent=localStorage.getItem('paymentMethod');document.querySelector('[data-confirm-total]').textContent=money(Number(localStorage.getItem('totalPaid')));document.querySelector('[data-confirm-date]').textContent=confirmation.bookedAt;
  document.querySelector('#printTicket').addEventListener('click',()=>window.print());
  document.querySelector('#shareItinerary').addEventListener('click',async()=>{const text=`Adventure Architect booking ${confirmation.bookingId}: ${flight.fromCode} to ${flight.toCode}, ${flight.date}, ${cabin.class}, seat ${seat.label}.`;try{if(navigator.share)await navigator.share({title:'My Adventure Architect Itinerary',text});else{await navigator.clipboard.writeText(text);showBookingToast('Itinerary copied to clipboard.');}}catch{showBookingToast('Sharing cancelled.');}});
  document.querySelector('#backHome').addEventListener('click',()=>location.href='dashboard.html');
}

initCommon();
({details:initDetails,seats:initSeats,passenger:initPassenger,addons:initAddons,payment:initPayment,confirmation:initConfirmation}[page]||(()=>{}))();
