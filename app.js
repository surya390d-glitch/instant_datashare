/* ═══════════════════════════════════════════════════════════
   DataPe — Application Logic
   State management, screen navigation, transfer flow, animations
   ═══════════════════════════════════════════════════════════ */

// ── App State ──
const appState = {
  user: {
    phone: '',
    name: 'User',
    avatarLetter: 'U',
  },
  balance: 1500, // in MB
  totalSent: 0,
  totalReceived: 0,
  transactions: [],
  selectedContact: null,
  transferAmount: 0,
  unit: 'MB', // MB or GB
  txnCounter: 1,
};

// ── Contacts ──
const contacts = [
  { id: 1, name: 'Aarav Sharma', phone: '9876543210', carrier: 'Jio', color: '#00f5a0' },
  { id: 2, name: 'Priya Patel', phone: '9123456789', carrier: 'Airtel', color: '#a78bfa' },
  { id: 3, name: 'Rahul Kumar', phone: '9988776655', carrier: 'Vi', color: '#f59e0b' },
  { id: 4, name: 'Sneha Reddy', phone: '9001122334', carrier: 'BSNL', color: '#60a5fa' },
];

// ── DOM References ──
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// Screens
const screens = {
  splash: $('#splash-screen'),
  auth: $('#auth-screen'),
  dashboard: $('#dashboard-screen'),
  transfer: $('#transfer-screen'),
  success: $('#success-screen'),
  history: $('#history-screen'),
};

// ═══════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  initStatusBar();
  initSplash();
  initAuth();
  initDashboard();
  initTransfer();
  initSuccess();
  initHistory();
  createSplashParticles();
});

// ── Status Bar Clock ──
function initStatusBar() {
  updateClock();
  setInterval(updateClock, 30000);
}

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes().toString().padStart(2, '0');
  const h12 = h % 12 || 12;
  $('#status-time').textContent = `${h12}:${m}`;
}

// ── Splash Particles ──
function createSplashParticles() {
  const container = $('#splash-particles');
  for (let i = 0; i < 15; i++) {
    const p = document.createElement('div');
    p.className = 'splash-particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = 40 + Math.random() * 50 + '%';
    p.style.animationDelay = Math.random() * 3 + 's';
    p.style.animationDuration = 2 + Math.random() * 2 + 's';
    p.style.width = p.style.height = 2 + Math.random() * 4 + 'px';
    container.appendChild(p);
  }
}

// ═══════════════════════════════════════════════════════════
// SCREEN NAVIGATION
// ═══════════════════════════════════════════════════════════

let currentScreen = 'splash';

function navigateTo(screenKey, direction = 'forward') {
  const prevScreen = screens[currentScreen];
  const nextScreen = screens[screenKey];

  if (!nextScreen || currentScreen === screenKey) return;

  // Add exit animation class
  prevScreen.classList.remove('active');
  if (direction === 'forward') {
    prevScreen.classList.add('slide-left');
  }

  // Short delay for transition overlap
  setTimeout(() => {
    prevScreen.classList.remove('slide-left');
    nextScreen.classList.add('active');
    currentScreen = screenKey;

    // Screen-specific enter logic
    if (screenKey === 'dashboard') onDashboardEnter();
    if (screenKey === 'success') onSuccessEnter();
  }, 50);
}

// ═══════════════════════════════════════════════════════════
// SPLASH SCREEN
// ═══════════════════════════════════════════════════════════

function initSplash() {
  setTimeout(() => {
    navigateTo('auth');
  }, 2600);
}

// ═══════════════════════════════════════════════════════════
// AUTH SCREEN
// ═══════════════════════════════════════════════════════════

