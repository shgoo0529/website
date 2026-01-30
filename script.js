// MoneyPet - 순수 JavaScript 구현

// 기본 데이터 구조
const budgetData = {
  monthlyGoal: 0,
  totalSpent: 0,
  remaining: 0,
  score: 50,
  level: 1,
  xp: 0,
  petName: '머니',
  species: 'bird',
  records: []
};

// DOM
const mainScreen = document.querySelector('.main-screen');
const setupModal = document.getElementById('setupModal');
const recordModal = document.getElementById('recordModal');
const monthlyGoalInput = document.getElementById('monthlyGoalInput');
const petNameInput = document.getElementById('petNameInput');
const saveSetupBtn = document.getElementById('saveSetup');
const recordBtn = document.getElementById('recordBtn');
const saveRecordBtn = document.getElementById('saveRecord');
const itemInput = document.getElementById('itemInput');
const amountInput = document.getElementById('amountInput');
const resetBtn = document.querySelector('.reset-btn');
const feedBtn = document.getElementById('feedBtn');
const petBtn = document.getElementById('petBtn');
const petNameEl = document.querySelector('.pet-name');
const levelNumberEl = document.querySelector('.level-number');
const petMessageEl = document.querySelector('.pet-message');
const monthlyGoalEl = document.querySelector('.monthly-goal');
const remainingEl = document.querySelector('.remaining-amt');
const usedEl = document.querySelector('.used-amt');
const usedPercentEl = document.querySelector('.used-percent');
const progressFill = document.querySelector('.progress-fill');
const progressText = document.querySelector('.progress-text');
const scoreEl = document.querySelector('.score');
const recordsUl = document.querySelector('.records');
const recordsSection = document.querySelector('.records-list');
const viewRecordsBtn = document.getElementById('viewRecordsBtn');


// localStorage
function saveToLocalStorage() {
  localStorage.setItem('moneyPetBudget', JSON.stringify(budgetData));
}
function loadFromLocalStorage() {
  const saved = localStorage.getItem('moneyPetBudget');
  if (saved) {
    Object.assign(budgetData, JSON.parse(saved));
    if (!budgetData.species) budgetData.species = 'bird';
    // normalize xp/level to current formula (cap at 3)
    budgetData.xp = Number(budgetData.xp) || 0;
    budgetData.level = calculateLevel(budgetData.xp);
    return true;
  }
  return false;
}

// 초기 로드
window.addEventListener('DOMContentLoaded', () => {
  const hasData = loadFromLocalStorage();
  // show splash slogan animation once on load
  const splash = document.getElementById('splash');
  if (splash) {
    splash.classList.add('show');
    setTimeout(() => splash.classList.remove('show'), 1600);
  }

  // calendar button handlers
  const calendarBtn = document.getElementById('calendarBtn');
  const calendarModal = document.getElementById('calendarModal');
  const prevMonthBtn = document.getElementById('prevMonthBtn');
  const nextMonthBtn = document.getElementById('nextMonthBtn');
  const closeCalendarBtn = document.getElementById('closeCalendarBtn');
  if (calendarBtn) calendarBtn.addEventListener('click', showCalendar);
  if (prevMonthBtn) prevMonthBtn.addEventListener('click', previousMonth);
  if (nextMonthBtn) nextMonthBtn.addEventListener('click', nextMonth);
  if (closeCalendarBtn) closeCalendarBtn.addEventListener('click', closeCalendar);

  if (!hasData || !budgetData.monthlyGoal) {
    // show setup after splash fades
    setTimeout(() => showModal(setupModal), 1000);
  }

  // ensure pet is visible on initial load
  if (mainScreen && mainScreen.classList.contains('hide-pet')) {
    mainScreen.classList.remove('hide-pet');
  }

  updateUI();
});

// Calendar globals
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth(); // 0-11
let selectedDate = null;

