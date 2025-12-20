// Mobile Menu Toggle
const menuOpenButton = document.getElementById('menu-open-button');
const menuCloseButton = document.getElementById('menu-close-button');
const navLinks = document.querySelectorAll('.nav-link');

// Function to toggle mobile menu
function toggleMobileMenu() {
    document.body.classList.toggle('show-mobile-menu');
}

// Event listeners for menu buttons
menuOpenButton.addEventListener('click', toggleMobileMenu);
menuCloseButton.addEventListener('click', toggleMobileMenu);

// Close menu when clicking on nav links
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        document.body.classList.remove('show-mobile-menu');
    });
});

// Login Modal
const loginButton = document.getElementById('login-button');
const loginModal = document.getElementById('login-modal');
const closeButton = document.querySelector('.close');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authTabs = document.querySelectorAll('.auth-tab');
const authContents = document.querySelectorAll('.auth-content');

// Show Modal
loginButton.addEventListener('click', () => {
    loginModal.style.display = 'block';
});

// Close Modal
closeButton.addEventListener('click', () => {
    loginModal.style.display = 'none';
});

// Close Modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
});

// Tab Switching
authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and contents
        authTabs.forEach(t => t.classList.remove('active'));
        authContents.forEach(c => c.classList.remove('active'));

        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        document.getElementById(`${tab.dataset.tab}-tab`).classList.add('active');
    });
});

// Function to update UI based on authentication state
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('user'));
    const loginButton = document.getElementById('login-button');

    if (user) {
        loginButton.textContent = `Welcome, ${user.name}`;
        loginButton.classList.add('profile-name');
        // Add a logout option
        loginButton.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.reload();
        });
    } else {
        loginButton.textContent = 'LOGIN';
        loginButton.classList.remove('profile-name');
    }
}

// Check auth state on page load
document.addEventListener('DOMContentLoaded', updateAuthUI);

// Handle Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Store token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Update UI
            loginButton.textContent = `Hello, ${data.user.name}`;
            loginModal.style.display = 'none';
            
            // Show success message
            alert('Login successful!');
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Error logging in. Please try again.');
    }
});