function initAuth() {
  const phoneInput = $('#phone-input');
  const sendOtpBtn = $('#btn-send-otp');
  const verifyOtpBtn = $('#btn-verify-otp');
  const backPhoneBtn = $('#btn-back-phone');
  const otpBoxes = $$('.otp-box');

  // Phone input validation
  phoneInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
    sendOtpBtn.disabled = e.target.value.length !== 10;
  });

  // Send OTP
  sendOtpBtn.addEventListener('click', () => {
    const phone = phoneInput.value;
    if (phone.length !== 10) return;

    appState.user.phone = phone;
    $('#otp-phone-display').textContent = `+91 ${phone.slice(0,5)} ${phone.slice(5)}`;

    // Transition to OTP step
    $('#auth-step-phone').classList.remove('active');
    $('#auth-step-otp').classList.add('active');

    setTimeout(() => otpBoxes[0].focus(), 300);
    showToast('OTP sent successfully!');
  });

  // OTP input handling
  otpBoxes.forEach((box, idx) => {
    box.addEventListener('input', (e) => {
      const val = e.target.value.replace(/\D/g, '');
      e.target.value = val.slice(0, 1);

      if (val && idx < 3) {
        otpBoxes[idx + 1].focus();
      }

      e.target.classList.toggle('filled', val.length > 0);
      checkOtpComplete();
    });

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && idx > 0) {
        otpBoxes[idx - 1].focus();
        otpBoxes[idx - 1].value = '';
        otpBoxes[idx - 1].classList.remove('filled');
      }
    });

    // Handle paste
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
      pasted.split('').forEach((char, i) => {
        if (otpBoxes[i]) {
          otpBoxes[i].value = char;
          otpBoxes[i].classList.add('filled');
        }
      });
      if (pasted.length > 0) otpBoxes[Math.min(pasted.length, 3)].focus();
      checkOtpComplete();
    });
  });

  function checkOtpComplete() {
    const otp = Array.from(otpBoxes).map(b => b.value).join('');
    verifyOtpBtn.disabled = otp.length !== 4;
  }

  // Verify OTP
  verifyOtpBtn.addEventListener('click', () => {
    const otp = Array.from(otpBoxes).map(b => b.value).join('');
    if (otp !== '1234') {
      otpBoxes.forEach(b => b.classList.add('shake'));
      setTimeout(() => otpBoxes.forEach(b => b.classList.remove('shake')), 400);
      showToast('Invalid OTP. Try 1234');
      return;
    }

    // Derive user name from phone
    const phone = appState.user.phone;
    const names = ['Surya', 'Vikram', 'Ananya', 'Karthik', 'Meera'];
    const nameIdx = parseInt(phone.charAt(phone.length - 1)) % names.length;
    appState.user.name = names[nameIdx];
    appState.user.avatarLetter = appState.user.name.charAt(0);

    navigateTo('dashboard');
  });

  // Back to phone
  backPhoneBtn.addEventListener('click', () => {
    $('#auth-step-otp').classList.remove('active');
    $('#auth-step-phone').classList.add('active');
    otpBoxes.forEach(b => { b.value = ''; b.classList.remove('filled'); });
    phoneInput.focus();
  });
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════