function showCalendar() {
  const modal = document.getElementById('calendarModal');
  if (!modal) return;
  showModal(modal);
  renderCalendar(currentYear, currentMonth);
}
function closeCalendar() {
  const modal = document.getElementById('calendarModal');
  if (!modal) return;
  hideModal(modal);
}
function previousMonth() {
  currentMonth--;
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  renderCalendar(currentYear, currentMonth);
}
function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  renderCalendar(currentYear, currentMonth);
}

function renderCalendar(year, month) {
  const monthNames = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
  const currentMonthEl = document.getElementById('currentMonth');
  if (currentMonthEl) currentMonthEl.textContent = `${year}년 ${monthNames[month]}`;

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const dailySpending = calculateDailySpending(year, month);
  const today = new Date();
  const isCurrentMonth = (today.getFullYear() === year && today.getMonth() === month);
  const todayDate = today.getDate();

  const grid = document.getElementById('calendarGrid');
  grid.innerHTML = '';

  for (let i = 0; i < startDayOfWeek; i++) {
    const emptyDay = document.createElement('div');
    emptyDay.className = 'calendar-day empty';
    grid.appendChild(emptyDay);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    const amount = dailySpending[day] || 0;
    if (amount === 0) dayElement.classList.add('zero');
    else if (amount <= 10000) dayElement.classList.add('low');
    else if (amount <= 50000) dayElement.classList.add('medium');
    else dayElement.classList.add('high');
    if (isCurrentMonth && day === todayDate) dayElement.classList.add('today');

    const dayNumber = document.createElement('div'); dayNumber.className = 'day-number'; dayNumber.textContent = day; dayElement.appendChild(dayNumber);
    if (amount > 0) { const dayAmount = document.createElement('div'); dayAmount.className = 'day-amount'; dayAmount.textContent = formatAmount(amount); dayElement.appendChild(dayAmount); }

    dayElement.addEventListener('click', (e) => { selectDate(e, year, month, day, dayElement); });
    grid.appendChild(dayElement);
  }
}

function calculateDailySpending(year, month) {
  const dailyTotal = {};
  budgetData.records.forEach(record => {
    if (record.year === year && record.month === month + 1) {
      const day = record.day;
      dailyTotal[day] = (dailyTotal[day] || 0) + record.amount;
    }
  });
  return dailyTotal;
}

function formatAmount(amount) {
  if (amount >= 10000) return Math.floor(amount / 10000) + '만';
  if (amount >= 1000) return Math.floor(amount / 1000) + '천';
  return amount + '원';
}

function selectDate(event, year, month, day, el) {
  selectedDate = { year, month, day };
  document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
  if (el) el.classList.add('selected');
  showDateDetails(year, month, day);
}

function showDateDetails(year, month, day) {
  const monthNames = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
  const dateRecords = budgetData.records.filter(record => record.year === year && record.month === month + 1 && record.day === day);
  const infoContainer = document.getElementById('selectedDateInfo');
  if (!infoContainer) return;
  if (!dateRecords.length) { infoContainer.style.display = 'none'; return; }
  const totalAmount = dateRecords.reduce((sum, r) => sum + r.amount, 0);
  infoContainer.innerHTML = ` <h4>${year}년 ${monthNames[month]} ${day}일</h4> <div class="date-total">총 소비: ${totalAmount.toLocaleString('ko-KR')}원</div> <div class="date-records"> ${dateRecords.map(record => ` <div class="date-record-item"> <div> <div class="item-name">${record.item}</div> <div style="font-size:0.8rem;color:#7F8C8D">${new Date(record.date).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}</div> </div> <div class="item-amount">${record.amount.toLocaleString('ko-KR')}원</div> </div>`).join('')} </div>`;
  infoContainer.style.display = 'block';
}

// 모달 헬퍼
function showModal(modal) {
  if (!modal) return;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  // focus first focusable element
  const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable) focusable.focus();
}
function hideModal(modal) {
  if (!modal) return;
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
}
// 모달 외부 클릭 또는 ESC로 닫기
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(modal); });
});
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { document.querySelectorAll('.modal').forEach(m=>hideModal(m)); } });

