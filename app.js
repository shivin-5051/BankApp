console.log('JavaScript is Working!');

// ========================
// HELPER: GREETING
// ========================
function greetUser(userName) {
  console.log("Welcome, " + userName);
}
greetUser('Shivin Byanjankar');

// ========================
// HELPER: TOAST MESSAGES
// ========================
function showToast(message, type ='info'){
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Trigger show animation
  setTimeout(() => toast.classList.add('show'), 100);

  // Auto remove after 3s
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => container.removeChild(toast), 400);
  }, 3000);
}

// ========================
// GLOBAL DATA
// ========================
const accounts = [{ accNo: 101, name: 'A', balance: 500 }];
const transactions = [];
const MAX_AMOUNT = 1_000_000_000;
let lastCreatedAccNo = null; 

// ========================
// LOCAL STORAGE HELPERS
// ========================
function saveData() {
  localStorage.setItem('accounts', JSON.stringify(accounts));
  localStorage.setItem('transactions', JSON.stringify(transactions));
}
function loadData() {
  const storedAccounts = localStorage.getItem('accounts');
  const storedTransactions = localStorage.getItem('transactions');
  if (storedAccounts) accounts.splice(0, accounts.length, ...JSON.parse(storedAccounts));
  if (storedTransactions) transactions.splice(0, transactions.length, ...JSON.parse(storedTransactions));
}

// ========================
// COMMON ACCOUNT HELPER
// ========================
function getAccount(accountNo) {
  return accounts.find(acc => acc.accNo === accountNo) || null;
}

// ========================
// ACCOUNT CREATION
// ========================
const form = document.querySelector('#account-form');
form.addEventListener('submit', function (event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const accountNo = parseInt(document.querySelector('#accountNo').value);
  const name = document.querySelector('#name').value;
  const balance = parseFloat(document.querySelector('#balance').value);

  const success = createAccount(accountNo, name, balance);
  if (success) {
    renderAccounts();
    form.reset();
  }
  submitBtn.disabled = false;
});

function createAccount(accountNo, name, balance) {
  if (accountNo === lastCreatedAccNo) {
    showToast("⚠️ You just created this account!");
    return false;
  }
  if (accounts.some(acc => acc.accNo === accountNo)) {
    showToast('❌ Account number must be unique!', 'error');
    return false;
  }
  if (name.trim() === '') {
    showToast('❌ Name cannot be blank!', 'error');
    return false;
  }
  if (isNaN(balance) || balance < 0) {
    showToast('❌ Balance must be a valid number!', 'error');
    return false;
  }
  if (balance > MAX_AMOUNT) {
    showToast(`❌ Balance cannot exceed ${MAX_AMOUNT}`, 'error');
    return false;
  }

  accounts.push({ accNo: accountNo, name: name.trim(), balance: balance });
  lastCreatedAccNo = accountNo;
  saveData();
  showToast(`✅ Account ${accountNo} created successfully!`, 'success');
  return true;
}

// ========================
// DEPOSIT FEATURE
// ========================
const depositForm = document.querySelector('#deposit-form');
depositForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const accNo = parseInt(document.querySelector('#depositAccNo').value);
  const amount = parseFloat(document.querySelector('#depositAmount').value);

  if (depositMoney(accNo, amount)) {
    renderAccounts();
    depositForm.reset();
  }
  submitBtn.disabled = false;
});

function depositMoney(accountNo, amount) {
  const account = getAccount(accountNo);
  if (!account) return showToast('❌ Account not found!', 'error'), false;
  if (isNaN(amount) || amount <= 0) return showToast('❌ Invalid deposit amount!', 'error'), false;
  if (account.balance + amount > MAX_AMOUNT) return showToast('❌ Deposit exceeds maximum allowed!', 'error'), false;

  account.balance += amount;
  transactions.push({ accNo: accountNo, type: 'Deposit', amount, date: new Date().toLocaleString() });
  saveData();
  showToast(`✅ Deposit successful! New Balance: ${account.balance}`, 'success');
  renderTransactions();
  return true;
}