function initDashboard() {
  $('#btn-send-data').addEventListener('click', () => navigateTo('transfer'));
  $('#nav-transfer').addEventListener('click', () => navigateTo('transfer'));
  $('#btn-history').addEventListener('click', () => {
    renderHistory();
    navigateTo('history');
  });
  $('#btn-see-all').addEventListener('click', () => {
    renderHistory();
    navigateTo('history');
  });

  // Placeholder buttons
  $('#btn-request-data').addEventListener('click', () => showToast('Request Data — Coming soon!'));
  $('#btn-buy-data').addEventListener('click', () => showToast('Buy Packs — Coming soon!'));
  $('#btn-notifications').addEventListener('click', () => showToast('No new notifications'));
  $('#nav-scan').addEventListener('click', () => showToast('QR Scan — Coming soon!'));
  $('#nav-offers').addEventListener('click', () => showToast('Offers — Coming soon!'));
  $('#nav-profile').addEventListener('click', () => showToast('Profile — Coming soon!'));

  // Nav items
  $$('.nav-item[data-screen]').forEach(item => {
    item.addEventListener('click', () => {
      $$('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function onDashboardEnter() {
  // Update greeting
  const hour = new Date().getHours();
  let greeting = 'Good evening';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 17) greeting = 'Good afternoon';
  $('.greeting-sub').textContent = greeting;
  $('#greeting-name').textContent = appState.user.name;
  $('#avatar-letter').textContent = appState.user.avatarLetter;

  // Update balance
  updateBalanceDisplay();

  // Animate ring
  setTimeout(() => {
    const ring = $('#ring-progress');
    ring.classList.remove('animate');
    void ring.offsetWidth; // trigger reflow
    const percentage = appState.balance / 2000; // 2GB total capacity
    const offset = 534 - (534 * Math.min(percentage, 1));
    ring.style.strokeDashoffset = 534;
    setTimeout(() => {
      ring.classList.add('animate');
      ring.style.strokeDashoffset = offset;
    }, 100);
  }, 200);

  // Update meta
  $('#data-sent').textContent = formatDataSize(appState.totalSent);
  $('#data-received').textContent = formatDataSize(appState.totalReceived);

  // Render recent transactions
  renderRecentTransactions();

  // Reset nav
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  $('.nav-item[data-screen="dashboard-screen"]').classList.add('active');
}

function updateBalanceDisplay() {
  const balanceMB = appState.balance;
  let displayValue, displayUnit;

  if (balanceMB >= 1000) {
    displayValue = (balanceMB / 1000).toFixed(1);
    // Remove trailing .0
    if (displayValue.endsWith('.0')) displayValue = displayValue.slice(0, -2);
    displayUnit = 'GB';
  } else {
    displayValue = balanceMB.toString();
    displayUnit = 'MB';
  }

  $('#balance-amount').textContent = displayValue;
  // balance-unit is set via the ring area
}

function renderRecentTransactions() {
  const list = $('#txn-list');
  const recent = appState.transactions.slice(-3).reverse();

  if (recent.length === 0) {
    list.innerHTML = `
      <div class="txn-empty">
        <i class="fas fa-inbox"></i>
        <p>No transfers yet. Send data to get started!</p>
      </div>`;
    return;
  }

  list.innerHTML = recent.map(txn => createTxnItemHTML(txn)).join('');
}

function createTxnItemHTML(txn) {
  const isSent = txn.type === 'sent';
  const typeClass = isSent ? 'sent' : 'received';
  const sign = isSent ? '-' : '+';
  const letter = txn.contact.charAt(0);

  return `
    <div class="txn-item">
      <div class="txn-avatar ${typeClass}">${letter}</div>
      <div class="txn-info">
        <div class="txn-name">${txn.contact}</div>
        <div class="txn-time">${txn.time}</div>
      </div>
      <div class="txn-amount ${typeClass}">${sign}${formatDataSize(txn.amount)}</div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════
// TRANSFER SCREEN
// ═══════════════════════════════════════════════════════════

function initTransfer() {
  // Back button
  $('#btn-back-dashboard').addEventListener('click', () => {
    resetTransferView();
    navigateTo('dashboard', 'back');
  });

  // Render contacts
  renderContacts();

  // Search
  $('#contact-search').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    $$('.contact-item').forEach(item => {
      const name = item.dataset.name.toLowerCase();
      const phone = item.dataset.phone;
      item.style.display = (name.includes(q) || phone.includes(q)) ? '' : 'none';
    });
  });

  // Keypad
  $$('.key').forEach(key => {
    key.addEventListener('click', () => handleKeyPress(key.dataset.key));
  });

  // Quick chips
  $$('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      $$('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const amount = parseInt(chip.dataset.amount);
      appState.transferAmount = amount;
      if (amount >= 1000) {
        appState.unit = 'GB';
        $('#amount-value').textContent = (amount / 1000).toString();
      } else {
        appState.unit = 'MB';
        $('#amount-value').textContent = amount.toString();
      }
      updateAmountSuffix();
    });
  });

  // Unit toggle
  $('#key-unit').addEventListener('click', toggleUnit);

  // Slide to send
  initSlideToSend();
}

function renderContacts() {
  const list = $('#contacts-list');
  list.innerHTML = contacts.map(c => `
    <div class="contact-item" data-id="${c.id}" data-name="${c.name}" data-phone="${c.phone}">
      <div class="contact-avatar" style="background: ${c.color}20; color: ${c.color}">
        ${c.name.charAt(0)}
      </div>
      <div class="contact-info">
        <div class="contact-name">${c.name}</div>
        <div class="contact-number">+91 ${c.phone.slice(0,5)} ${c.phone.slice(5)}</div>
      </div>
      <span class="contact-carrier">${c.carrier}</span>
    </div>
  `).join('');

  // Attach click handlers
  $$('.contact-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.dataset.id);
      const contact = contacts.find(c => c.id === id);
      selectContact(contact);
    });
  });
}

function selectContact(contact) {
  appState.selectedContact = contact;

  // Update display
  $('#selected-avatar-letter').textContent = contact.name.charAt(0);
  $('#selected-name').textContent = contact.name;
  $('#selected-number').textContent = `+91 ${contact.phone.slice(0,5)} ${contact.phone.slice(5)}`;
  $('#available-balance').textContent = appState.balance;

  // Reset amount
  appState.transferAmount = 0;
  appState.unit = 'MB';
  $('#amount-value').textContent = '0';
  updateAmountSuffix();

  // Clear active chips
  $$('.chip').forEach(c => c.classList.remove('active'));

  // Show amount entry, hide contacts
  $('#contacts-view').classList.add('hidden');
  $('#amount-entry').classList.remove('hidden');
}

function resetTransferView() {
  $('#contacts-view').classList.remove('hidden');
  $('#amount-entry').classList.add('hidden');
  appState.selectedContact = null;
  appState.transferAmount = 0;
  appState.unit = 'MB';
  $('#amount-value').textContent = '0';
  $('#contact-search').value = '';
  $$('.contact-item').forEach(item => item.style.display = '');
  $$('.chip').forEach(c => c.classList.remove('active'));
  resetSlideThumb();
}

function handleKeyPress(key) {
  if (key === 'delete') {
    const current = $('#amount-value').textContent;
    if (current.length > 1) {
      const newVal = current.slice(0, -1);
      $('#amount-value').textContent = newVal;
      appState.transferAmount = parseAmountFromDisplay();
    } else {
      $('#amount-value').textContent = '0';
      appState.transferAmount = 0;
    }
    return;
  }

  if (key === 'unit') {
    toggleUnit();
    return;
  }

  // Numeric
  const current = $('#amount-value').textContent;

  // Limit input length
  if (current.length >= 5) return;

  if (current === '0') {
    if (key === '0') return;
    $('#amount-value').textContent = key;
  } else {
    $('#amount-value').textContent = current + key;
  }

  appState.transferAmount = parseAmountFromDisplay();

  // Deactivate chips
  $$('.chip').forEach(c => c.classList.remove('active'));

  // Check if matches a chip
  $$('.chip').forEach(c => {
    if (parseInt(c.dataset.amount) === appState.transferAmount) {
      c.classList.add('active');
    }
  });
}

function toggleUnit() {
  appState.unit = appState.unit === 'MB' ? 'GB' : 'MB';
  updateAmountSuffix();
  appState.transferAmount = parseAmountFromDisplay();
}

function updateAmountSuffix() {
  $('#amount-suffix').textContent = appState.unit;
  $('#key-unit').textContent = appState.unit;
}

function parseAmountFromDisplay() {
  const val = parseFloat($('#amount-value').textContent) || 0;
  return appState.unit === 'GB' ? val * 1000 : val;
}

// ── Slide to Send ──
function initSlideToSend() {
  const thumb = $('#slide-thumb');
  const track = $('.slide-track');
  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let trackWidth = 0;

  const getClientX = (e) => e.touches ? e.touches[0].clientX : e.clientX;

  const onStart = (e) => {
    isDragging = true;
    startX = getClientX(e);
    trackWidth = track.offsetWidth - thumb.offsetWidth - 8;
    thumb.style.transition = 'none';
  };

  const onMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = getClientX(e);
    currentX = Math.max(0, Math.min(x - startX, trackWidth));
    thumb.style.left = (4 + currentX) + 'px';

    // Change opacity of label
    const progress = currentX / trackWidth;
    $('.slide-label').style.opacity = 1 - progress;
  };

  const onEnd = () => {
    if (!isDragging) return;
    isDragging = false;
    thumb.style.transition = 'left 300ms cubic-bezier(0.34, 1.56, 0.64, 1)';

    const progress = currentX / trackWidth;

    if (progress > 0.75) {
      // Complete the slide
      thumb.style.left = (4 + trackWidth) + 'px';
      executeTransfer();
    } else {
      // Reset
      resetSlideThumb();
    }
    currentX = 0;
  };

  thumb.addEventListener('mousedown', onStart);
  thumb.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('mouseup', onEnd);
  window.addEventListener('touchend', onEnd);
}

function resetSlideThumb() {
  const thumb = $('#slide-thumb');
  thumb.style.transition = 'left 300ms cubic-bezier(0.34, 1.56, 0.64, 1)';
  thumb.style.left = '4px';
  $('.slide-label').style.opacity = 1;
}

// ═══════════════════════════════════════════════════════════
// EXECUTE TRANSFER
// ═══════════════════════════════════════════════════════════

function executeTransfer() {
  const amount = appState.transferAmount;
  const contact = appState.selectedContact;

  if (!contact) {
    showToast('Please select a contact');
    resetSlideThumb();
    return;
  }

  if (amount <= 0) {
    showToast('Please enter an amount');
    resetSlideThumb();
    return;
  }

  if (amount > appState.balance) {
    showToast('Insufficient data balance!');
    resetSlideThumb();
    return;
  }

  // Deduct balance
  appState.balance -= amount;
  appState.totalSent += amount;

  // Create transaction
  const txn = {
    id: `DPE${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(appState.txnCounter++).padStart(2, '0')}`,
    type: 'sent',
    contact: contact.name,
    phone: contact.phone,
    amount: amount,
    time: formatTime(new Date()),
    date: new Date().toISOString(),
  };

  appState.transactions.push(txn);

  // Update success screen
  $('#success-detail').textContent = `${formatDataSize(amount)} sent to ${contact.name}`;
  $('#success-amount').textContent = formatDataSize(amount);
  $('#success-to').textContent = contact.name;
  $('#success-txn-id').textContent = txn.id;
  $('#success-time').textContent = txn.time;

  // Navigate to success
  resetTransferView();
  navigateTo('success');
}

// ═══════════════════════════════════════════════════════════
// SUCCESS SCREEN
// ═══════════════════════════════════════════════════════════

function initSuccess() {
  $('#btn-back-home').addEventListener('click', () => navigateTo('dashboard'));
  $('#btn-share-receipt').addEventListener('click', () => showToast('Share — Coming soon!'));
}

function onSuccessEnter() {
  // Reset animations by re-rendering SVG
  const ring = $('.success-ring');
  const svg = ring.innerHTML;
  ring.innerHTML = '';
  setTimeout(() => { ring.innerHTML = svg; }, 50);

  // Spawn confetti
  spawnConfetti();
}

function spawnConfetti() {
  const container = $('#confetti-container');
  container.innerHTML = '';

  const colors = ['#00f5a0', '#00d9f5', '#a78bfa', '#f59e0b', '#60a5fa', '#f43f5e'];

  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 1.5 + Math.random() * 2 + 's';
    piece.style.animationDelay = Math.random() * 0.8 + 's';
    piece.style.width = 4 + Math.random() * 8 + 'px';
    piece.style.height = 4 + Math.random() * 8 + 'px';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    container.appendChild(piece);
  }
}

// ═══════════════════════════════════════════════════════════
// HISTORY SCREEN
// ═══════════════════════════════════════════════════════════

function initHistory() {
  $('#btn-back-from-history').addEventListener('click', () => navigateTo('dashboard', 'back'));
}

function renderHistory() {
  const list = $('#history-list');
  const txns = [...appState.transactions].reverse();

  if (txns.length === 0) {
    list.innerHTML = `
      <div class="txn-empty">
        <i class="fas fa-inbox"></i>
        <p>No transactions yet</p>
      </div>`;
    return;
  }

  list.innerHTML = txns.map(txn => createTxnItemHTML(txn)).join('');
}

// ═══════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════

function formatDataSize(mb) {
  if (mb >= 1000) {
    const gb = mb / 1000;
    return gb % 1 === 0 ? `${gb} GB` : `${gb.toFixed(1)} GB`;
  }
  return `${mb} MB`;
}

function formatTime(date) {
  const h = date.getHours();
  const m = date.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

// ── Toast ──
let toastTimer = null;

function showToast(message) {
  // Remove existing
  const existing = $('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  $('#app-shell').appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
  });

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, 2500);
}