// 초기 설정 저장
saveSetupBtn.addEventListener('click', () => {
  const goal = Math.max(0, Number(monthlyGoalInput.value) || 0);
  const name = (petNameInput.value || '머니').trim();
  const species = document.querySelector('input[name="species"]:checked').value || 'bird';
  if (goal <= 0) { alert('올바른 금액을 입력해주세요.'); return; }
  budgetData.monthlyGoal = goal;
  budgetData.remaining = Math.max(0, budgetData.monthlyGoal - budgetData.totalSpent);
  budgetData.petName = name;
  budgetData.species = species;
  saveToLocalStorage();
  hideModal(setupModal);
  updateUI();
});

// Pet click opens setup modal for editing
document.querySelector('.pet-container').addEventListener('click', () => {
  monthlyGoalInput.value = budgetData.monthlyGoal || '';
  petNameInput.value = budgetData.petName || '';
  const speciesInput = document.querySelector(`input[name="species"][value="${budgetData.species || 'bird'}"]`);
  if (speciesInput) speciesInput.checked = true;
  showModal(setupModal);
});

// 기록 모달 열기
recordBtn.addEventListener('click', () => {
  itemInput.value = '';
  amountInput.value = '';
  showModal(recordModal);
});
saveRecordBtn.addEventListener('click', () => {
  const item = (itemInput.value || '소비').trim();
  const amount = Math.max(0, Number(amountInput.value) || 0);
  const rational = document.querySelector('input[name="rational"]:checked').value;
  if (amount <= 0) { alert('금액을 입력해주세요.'); return; }
  addExpense(item, amount, rational);
  hideModal(recordModal);
});

// 기록 보기
viewRecordsBtn.addEventListener('click', () => {
  recordsSection.classList.toggle('hidden');
});

// 초기화
resetBtn.addEventListener('click', () => {
  if (confirm('정말 초기화하시겠어요?')) {
    localStorage.removeItem('moneyPetBudget');
    location.reload();
  }
});

// 합리성 판단
function calculateRationality(choice) {
  let scoreChange = 0; let xpChange = 0; let emotion = 'normal';
  switch(choice) {
    case 'necessary': scoreChange = +5; xpChange = +30; emotion = 'happy'; break;    // 더 많은 XP
    case 'impulse': scoreChange = -10; xpChange = 0; emotion = 'sad'; break;
    case 'planned': scoreChange = +3; xpChange = +15; emotion = 'happy'; break;       // 더 많은 XP
    case 'regret': scoreChange = -15; xpChange = -10; emotion = 'sad'; break;
  }
  return { scoreChange, xpChange, emotion };
}

// 레벨 계산
function calculateLevel(xp) {
  if (xp < 50) return 1;
  if (xp < 100) return 2;
  if (xp < 200) return 3;
  if (xp < 350) return 4;
  if (xp < 500) return 5;
  if (xp < 700) return 6;
  return Math.floor(xp / 100) + 1;
}
function checkLevelUp(oldLevel, newLevel) {
  if (newLevel > oldLevel) {
    showLevelUpEffect();
    return true;
  }
  return false;
}

// helper to get current pet DOM
function getPetEl() { return document.querySelector('.pet-visual .pet'); }