// ========================
// WITHDRAW FEATURE
// ========================
const withdrawForm = document.querySelector('#withdraw-form');
withdrawForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const accNo = parseInt(document.querySelector('#withdrawAccNo').value);
  const amount = parseFloat(document.querySelector('#withdrawAmount').value);

  if (withdrawMoney(accNo, amount)) {
    renderAccounts();
    withdrawForm.reset();
  }
  submitBtn.disabled = false;
});

function withdrawMoney(accountNo, amount) {
  const account = getAccount(accountNo);
  if (!account) return showToast('❌ Account not found!', 'error'), false;
  if (isNaN(amount) || amount <= 0) return showToast('❌ Invalid withdraw amount!', 'error'), false;
  if (amount > MAX_AMOUNT) return showToast('❌ Withdraw amount too large!', 'error'), false;
  if (account.balance < amount) return showToast(`❌ Insufficient funds! Balance: ${account.balance}`, 'error'), false;

  account.balance -= amount;
  transactions.push({ accNo: accountNo, type: 'Withdraw', amount, date: new Date().toLocaleString() });
  saveData();
  showToast(`✅ Withdraw successful! New Balance: ${account.balance}`, 'success');
  renderTransactions();
  return true;
}

// ========================
// CHECK BALANCE
// ========================
const checkForm = document.querySelector('#check-form');
const checkResult = document.querySelector('#check-result');
checkForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const accNo = parseInt(document.querySelector('#checkAccNo').value);
  const account = getAccount(accNo);
  if (!account) {
    checkResult.textContent = '❌ Account not found!';
    checkResult.style.color = 'red';
  } else {
    checkResult.textContent = `✅ AccNo: ${account.accNo}, Name: ${account.name}, Balance: ${account.balance}`;
    checkResult.style.color = 'green';
  }
});

// ========================
// DELETE ACCOUNT
// ========================
const deleteForm = document.querySelector('#delete-form');
deleteForm.addEventListener('submit', function(event) {
  event.preventDefault();
  const accNo = parseInt(document.querySelector('#deleteAccNo').value);
  deleteAccount(accNo);
  deleteForm.reset();
});
function deleteAccount(accNo) {
  const index = accounts.findIndex(acc => acc.accNo == accNo);
  if (index === -1) return showToast('❌ Account not found!', 'error'), false;
  if (!confirm(`Are you sure you want to delete account ${accNo}?`)) return false;

  accounts.splice(index, 1);
  for (let i = transactions.length - 1; i >= 0; i--) if (transactions[i].accNo == accNo) transactions.splice(i, 1);
  saveData();
  renderAccounts();
  renderTransactions();
  showToast(`✅ Account ${accNo} deleted successfully!`, 'success');
  return true;
}

// ========================
// RESET ALL DATA
// ========================
document.querySelector('#resetBtn').addEventListener('click', resetAll);
function resetAll() {
  if (!confirm('⚠️ This will delete all accounts and transactions. Proceed?')) return;
  accounts.splice(0, accounts.length);
  transactions.splice(0, transactions.length);
  localStorage.clear();
  renderAccounts();
  renderTransactions();
  showToast('✅ All data cleared!', 'success');
}

// ========================
// RENDER FUNCTIONS
// ========================
function renderTransactions() {
  const tbody = document.querySelector('#transaction-table tbody');
  tbody.innerHTML = '';
  transactions.forEach(trx => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${trx.accNo}</td>
      <td>${trx.type}</td>
      <td>${trx.amount}</td>
      <td>${trx.date}</td>
    `;
    tbody.appendChild(row);
  });
}
function renderAccounts() {
  const list = document.querySelector('#account-list');
  list.innerHTML = '';
  accounts.forEach(acc => {
    const item = document.createElement('li');
    item.textContent = `AccNo: ${acc.accNo}, Name: ${acc.name}, Balance: ${acc.balance}`;
    list.appendChild(item);
  });
}

// ========================
// INITIAL LOAD
// ========================
loadData();
renderAccounts();
renderTransactions();
