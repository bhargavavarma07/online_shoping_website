// Cart Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Add product to cart
function addToCart(productId, productName, price, image) {
  const existingProduct = cart.find(item => item.id === productId);
  
  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({
      id: productId,
      name: productName,
      price: price,
      image: image,
      quantity: 1
    });
  }
  
  saveCart();
  updateCartCount();
  showNotification(`${productName} added to cart!`);
}

// Remove product from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  loadCart(); // Refresh cart display
}

// Update product quantity
function updateQuantity(productId, quantity) {
  const product = cart.find(item => item.id === productId);
  if (product) {
    product.quantity = Math.max(1, parseInt(quantity));
    saveCart();
    loadCart(); // Refresh cart display
  }
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart count in navbar
function updateCartCount() {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartCountElement = document.querySelector('.cart-count');
  if (cartCountElement) {
    cartCountElement.textContent = cartCount;
  }
}

// Load and display cart items
function loadCart() {
  const cartTableBody = document.querySelector('.cart-table tbody');
  if (!cartTableBody) return;

  cartTableBody.innerHTML = '';
  
  if (cart.length === 0) {
    cartTableBody.innerHTML = '<tr><td colspan="5" class="text-center" style="padding: 40px;">Your cart is empty</td></tr>';
    updateCartSummary();
    return;
  }

  cart.forEach(item => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="cart-item-image">${item.image || '📦'}</div>
      </td>
      <td>${item.name}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>
        <input type="number" class="quantity-input" value="${item.quantity}" 
               onchange="updateQuantity('${item.id}', this.value)" min="1">
      </td>
      <td>$${(item.price * item.quantity).toFixed(2)}</td>
      <td>
        <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
      </td>
    `;
    cartTableBody.appendChild(row);
  });

  updateCartSummary();
}

// Update cart summary (totals)
function updateCartSummary() {
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1; // 10% tax
  const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
  const total = subtotal + tax + shipping;

  const subtotalElement = document.querySelector('[data-subtotal]');
  const taxElement = document.querySelector('[data-tax]');
  const shippingElement = document.querySelector('[data-shipping]');
  const totalElement = document.querySelector('[data-total]');

  if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
  if (taxElement) taxElement.textContent = `$${tax.toFixed(2)}`;
  if (shippingElement) {
    shippingElement.innerHTML = `$${shipping.toFixed(2)} ${shipping === 0 ? '<span style="color: var(--primary-color); font-weight: bold;">(FREE)</span>' : ''}`;
  }
  if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;
}

// Show notification
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #4CAF50;
    color: white;
    padding: 15px 20px;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 1000;
    animation: slideIn 0.3s ease-in-out;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Form validation
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(password) {
  return password.length >= 6;
}

// Login form handler
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  if (!validateEmail(email)) {
    alert('Please enter a valid email address');
    return;
  }

  if (!validatePassword(password)) {
    alert('Password must be at least 6 characters');
    return;
  }

  // Store user info in localStorage
  localStorage.setItem('user', JSON.stringify({
    email: email,
    loginTime: new Date().toLocaleString()
  }));

  alert('Login successful! Redirecting...');
  window.location.href = 'index.html';
}

// Registration form handler
function handleRegistration(event) {
  event.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const phone = document.getElementById('phone').value;

  if (!name.trim()) {
    alert('Please enter your name');
    return;
  }

  if (!validateEmail(email)) {
    alert('Please enter a valid email address');
    return;
  }

  if (!validatePassword(password)) {
    alert('Password must be at least 6 characters');
    return;
  }

  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }

  if (!phone.trim()) {
    alert('Please enter your phone number');
    return;
  }

  // Store user info in localStorage
  localStorage.setItem('user', JSON.stringify({
    name: name,
    email: email,
    phone: phone,
    registrationTime: new Date().toLocaleString()
  }));

  alert('Registration successful! Redirecting to login...');
  window.location.href = 'login.html';
}

// Check if user is logged in
function checkUserLogin() {
  const user = localStorage.getItem('user');
  const userLink = document.querySelector('[data-user-link]');
  
  if (user && userLink) {
    const userData = JSON.parse(user);
    userLink.textContent = `${userData.name || 'My Account'}`;
    userLink.href = '#';
  }
}

// Logout function
function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('cart');
  cart = [];
  alert('You have been logged out');
  window.location.href = 'login.html';
}

// Filter products
function filterProducts() {
  const minPrice = parseFloat(document.querySelector('[data-min-price]')?.value) || 0;
  const maxPrice = parseFloat(document.querySelector('[data-max-price]')?.value) || 10000;
  const searchTerm = document.querySelector('[data-search]')?.value.toLowerCase() || '';

  const products = document.querySelectorAll('.product-card');
  
  products.forEach(product => {
    const priceText = product.querySelector('.product-price').textContent;
    const price = parseFloat(priceText.replace('$', ''));
    const title = product.querySelector('.product-title').textContent.toLowerCase();

    const matchesPrice = price >= minPrice && price <= maxPrice;
    const matchesSearch = title.includes(searchTerm);

    product.style.display = (matchesPrice && matchesSearch) ? 'block' : 'none';
  });
}

// Sort products
function sortProducts(sortBy) {
  const container = document.querySelector('.products-container');
  if (!container) return;

  const products = Array.from(document.querySelectorAll('.product-card'));

  products.sort((a, b) => {
    const getPrice = (product) => parseFloat(product.querySelector('.product-price').textContent.replace('$', ''));
    const getTitle = (product) => product.querySelector('.product-title').textContent;

    switch (sortBy) {
      case 'price-low':
        return getPrice(a) - getPrice(b);
      case 'price-high':
        return getPrice(b) - getPrice(a);
      case 'title-asc':
        return getTitle(a).localeCompare(getTitle(b));
      default:
        return 0;
    }
  });

  container.innerHTML = '';
  products.forEach(product => container.appendChild(product));
}

// Search products
function searchProducts(searchTerm) {
  const products = document.querySelectorAll('.product-card');
  const term = searchTerm.toLowerCase();

  products.forEach(product => {
    const title = product.querySelector('.product-title').textContent.toLowerCase();
    product.style.display = title.includes(term) ? 'block' : 'none';
  });
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  checkUserLogin();

  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
});

// Checkout function
function checkout() {
  if (cart.length === 0) {
    alert('Your cart is empty');
    return;
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  alert(`Proceeding to checkout. Total amount: $${total.toFixed(2)}`);
  // In a real application, this would redirect to a payment gateway
}