// render pet stage based on species and level ranges
function updatePetStage() {
  const visual = document.querySelector('.pet-visual');
  const type = budgetData.species || 'bird';
  const level = budgetData.level;
  let html = '';
  // choose visual variant by ranges
  if (type === 'bird') {
    if (level <= 3) {
      html = `
      <div class="pet bird-egg">
        <div class="egg-shell"></div>
        <div class="egg-spots"></div>
      </div>`;
    } else if (level <= 7) {
      html = `
      <div class="pet bird-chick">
        <div class="chick-body">
          <div class="chick-wing left"></div>
          <div class="chick-wing right"></div>
          <div class="chick-face">
            <div class="eye left"></div>
            <div class="eye right"></div>
            <div class="beak"></div>
          </div>
        </div>
        <div class="chick-feet">
          <div class="foot left"></div>
          <div class="foot right"></div>
        </div>
      </div>`;
    } else {
      html = `
      <div class="pet bird-eagle">
        <div class="eagle-body">
          <div class="eagle-head">
            <div class="eye left"></div>
            <div class="eye right"></div>
            <div class="eagle-beak"></div>
          </div>
          <div class="eagle-wing left"></div>
          <div class="eagle-wing right"></div>
          <div class="eagle-tail"></div>
        </div>
      </div>`;
    }
  } else if (type === 'dragon') {
    if (level <= 3) {
      html = `
      <div class="pet dragon-egg">
        <div class="dragon-shell"></div>
        <div class="dragon-scales"></div>
        <div class="egg-glow"></div>
      </div>`;
    } else if (level <= 7) {
      html = `
      <div class="pet dragon-baby">
        <div class="dragon-baby-body">
          <div class="dragon-baby-head">
            <div class="horn left"></div>
            <div class="horn right"></div>
            <div class="eye left"></div>
            <div class="eye right"></div>
            <div class="snout"></div>
            <div class="nostril left"></div>
            <div class="nostril right"></div>
          </div>
          <div class="baby-wing left"></div>
          <div class="baby-wing right"></div>
          <div class="baby-tail"></div>
        </div>
      </div>`;
    } else {
      html = `
      <div class="pet dragon-adult">
        <div class="dragon-adult-body">
          <div class="dragon-adult-head">
            <div class="adult-horn left"></div>
            <div class="adult-horn middle"></div>
            <div class="adult-horn right"></div>
            <div class="eye left"></div>
            <div class="eye right"></div>
            <div class="adult-snout">
              <div class="tooth left"></div>
              <div class="tooth right"></div>
            </div>
          </div>
          <div class="adult-wing left"></div>
          <div class="adult-wing right"></div>
          <div class="adult-tail"></div>
          <div class="fire-breath"></div>
        </div>
      </div>`;
    }
  }

  visual.innerHTML = html;

  // apply size/level classes for pet body for consistent scaling
  const petEl = visual.querySelector('.pet');
  if (petEl) {
    petEl.classList.remove('level-1','level-3','level-6','level-11');
    let levelClass = 'level-1';
    if (level <= 2) levelClass = 'level-1';
    else if (level <= 7) levelClass = 'level-3';
    else if (level <= 11) levelClass = 'level-6';
    else levelClass = 'level-11';
    petEl.classList.add(levelClass);
    // ensure default emotion state
    petEl.classList.remove('happy','sad','normal');
    petEl.classList.add('normal');
  }
}

