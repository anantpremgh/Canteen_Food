const menuItems = [
  { id: 1, name: 'Water', price: 5 },
  { id: 2, name: 'Full Veg Thali', price: 90 },
  { id: 3, name: 'Dosha', price: 70 },
  { id: 4, name: 'Rumali Roti', price: 8 },
  { id: 5, name: 'Tandoori Roti', price: 12 },
  { id: 6, name: 'Butter Naan', price: 15 },
  { id: 7, name: 'Garlic Naan', price: 18 },
  { id: 8, name: 'Shahi Paneer', price: 40 },
  { id: 9, name: 'Matar Paneer', price: 35 },
  { id: 10, name: 'Veg Biryani', price: 30 },
  { id: 11, name: 'Lassi', price: 40 },
  { id: 12, name: 'Veg Burger', price: 69 },
  { id: 13, name: 'Pizza', price: 99 }
];

let cart = [];
let currentSection = 'menu';

const menuGrid = document.getElementById('menu-grid');
const ordersList = document.getElementById('orders-list');
const itemCount = document.getElementById('item-count');
const cartBadge = document.getElementById('cart-badge');
const orderSummary = document.getElementById('order-summary');
const totalAmount = document.getElementById('total-amount');
const navMenu = document.getElementById('nav-menu');
const navOrders = document.getElementById('nav-orders');
const navPayment = document.getElementById('nav-payment');
const paymentForm = document.getElementById('payment-form');
const paymentDetails = document.getElementById('payment-details');
const payBtn = document.getElementById('pay-btn');
const paymentMessage = document.getElementById('payment-message');

function getImageUrl(name) {
  return imageMap[name] || `https://via.placeholder.com/120?text=${encodeURIComponent(name)}`;
}

function getTotalItems() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getTotalPrice() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateUI() {
  const totalItems = getTotalItems();
  cartBadge.textContent = totalItems;
  cartBadge.style.display = totalItems ? 'flex' : 'none';
  itemCount.textContent = `${totalItems} item${totalItems > 1 ? 's' : ''} selected`;
  itemCount.style.display = totalItems ? 'inline-block' : 'none';
  payBtn.disabled = !cart.length;
}

function renderOrders() {
  if (!cart.length) {
    ordersList.innerHTML = '<div class="empty-state">No items in your cart yet!<br>Go to Menu to add items.</div>';
    return;
  }
  ordersList.innerHTML = cart.map(({ id, name, price, quantity }) => `
    <div class="order-item">
      <div class="order-details">
        <div class="order-name">${name}</div>
        <div class="order-price">₹${price} each</div>
      </div>
      <div class="quantity-controls">
        <button class="qty-btn" data-id="${id}" data-action="decrease">-</button>
        <span class="quantity">${quantity}</span>
        <button class="qty-btn" data-id="${id}" data-action="increase">+</button>
        <button class="remove-btn" data-id="${id}">Remove</button>
      </div>
    </div>
  `).join('');
}

function renderPayment() {
  if (!cart.length) {
    orderSummary.innerHTML = '<div class="empty-state">No items to pay for!</div>';
    totalAmount.textContent = '₹0';
    payBtn.disabled = true;
    return;
  }
  const total = getTotalPrice();
  orderSummary.innerHTML = cart.map(i => `
    <div style="display:flex; justify-content: space-between; margin-bottom:8px;">
      <span>${i.name} x ${i.quantity}</span>
      <span>₹${i.price * i.quantity}</span>
    </div>`).join('');
  totalAmount.textContent = `₹${total}`;
  payBtn.disabled = false;
}

function showSection(section) {
  ['menu', 'orders', 'payment'].forEach(id => document.getElementById(id).classList.remove('active'));
  [navMenu, navOrders, navPayment].forEach(btn => btn.classList.remove('active'));
  document.getElementById(section).classList.add('active');
  if (section === 'menu') navMenu.classList.add('active');
  else if (section === 'orders') navOrders.classList.add('active');
  else navPayment.classList.add('active');
  currentSection = section;
  if (section === 'orders') renderOrders();
  if (section === 'payment') renderPayment();
}

navMenu.addEventListener('click', () => showSection('menu'));
navOrders.addEventListener('click', () => showSection('orders'));
navPayment.addEventListener('click', () => showSection('payment'));

