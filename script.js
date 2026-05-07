// ======================== USER AUTH SYSTEM ========================
let currentUser = null;
let users = JSON.parse(localStorage.getItem('coffee_users')) || [];

function saveUsers() {
  localStorage.setItem('coffee_users', JSON.stringify(users));
}

function updateUserUI() {
  const userNameSpan = document.getElementById('userNameDisplay');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginBtn = document.getElementById('loginBtnDropdown');
  const signupBtn = document.getElementById('signupBtnDropdown');
  
  if (currentUser) {
    userNameSpan.innerHTML = currentUser.name.split(' ')[0];
    logoutBtn.style.display = 'block';
    if(loginBtn) loginBtn.style.display = 'none';
    if(signupBtn) signupBtn.style.display = 'none';
  } else {
    userNameSpan.innerHTML = 'Account';
    logoutBtn.style.display = 'none';
    if(loginBtn) loginBtn.style.display = 'block';
    if(signupBtn) signupBtn.style.display = 'block';
  }
}

function loginUser(email, password) {
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    currentUser = user;
    if (!currentUser.cart) currentUser.cart = [];
    updateUserUI();
    closeAuthModals();
    loadUserCart();
    alert(`Welcome back, ${user.name}!`);
    return true;
  }
  alert('Invalid email or password!');
  return false;
}

function signupUser(name, email, password) {
  if (users.find(u => u.email === email)) {
    alert('Email already registered! Please login.');
    return false;
  }
  const newUser = { name, email, password, cart: [] };
  users.push(newUser);
  saveUsers();
  currentUser = newUser;
  updateUserUI();
  closeAuthModals();
  loadUserCart();
  alert(`Account created successfully! Welcome ${name}!`);
  return true;
}

function logoutUser() {
  saveUserCart();
  currentUser = null;
  updateUserUI();
  cart = [];
  updateCartUI();
  renderCartPage();
  alert('Logged out successfully!');
}

// ======================== CART SYSTEM ========================
let cart = [];

function loadUserCart() {
  if (currentUser && currentUser.cart) {
    cart = [...currentUser.cart];
  } else {
    cart = [];
  }
  updateCartUI();
  renderCartPage();
}

function saveUserCart() {
  if (currentUser) {
    currentUser.cart = [...cart];
    const index = users.findIndex(u => u.email === currentUser.email);
    if (index !== -1) {
      users[index].cart = [...cart];
      saveUsers();
    }
  }
}

function updateCartUI() {
  const navCartCount = document.getElementById('navCartCount');
  const orderTotalSpan = document.getElementById('orderTotal');
  const cartPageTotalSpan = document.getElementById('cartPageTotal');
  const gcashAmountSpan = document.getElementById('gcashAmount');
  
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if(navCartCount) navCartCount.innerText = totalItems;
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if(orderTotalSpan) orderTotalSpan.innerText = total;
  if(cartPageTotalSpan) cartPageTotalSpan.innerText = total;
  if(gcashAmountSpan) gcashAmountSpan.innerText = total;
  return total;
}

function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1, id: Date.now() + Math.random() });
  }
  saveUserCart();
  updateCartUI();
  renderCartPage();
  alert(`✨ ${name} added to your cart!`);
}