// particle helpers: fire (visual)
function createFireParticles() {
  const container = document.querySelector('.pet-visual');
  for (let i = 0; i < 5; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = '🔥';
    p.style.left = (50 + (Math.random() - 0.5) * 40) + '%';
    p.style.fontSize = '22px';
    p.style.animationDelay = (i * 0.06) + 's';
    container.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

// 지출 추가
function addExpense(item, amount, rationality) {
  const now = new Date();
  budgetData.totalSpent += amount;
  budgetData.remaining = budgetData.monthlyGoal - budgetData.totalSpent;
  const result = calculateRationality(rationality);
  budgetData.score = Math.max(0, budgetData.score + result.scoreChange);
  budgetData.xp = Math.max(0, budgetData.xp + result.xpChange);
  const oldLevel = budgetData.level;
  budgetData.level = calculateLevel(budgetData.xp);
  // record with date fields
  const record = {
    id: Date.now(),
    item: item,
    amount: amount,
    rationality: rationality,
    date: now.toISOString(),
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    scoreChange: result.scoreChange
  };
  budgetData.records.unshift(record);
  saveToLocalStorage();
  updateUI();
  showPetReaction(result.emotion);
  checkLevelUp(oldLevel, budgetData.level);
  if (budgetData.remaining < 0) { showBudgetWarning(); }
}

// UI 업데이트
function updateUI() {
  petNameEl.textContent = budgetData.petName || '머니';
  levelNumberEl.textContent = budgetData.level;
  monthlyGoalEl.textContent = numberWithCommas(budgetData.monthlyGoal);
  remainingEl.textContent = numberWithCommas(Math.max(0, budgetData.remaining));
  usedEl.textContent = numberWithCommas(budgetData.totalSpent);
  const usedPercent = budgetData.monthlyGoal ? Math.min(100, Math.round((budgetData.totalSpent / budgetData.monthlyGoal) * 100)) : 0;
  usedPercentEl.textContent = usedPercent;
  progressFill.style.width = (usedPercent > 100 ? 100 : usedPercent) + '%';
  progressText.textContent = usedPercent + '%';
  if (budgetData.totalSpent > budgetData.monthlyGoal) progressFill.classList.add('exceeded'); else progressFill.classList.remove('exceeded');
  scoreEl.textContent = budgetData.score;
  // pet appearance
  updatePetAppearance();
  // records
  renderRecords();
}

function updatePetAppearance() {
  // display numeric level
  levelNumberEl.textContent = budgetData.level;
  // update habitat/background
  const species = budgetData.species || 'bird';
  mainScreen.classList.remove('bg-bird','bg-dragon');
  mainScreen.classList.add(`bg-${species}`);
  // also update full-bleed background layer so viewport is filled
  const bgLayer = document.getElementById('bgLayer');
  if (bgLayer) { bgLayer.className = 'bgLayer'; bgLayer.classList.add(`bg-${species}`); }
  // render pet stage markup
  updatePetStage();
}

// Interaction handlers
let feedCooldown = false;
let petCooldown = false;
function handleFeed() {
  if (feedCooldown) return;
  feedCooldown = true; feedBtn.disabled = true; feedBtn.textContent = '간식(대기...)';
  // small XP & score reward
  budgetData.xp += 15; budgetData.score = Math.min(999, budgetData.score + 3);
  const oldLevel = budgetData.level; budgetData.level = calculateLevel(budgetData.xp);
  budgetData.records.unshift({item:'간식 주기', amount:0, rationality:'interaction', date:new Date().toISOString(), scoreChange:+3});
  saveToLocalStorage(); updateUI(); showPetReaction('happy');
  // species-specific particle
  if (budgetData.species === 'dragon') { 
    createFireParticles();
    const fb = getPetEl() && getPetEl().querySelector('.fire-breath');
    if (fb) { fb.style.opacity = 1; setTimeout(() => fb.style.opacity = 0, 900); }
  } else createHeartParticles();
  // 레벨업 체크
  checkLevelUp(oldLevel, budgetData.level);
  setTimeout(() => { feedCooldown=false; feedBtn.disabled=false; feedBtn.textContent='🍪 간식 주기'; }, 10000);
}
function handlePet() {
  if (petCooldown) return;
  petCooldown = true; petBtn.disabled = true; petBtn.textContent = '쓰다듬는 중...';
  const oldLevel = budgetData.level;
  budgetData.xp += 6; budgetData.score = Math.min(999, budgetData.score + 1);
  budgetData.level = calculateLevel(budgetData.xp);
  budgetData.records.unshift({item:'쓰다듬기', amount:0, rationality:'interaction', date:new Date().toISOString(), scoreChange:+1});
  saveToLocalStorage(); updateUI(); showPetReaction('happy');
  // small heart particle
  createHeartParticles();
  checkLevelUp(oldLevel, budgetData.level);
  setTimeout(() => { petCooldown=false; petBtn.disabled=false; petBtn.textContent='🤍 쓰다듬기'; }, 5000);
}

feedBtn && feedBtn.addEventListener('click', handleFeed);
petBtn && petBtn.addEventListener('click', handlePet);

// 메시지 & 반응
function showPetReaction(emotion) {
  const pet = getPetEl();
  if (!pet) return;
  pet.classList.remove('happy','sad','normal');
  pet.classList.add(emotion);
  petMessageEl.style.opacity = 1;
  const messages = {
    happy: ["잘했어요! 현명한 선택이에요 ✨","멋진 판단이었어요! 👏","이렇게 계속해요! 🌟"],
    sad: ["다음엔 더 신중하게 생각해봐요 💭","괜찮아요, 다음 기회에! 💪","조금 아쉬워요... 😢"],
    normal: ["기록됐어요! 📝"]
  };
  const msgList = messages[emotion] || messages.normal;
  petMessageEl.textContent = msgList[Math.floor(Math.random() * msgList.length)];
  setTimeout(() => { petMessageEl.style.opacity = 0; }, 3000);

  if (emotion === 'happy') {
    pet.classList.add('bounce');
    if (budgetData.species === 'dragon') createFireParticles(); else createHeartParticles();
    setTimeout(() => pet.classList.remove('bounce'), 600);
  } else if (emotion === 'sad') {
    pet.classList.add('shake');
    setTimeout(() => pet.classList.remove('shake'), 600);
  }
}

// 파티클
function createHeartParticles() {
  const container = document.querySelector('.pet-container');
  for (let i = 0; i < 6; i++) {
    const heart = document.createElement('div');
    heart.className = 'particle';
    heart.textContent = '💖';
    heart.style.left = (50 + (Math.random() - 0.5) * 60) + '%';
    heart.style.animationDelay = (i * 0.07) + 's';
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 1100);
  }
}

// 레벨업 효과
function createStarParticle() {
  const container = document.querySelector('.pet-container');
  const star = document.createElement('div');
  star.className = 'particle';
  star.textContent = '✨';
  star.style.left = (50 + (Math.random() - 0.5) * 70) + '%';
  star.style.animationDelay = (Math.random() * 0.3) + 's';
  container.appendChild(star);
  setTimeout(() => star.remove(), 1400);
}

function showLevelUpEffect() {
  const screen = document.querySelector('.main-screen');
  const flash = document.createElement('div'); flash.className = 'flash-effect'; screen.appendChild(flash);
  setTimeout(() => flash.remove(), 400);
  const text = document.createElement('div'); text.className = 'levelup-text'; text.textContent = '🎉 LEVEL UP! 🎉'; screen.appendChild(text);
  setTimeout(() => text.remove(), 1600);
  for (let i=0;i<18;i++) createStarParticle();
}

// 예산 경고
function showBudgetWarning() {
  const warning = document.createElement('div'); warning.className = 'budget-warning'; warning.innerHTML = '⚠️ 이번 달 예산을 초과했어요!<br>지출을 줄여보세요.';
  document.body.appendChild(warning);
  setTimeout(() => { warning.classList.add('show'); }, 100);
  setTimeout(() => { warning.classList.remove('show'); setTimeout(()=>warning.remove(),300); }, 3700);
}

// 기록 렌더
function renderRecords() {
  recordsUl.innerHTML = '';
  if (!budgetData.records.length) {
    recordsUl.innerHTML = '<li>기록이 없습니다.</li>'; return;
  }
  const map = {necessary:'합리적', planned:'계획적', impulse:'충동구매', regret:'후회', interaction:'상호작용'};
  budgetData.records.slice(0,12).forEach(r => {
    const li = document.createElement('li');
    const dateObj = new Date(r.date);
    const dateLabel = `${r.year}년 ${r.month}월 ${r.day}일`;
    const timeLabel = dateObj.toLocaleTimeString('ko-KR', {hour:'2-digit', minute:'2-digit'});
    const label = map[r.rationality] || r.rationality;
    const amountText = r.amount ? `${numberWithCommas(r.amount)}원` : `-`;
    const amountClass = r.amount ? 'negative' : 'zero';

    li.innerHTML = `
      <div style="display:flex;flex-direction:column;">
        <div class="record-date">${dateLabel}</div>
        <div class="record-info">
          <div class="record-title">${r.item} ${r.amount ? '('+label+')' : '('+label+')'}</div>
          <div class="record-time">${timeLabel}</div>
        </div>
      </div>
      <div class="record-amount ${amountClass}">${r.amount ? '-' + numberWithCommas(r.amount) + '원' : '0원'}</div>
    `;
    li.className = 'record-item';
    recordsUl.appendChild(li);
  });
}

function numberWithCommas(x){return String(x).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
