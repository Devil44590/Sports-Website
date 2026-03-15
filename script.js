/* ══════════════════════════════════════════════
   SPORTBOOK — script.js
   ══════════════════════════════════════════════ */

// ── Data ─────────────────────────────────────────
const SPORTS = {
  bowling: {
    label:    'Bowling Machine',
    courts:   ['Lane 1', 'Lane 2', 'Lane 3', 'Lane 4'],
    courtSub: ['Auto ball return', 'Auto ball return', 'Guard rails', 'Competition lane'],
    avail:    [true, true, true, false],
    price:    350,
    currency: '₹'
  },
  pickleball: {
    label:    'Pickleball',
    courts:   ['Court A', 'Court B', 'Court C', 'Court D', 'Court E', 'Court F'],
    courtSub: ['Outdoor', 'Outdoor', 'Indoor', 'Indoor', 'Indoor', 'Outdoor'],
    avail:    [true, false, true, true, false, true],
    price:    250,
    currency: '₹'
  }
};

const BOOKED_SLOTS = [2, 5, 8];

const SLOTS = [
  '8:00 AM','9:00 AM','10:00 AM','11:00 AM',
  '12:00 PM','1:00 PM','2:00 PM','3:00 PM',
  '4:00 PM','5:00 PM','6:00 PM','7:00 PM'
];

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// ── State ─────────────────────────────────────────
let state = {
  sport:    'bowling',
  dateIdx:  0,
  slotIdx:  null,
  courtIdx: null,
  step:     1
};

// ── Helpers ───────────────────────────────────────
function getDates() {
  const base = new Date(2026, 2, 16); // March 16 2026
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    return {
      day:  DAYS[d.getDay()],
      num:  d.getDate(),
      mon:  MONTHS[d.getMonth()],
      full: d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
    };
  });
}

// ── Render: Dates ─────────────────────────────────
function renderDates() {
  const dates = getDates();
  document.getElementById('date-row').innerHTML = dates.map((d, i) => `
    <div class="date-btn ${i === state.dateIdx ? 'active' : ''}" onclick="selDate(${i})">
      <div class="date-day">${d.day}</div>
      <div class="date-num">${d.num}</div>
      <div class="date-mon">${d.mon}</div>
    </div>
  `).join('');
}

function selDate(i) {
  state.dateIdx = i;
  state.slotIdx = null;
  renderDates();
  renderSlots();
}

// ── Render: Slots ─────────────────────────────────
function renderSlots() {
  const sp = SPORTS[state.sport];
  document.getElementById('slots-grid').innerHTML = SLOTS.map((s, i) => {
    const isBooked = BOOKED_SLOTS.includes(i);
    const isActive = state.slotIdx === i;
    return `
      <div class="slot-btn ${isBooked ? 'booked' : ''} ${isActive ? 'active' : ''}"
           onclick="${isBooked ? '' : `selSlot(${i})`}">
        ${s}
        <div class="slot-price">${isBooked ? 'Full' : sp.currency + sp.price}</div>
      </div>`;
  }).join('');
}

function selSlot(i) {
  state.slotIdx = i;
  renderSlots();
}

// ── Render: Courts ────────────────────────────────
function renderCourts() {
  const sp = SPORTS[state.sport];
  const label = state.sport === 'bowling' ? 'Select a lane' : 'Select a court';
  document.getElementById('court-section-label').textContent = label;

  document.getElementById('court-grid').innerHTML = sp.courts.map((c, i) => `
    <div class="court-card ${!sp.avail[i] ? 'unavail' : ''} ${state.courtIdx === i ? 'active' : ''}"
         onclick="${sp.avail[i] ? `selCourt(${i})` : ''}">
      <div class="court-label">${c}</div>
      <div class="court-sub">
        <span class="dot ${sp.avail[i] ? 'dot-green' : 'dot-red'}"></span>
        ${sp.avail[i] ? 'Available' : 'Booked'}
      </div>
      <div class="court-type">${sp.courtSub[i]}</div>
    </div>
  `).join('');
}

function selCourt(i) {
  state.courtIdx = i;
  renderCourts();
}

// ── Summary ───────────────────────────────────────
function updateSummary() {
  const sp    = SPORTS[state.sport];
  const dates = getDates();
  document.getElementById('sum-sport').textContent  = sp.label;
  document.getElementById('sum-date').textContent   = dates[state.dateIdx].full;
  document.getElementById('sum-time').textContent   =
    state.slotIdx !== null
      ? SLOTS[state.slotIdx] + ' – ' + SLOTS[Math.min(state.slotIdx + 1, 11)]
      : '—';
  document.getElementById('sum-court').textContent  =
    state.courtIdx !== null ? sp.courts[state.courtIdx] : '—';
  document.getElementById('sum-total').textContent  =
    sp.currency + (sp.price + 50).toLocaleString('en-IN') + ' (incl. taxes)';
}

// ── Step navigation ───────────────────────────────
function goStep(n) {
  state.step = n;

  // Show / hide sections
  document.getElementById('step-datetime').classList.toggle('hidden', n !== 1);
  document.getElementById('step-court').classList.toggle('hidden',    n !== 2);
  document.getElementById('step-details').classList.toggle('hidden',  n !== 3);
  document.getElementById('success-screen').classList.toggle('hidden', n !== 4);
  document.getElementById('nav-btns').style.display = n === 4 ? 'none' : 'flex';

  // Back / Next buttons
  document.getElementById('back-btn').classList.toggle('hidden', n <= 1);
  document.getElementById('next-btn').textContent =
    n === 3 ? 'Confirm & Pay →' : 'Continue →';

  // Step indicator circles
  [1, 2, 3].forEach(idx => {
    const item = document.getElementById(`si-${idx}`);
    const line = document.getElementById(`sl-${idx}`);
    item.classList.remove('active', 'done');
    if (idx < n)       item.classList.add('done');
    else if (idx === n) item.classList.add('active');
    if (line) line.classList.toggle('done', idx < n);
  });

  if (n === 3) updateSummary();
}

function nextStep() {
  if (state.step === 1) {
    if (state.slotIdx === null) { alert('Please select a time slot.'); return; }
    renderCourts();
    goStep(2);
  } else if (state.step === 2) {
    if (state.courtIdx === null) { alert('Please select a lane or court.'); return; }
    goStep(3);
  } else if (state.step === 3) {
    const name  = document.getElementById('inp-name').value.trim();
    const phone = document.getElementById('inp-phone').value.trim();
    if (!name || !phone) { alert('Please enter your name and phone number.'); return; }
    const ref = 'BK-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('booking-ref').textContent = ref;
    goStep(4);
  }
}

function prevStep() { goStep(state.step - 1); }

// ── Sport selection ───────────────────────────────
function selectSport(s, el) {
  state.sport    = s;
  state.slotIdx  = null;
  state.courtIdx = null;
  document.querySelectorAll('.sport-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderSlots();
  renderCourts();
  goStep(1);
}

// ── Reset ─────────────────────────────────────────
function resetBooking() {
  state = { sport: 'bowling', dateIdx: 0, slotIdx: null, courtIdx: null, step: 1 };
  document.querySelectorAll('.sport-card').forEach(c =>
    c.classList.toggle('active', c.dataset.sport === 'bowling'));
  document.getElementById('inp-name').value  = '';
  document.getElementById('inp-phone').value = '';
  document.getElementById('inp-email').value = '';
  renderDates();
  renderSlots();
  goStep(1);
}

// ── Init ──────────────────────────────────────────
renderDates();
renderSlots();
goStep(1);