// Handle Signup
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const phone = document.getElementById('signup-phone').value;

    // Clear any existing error messages
    document.querySelectorAll('.error-message').forEach(el => el.remove());
    document.querySelectorAll('.form-group input').forEach(input => input.style.borderColor = '');

    // Validate all fields
    let hasError = false;
    if (!name) {
        showError(signupName, 'Name is required');
        hasError = true;
    }
    if (!email) {
        showError(signupEmail, 'Email is required');
        hasError = true;
    }
    if (!password) {
        showError(signupPassword, 'Password is required');
        hasError = true;
    }
    if (!confirmPassword) {
        showError(signupConfirmPassword, 'Please confirm your password');
        hasError = true;
    }
    if (!phone) {
        showError(signupPhone, 'Phone number is required');
        hasError = true;
    }

    if (hasError) return;

    if (password !== confirmPassword) {
        showError(signupConfirmPassword, 'Passwords do not match!');
        return;
    }

    try {
        console.log('Sending signup request...');
        const response = await fetch('http://localhost:3000/api/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password, phone })
        });

        const data = await response.json();
        console.log('Signup response:', data);

        if (response.ok) {
            // Store token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            // Update UI
            loginButton.textContent = `Hello, ${data.user.name}`;
            loginModal.style.display = 'none';
            
            // Show success message
            alert('Signup successful!');
        } else {
            // Handle specific error messages
            if (data.missingFields) {
                Object.entries(data.missingFields).forEach(([field, isMissing]) => {
                    if (isMissing) {
                        const input = document.getElementById(`signup-${field}`);
                        showError(input, `${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
                    }
                });
            } else {
                alert(data.message || 'Error signing up. Please try again.');
            }
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('Error connecting to server. Please check if the server is running.');
    }
});

// Form validation functions
function showError(inputElement, message) {
    const formGroup = inputElement.closest('.form-group');
    const existingError = formGroup.querySelector('.error-message');
    
    if (!existingError) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = 'red';
        errorDiv.style.fontSize = '12px';
        errorDiv.style.marginTop = '5px';
        formGroup.appendChild(errorDiv);
    }
    
    const errorDiv = formGroup.querySelector('.error-message');
    errorDiv.textContent = message;
    inputElement.style.borderColor = 'red';
}

function clearError(inputElement) {
    const formGroup = inputElement.closest('.form-group');
    const errorDiv = formGroup.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.remove();
    }
    inputElement.style.borderColor = '';
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 8;
}

function validateName(name) {
    const re = /^[A-Za-z\s]{2,}$/;
    return re.test(name);
}

function validatePhone(phone) {
    const re = /^[\d\s-+()]{10,}$/;
    return re.test(phone);
}

// Add real-time validation
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const signupName = document.getElementById('signup-name');
const signupEmail = document.getElementById('signup-email');
const signupPassword = document.getElementById('signup-password');
const signupConfirmPassword = document.getElementById('signup-confirm-password');
const signupPhone = document.getElementById('signup-phone');

// Login form validation
loginEmail.addEventListener('blur', () => {
    if (!loginEmail.value) {
        showError(loginEmail, 'Email is required');
    } else if (!validateEmail(loginEmail.value)) {
        showError(loginEmail, 'Please enter a valid email address');
    } else {
        clearError(loginEmail);
    }
});

loginPassword.addEventListener('blur', () => {
    if (!loginPassword.value) {
        showError(loginPassword, 'Password is required');
    } else if (!validatePassword(loginPassword.value)) {
        showError(loginPassword, 'Password must be at least 8 characters long');
    }
    else {
        clearError(loginPassword);
    }
});

// Signup form validation
signupName.addEventListener('blur', () => {
    if (!signupName.value) {
        showError(signupName, 'Name is required');
    } else if (!validateName(signupName.value)) {
        showError(signupName, 'Name must contain only letters and spaces, and be at least 2 characters long');
    } else {
        clearError(signupName);
    }
});

signupEmail.addEventListener('blur', () => {
    if (!signupEmail.value) {
        showError(signupEmail, 'Email is required');
    } else if (!validateEmail(signupEmail.value)) {
        showError(signupEmail, 'Please enter a valid email address');
    } else {
        clearError(signupEmail);
    }
});

signupPassword.addEventListener('blur', () => {
    if (!signupPassword.value) {
        showError(signupPassword, 'Password is required');
    } else if (!validatePassword(signupPassword.value)) {
        showError(signupPassword, 'Password must be at least 8 characters long');
    } else {
        clearError(signupPassword);
    }
});

signupConfirmPassword.addEventListener('blur', () => {
    if (!signupConfirmPassword.value) {
        showError(signupConfirmPassword, 'Please confirm your password');
    } else if (signupConfirmPassword.value !== signupPassword.value) {
        showError(signupConfirmPassword, 'Passwords do not match');
    } else {
        clearError(signupConfirmPassword);
    }
});

signupPhone.addEventListener('blur', () => {
    if (!signupPhone.value) {
        showError(signupPhone, 'Phone number is required');
    } else if (!validatePhone(signupPhone.value)) {
        showError(signupPhone, 'Please enter a valid phone number');
    } else {
        clearError(signupPhone);
    }
});

// Testimonials Slider
    new Swiper('.slider-wrapper', {
        loop: true,
        grabCursor: true,
        spaceBetween: 25,
      
        // If we need pagination
        pagination: {
          el: '.swiper-pagination',
          clickable: true,
          dynamicBullets:true,
        },
      
        // Navigation arrows
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        },

        // responsive breakpoints
        breakpoints: {
          0: {
            slidesPerView: 1
          },
          768:{
            slidesPerView: 2
          },
          1024:{
            slidesPerView: 3
        },
    },
});

// Menu Categories
const categoryButtons = document.querySelectorAll('.category-btn');
const menuItems = document.querySelectorAll('.menu-item');
const allMenu = document.getElementById('all-menu');
const categoryMenus = document.querySelectorAll('.category-menu');
const viewItemsButtons = document.querySelectorAll('.view-items-btn');
const backToMenuButtons = document.querySelectorAll('.back-to-menu');

// Filter menu items by category
categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        
        // Add active class to clicked button
        button.classList.add('active');
        
        const category = button.getAttribute('data-category');
        
        if (category === 'all') {
            // Show all menu items
            menuItems.forEach(item => {
                item.style.display = 'flex';
            });
        } else {
            // Show only items from selected category
            menuItems.forEach(item => {
                if (item.getAttribute('data-category') === category) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        }
        
        // Hide all category menus
        categoryMenus.forEach(menu => {
            menu.style.display = 'none';
        });
        
        // Show the main menu
        allMenu.style.display = 'flex';
    });
});

// View category items
viewItemsButtons.forEach(button => {
    button.addEventListener('click', () => {
        const category = button.getAttribute('data-category');
        const categoryMenu = document.getElementById(`${category}-menu`);
        
        // Hide main menu
        allMenu.style.display = 'none';
        
        // Show selected category menu
        categoryMenu.style.display = 'block';
    });
});

// Back to main menu
backToMenuButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Hide all category menus
        categoryMenus.forEach(menu => {
            menu.style.display = 'none';
        });
        
        // Show main menu
        allMenu.style.display = 'flex';
    });
});

// Review Form Stars
const stars = document.querySelectorAll('.stars i');
let rating = 0;

stars.forEach(star => {
    star.addEventListener('mouseover', function() {
        const value = this.getAttribute('data-rating');
        highlightStars(value);
    });
    
    star.addEventListener('mouseout', function() {
        highlightStars(rating);
    });
    
    star.addEventListener('click', function() {
        rating = this.getAttribute('data-rating');
        highlightStars(rating);
    });
});

function highlightStars(value) {
    stars.forEach(star => {
        const starValue = star.getAttribute('data-rating');
        if (starValue <= value) {
            star.classList.remove('far');
            star.classList.add('fas');
        } else {
            star.classList.remove('fas');
            star.classList.add('far');
        }
    });
}

// Review Form Submission
const reviewForm = document.getElementById('review-form');
if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = e.target.querySelector('input').value;
        const review = e.target.querySelector('textarea').value;
        
        if (rating === 0) {
            alert('Please select a rating');
            return;
        }
        
        // Here you would typically send this data to a server
        console.log('Review submitted:', { name, review, rating });
        
        // Reset form
        e.target.reset();
        rating = 0;
        highlightStars(0);
        
        alert('Thank you for your review!');
    });
}

// Shopping Cart
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartButton = document.querySelector('.close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalAmount = document.getElementById('cart-total-amount');
const checkoutButton = document.querySelector('.checkout-btn');

let cart = [];

// Add to cart
addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
        const item = button.closest('.category-item');
        const itemName = item.querySelector('h4').textContent;
        const itemPrice = item.querySelector('.price').textContent;
        const itemImage = item.querySelector('.item-image').src;
        
        // Check if item already in cart
        const existingItem = cart.find(cartItem => cartItem.name === itemName);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: itemName,
                price: itemPrice,
                image: itemImage,
                quantity: 1
            });
        }
        
        updateCart();
        openCart();
    });
});

// Open cart
function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
}

// Close cart
closeCartButton.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

cartOverlay.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

// Update cart
function updateCart() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty</p>';
        cartTotalAmount.textContent = '₹0';
        return;
    }
    
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = parseInt(item.price.replace('₹', '')) * item.quantity;
        total += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.classList.add('cart-item');
        cartItemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">${item.price}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-index="${index}">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn increase" data-index="${index}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-index="${index}">&times;</button>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    cartTotalAmount.textContent = `₹${total}`;
    
    // Add event listeners to quantity buttons
    document.querySelectorAll('.decrease').forEach(button => {
        button.addEventListener('click', () => {
            const index = button.getAttribute('data-index');
            if (cart[index].quantity > 1) {
                cart[index].quantity--;
            } else {
                cart.splice(index, 1);
            }
            updateCart();
        });
    });
    
    document.querySelectorAll('.increase').forEach(button => {
        button.addEventListener('click', () => {
            const index = button.getAttribute('data-index');
            cart[index].quantity++;
            updateCart();
        });
    });
    
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', () => {
            const index = button.getAttribute('data-index');
            cart.splice(index, 1);
            updateCart();
        });
    });
}

// Checkout
checkoutButton.addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    
    alert('Thank you for your order!');
    cart = [];
    updateCart();
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80, // Adjust for header height
                behavior: 'smooth'
            });
        }
    });
});

// Initialize the page with all menu items visible
window.addEventListener('DOMContentLoaded', () => {
    // Set "All" category as active by default
    document.querySelector('[data-category="all"]').classList.add('active');
    
    // Show main menu
    allMenu.style.display = 'flex';
    
    // Hide category menus
    categoryMenus.forEach(menu => {
        menu.style.display = 'none';
    });
});