function updateQuantity(index, delta) {
  if (cart[index]) {
    const newQuantity = cart[index].quantity + delta;
    if (newQuantity <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = newQuantity;
    }
    saveUserCart();
    updateCartUI();
    renderCartPage();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveUserCart();
  updateCartUI();
  renderCartPage();
}

function renderCartPage() {
  const cartContainer = document.getElementById('cartItemsList');
  if (!cartContainer) return;
  
  if (cart.length === 0) {
    cartContainer.innerHTML = '<div class="empty-cart-message">Your cart is empty. Add some delicious items from the Menu!</div>';
    return;
  }
  
  cartContainer.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <div class="cart-item-price">${item.price} ₽ each</div>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn" data-index="${idx}" data-delta="-1">-</button>
        <span class="quantity-num">${item.quantity}</span>
        <button class="quantity-btn" data-index="${idx}" data-delta="1">+</button>
      </div>
      <div class="cart-item-price">${item.price * item.quantity} ₽</div>
      <button class="remove-item-btn" data-index="${idx}"><i class="fas fa-trash-alt"></i></button>
    </div>
  `).join('');
  
  document.querySelectorAll('.quantity-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.getAttribute('data-index'));
      const delta = parseInt(btn.getAttribute('data-delta'));
      updateQuantity(idx, delta);
    });
  });
  
  document.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.getAttribute('data-index'));
      removeFromCart(idx);
    });
  });
  updateCartUI();
}

// ======================== PAGE NAVIGATION ========================
const pages = {
  home: document.getElementById('home-page'),
  menu: document.getElementById('menu-page'),
  about: document.getElementById('about-page'),
  contact: document.getElementById('contact-page'),
  cart: document.getElementById('cart-page')
};
const navLinks = document.querySelectorAll('.nav-link');

function showPage(pageId) {
  Object.values(pages).forEach(page => {
    if (page) page.classList.remove('active-page');
  });
  if (pages[pageId]) pages[pageId].classList.add('active-page');
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('data-page') === pageId) {
      link.classList.add('active');
    }
  });
}

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    const pageId = link.getAttribute('data-page');
    if (pageId === 'cart') {
      renderCartPage();
    }
    showPage(pageId);
  });
});

document.getElementById('exploreMenuBtn')?.addEventListener('click', () => showPage('menu'));

// ======================== MODAL MANAGEMENT ========================
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const checkoutModal = document.getElementById('checkoutModal');
const gcashModal = document.getElementById('gcashModal');

function closeAuthModals() {
  if(loginModal) loginModal.style.display = 'none';
  if(signupModal) signupModal.style.display = 'none';
}

document.querySelectorAll('.close-auth').forEach(btn => {
  btn.addEventListener('click', closeAuthModals);
});

window.addEventListener('click', (e) => {
  if (e.target === loginModal) closeAuthModals();
  if (e.target === signupModal) closeAuthModals();
  if (e.target === checkoutModal) checkoutModal.style.display = 'none';
  if (e.target === gcashModal) gcashModal.style.display = 'none';
});

document.getElementById('loginBtnDropdown')?.addEventListener('click', (e) => {
  e.preventDefault();
  loginModal.style.display = 'block';
});
document.getElementById('signupBtnDropdown')?.addEventListener('click', (e) => {
  e.preventDefault();
  signupModal.style.display = 'block';
});
document.getElementById('switchToSignup')?.addEventListener('click', (e) => {
  e.preventDefault();
  loginModal.style.display = 'none';
  signupModal.style.display = 'block';
});
document.getElementById('switchToLogin')?.addEventListener('click', (e) => {
  e.preventDefault();
  signupModal.style.display = 'none';
  loginModal.style.display = 'block';
});
document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
  e.preventDefault();
  logoutUser();
});

// Login/Signup forms
document.getElementById('loginForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  loginUser(email, password);
});

document.getElementById('signupForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  signupUser(name, email, password);
});

// ======================== ADD TO CART BUTTONS ========================
function attachAddToCartEvents() {
  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.removeEventListener('click', addToCartHandler);
    btn.addEventListener('click', addToCartHandler);
  });
}

function addToCartHandler(e) {
  const name = e.currentTarget.getAttribute('data-name');
  const price = parseInt(e.currentTarget.getAttribute('data-price'));
  addToCart(name, price);
}

// ======================== SEARCH ========================
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

function filterMenu() {
  const query = searchInput.value.toLowerCase().trim();
  document.querySelectorAll('#menu-page .coffee-card').forEach(card => {
    const productName = card.getAttribute('data-name').toLowerCase();
    card.style.display = (query === '' || productName.includes(query)) ? '' : 'none';
  });
}
searchBtn?.addEventListener('click', filterMenu);
searchInput?.addEventListener('keyup', (e) => { if(e.key === 'Enter') filterMenu(); });

// ======================== CHECKOUT & PAYMENT ========================
let selectedPayment = "cod";

document.getElementById('checkoutFromCartBtn')?.addEventListener('click', () => {
  if (cart.length === 0) {
    alert("Your cart is empty! Add some items first.");
    return;
  }
  updateCartUI();
  checkoutModal.style.display = 'block';
});

document.querySelector('.close-checkout')?.addEventListener('click', () => {
  checkoutModal.style.display = 'none';
  gcashModal.style.display = 'none';
});

document.querySelectorAll('.payment-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    selectedPayment = opt.getAttribute('data-method');
    
    if (selectedPayment === 'gcash') {
      updateCartUI();
      gcashModal.style.display = 'block';
    }
  });
});
document.querySelector('.payment-option[data-method="cod"]')?.classList.add('selected');

document.querySelector('.close-gcash')?.addEventListener('click', () => {
  gcashModal.style.display = 'none';
});

document.getElementById('confirmGcashPaymentBtn')?.addEventListener('click', () => {
  const total = updateCartUI();
  alert(`✅ GCash Payment Confirmed!\nAmount: ${total} ₽\nThank you for your order!`);
  gcashModal.style.display = 'none';
  checkoutModal.style.display = 'none';
  cart = [];
  saveUserCart();
  updateCartUI();
  renderCartPage();
  showPage('home');
});

document.getElementById('placeOrderBtn')?.addEventListener('click', () => {
  const name = document.getElementById('customerName').value.trim();
  const address = document.getElementById('customerAddress').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();
  const total = updateCartUI();

  if (cart.length === 0) return alert("Your cart is empty!");
  if (!name || !address || !phone) return alert("Please fill all fields.");

  if (selectedPayment === 'creditcard') {
    alert(`💳 Credit Card Payment Selected!\nTotal: ${total} ₽\nOrder placed successfully!`);
    cart = [];
    saveUserCart();
    updateCartUI();
    renderCartPage();
    checkoutModal.style.display = 'none';
    showPage('home');
  } else if (selectedPayment === 'cod') {
    alert(`✅ Order confirmed!\nTotal: ${total} ₽\nPay when delivered. Thank you!`);
    cart = [];
    saveUserCart();
    updateCartUI();
    renderCartPage();
    checkoutModal.style.display = 'none';
    showPage('home');
  }
});

// ======================== CONTACT FORM ========================
document.getElementById('sendMsgBtn')?.addEventListener('click', () => {
  const name = document.getElementById('contactName')?.value.trim();
  const email = document.getElementById('contactEmail')?.value.trim();
  const msg = document.getElementById('contactMsg')?.value.trim();
  if (!name || !email || !msg) return alert("Please fill all fields.");
  alert(`Thank you ${name}! Your message has been sent.`);
  document.getElementById('contactName').value = '';
  document.getElementById('contactEmail').value = '';
  document.getElementById('contactMsg').value = '';
});

// ======================== INITIALIZE ========================
showPage('home');
loadUserCart();
attachAddToCartEvents();

const menuPage = document.getElementById('menu-page');
const observer = new MutationObserver(() => attachAddToCartEvents());
observer.observe(menuPage, { childList: true, subtree: true });