menuGrid.addEventListener('click', e => {
  if (e.target.classList.contains('add-btn')) {
    const id = Number(e.target.closest('.menu-item').dataset.id);
    const item = menuItems.find(i => i.id === id);
    if (!item) return;
    const cartItem = cart.find(i => i.id === id);
    if (cartItem) cartItem.quantity++;
    else cart.push({ ...item, quantity: 1 });
    updateUI();
  }
});

ordersList.addEventListener('click', e => {
  const id = Number(e.target.dataset.id);
  if (e.target.classList.contains('qty-btn')) {
    const change = e.target.dataset.action === 'increase' ? 1 : -1;
    const cartItem = cart.find(i => i.id === id);
    if (!cartItem) return;
    cartItem.quantity += change;
    if (cartItem.quantity <= 0) cart = cart.filter(i => i.id !== id);
    updateUI();
    renderOrders();
  } else if (e.target.classList.contains('remove-btn')) {
    cart = cart.filter(i => i.id !== id);
    updateUI();
    renderOrders();
  }
});

const paymentForms = {
  card: `
    <div class="form-group">
      <label for="card-number">Card Number</label>
      <input type="text" id="card-number" name="cardNumber" placeholder="1234 5678 9012 3456" required maxlength="19"
        pattern="\\d{13,19}" title="Card number must be between 13 and 19 digits" />
      <div id="card-number-error" class="error-message"></div>
    </div>
    <div class="form-group">
      <label for="cardholder-name">Cardholder Name</label>
      <input type="text" id="cardholder-name" name="cardholderName" placeholder="Your Name" required
        pattern="[A-Za-z ]{2,}" title="Only letters and spaces, at least 2 characters" />
      <div id="cardholder-name-error" class="error-message"></div>
    </div>
    <div class="form-group">
      <label for="expiry-date">Expiry Date</label>
      <input type="month" id="expiry-date" name="expiryDate" min="${new Date().toISOString().slice(0,7)}" required />
      <div id="expiry-date-error" class="error-message"></div>
    </div>
    <div class="form-group">
      <label for="cvv">CVV</label>
      <input type="password" id="cvv" name="cvv" placeholder="123" required maxlength="3" pattern="\\d{3}"
        title="Exactly 3 digits" />
      <div id="cvv-error" class="error-message"></div>
    </div>
  `,
  upi: `
    <div class="form-group">
      <label for="upi-id">UPI ID</label>
      <input type="text" id="upi-id" name="upiId" placeholder="example@bank" required
        pattern="^[\\w.-]+@[\\w.-]+$" title="Please enter a valid UPI ID, e.g example@bank" />
      <div id="upi-id-error" class="error-message"></div>
    </div>
  `,
  cash: `<div class="cash-info">Pay cash on delivery. Please keep change ready.</div>`
};

paymentForm.setAttribute('novalidate', true);

function showValidation(input) {
  const errorElem = input.nextElementSibling;
  if (!input.validity.valid) {
    if (input.validity.valueMissing) errorElem.textContent = 'This field is required.';
    else if (input.validity.patternMismatch) errorElem.textContent = input.title || 'Invalid format.';
    else errorElem.textContent = 'Invalid input.';
    errorElem.style.display = 'block';
  } else {
    errorElem.textContent = '';
    errorElem.style.display = 'none';
  }
}

function addRealTimeValidation() {
  const inputs = paymentForm.querySelectorAll('input[required]');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      showValidation(input);
      payBtn.disabled = !paymentForm.checkValidity();
    });
  });
}

paymentForm.addEventListener('change', e => {
  if (e.target.name === 'paymentMode') {
    paymentDetails.innerHTML = paymentForms[e.target.value] || '';
    if (e.target.value === 'cash') {
      payBtn.disabled = false;
    } else {
      payBtn.disabled = true;
      setTimeout(addRealTimeValidation, 0);
    }
  }
});

paymentForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!paymentForm.checkValidity()) {
    paymentForm.reportValidity();
    return;
  }
  payBtn.disabled = true;
  paymentMessage.style.display = 'block';
  paymentMessage.style.color = '#333';
  paymentMessage.textContent = 'Processing payment...';
  setTimeout(() => {
    paymentMessage.textContent = '✅ Payment successful! Thank you for your order.';
    paymentMessage.style.color = '#28a745';
    setTimeout(() => {
      cart = [];
      updateUI();
      showSection('menu');
      paymentMessage.style.display = 'none';
      paymentForm.reset();
      payBtn.disabled = true;
      renderOrders();
      renderPayment();
    }, 3000);
  }, 2500);
});

loadMenu();
updateUI();
renderOrders();
zrenderPayment();
showSection('menu');
