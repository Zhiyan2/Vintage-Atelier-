let cart = [];

window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelector('.preloader').classList.add('hidden');
    }, 1500);
});

window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    document.querySelector('.scroll-progress').style.width = scrolled + '%';
});

window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

const burger = document.querySelector('.burger');
const navLinks = document.querySelector('.nav-links');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navLinks.classList.toggle('active');
});

const typewriterText = "Эксклюзивная винтажная мода";
const typewriterElement = document.querySelector('.typewriter');
let i = 0;

function typeWriter() {
    if (i < typewriterText.length) {
        typewriterElement.textContent += typewriterText.charAt(i);
        i++;
        setTimeout(typeWriter, 100);
    }
}

setTimeout(typeWriter, 2000);

const accordionHeaders = document.querySelectorAll('.accordion-header');

accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
        const item = header.parentElement;
        const isActive = item.classList.contains('active');
        
        document.querySelectorAll('.accordion-item').forEach(accItem => {
            accItem.classList.remove('active');
        });
        
        if (!isActive) {
            item.classList.add('active');
        }
    });
});

const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 150);
        }
    });
}, observerOptions);

document.querySelectorAll('.product-card').forEach(card => {
    observer.observe(card);
});

const statNumbers = document.querySelectorAll('.stat-number');
let countStarted = false;

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !countStarted) {
            countStarted = true;
            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        stat.textContent = Math.floor(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        stat.textContent = target;
                    }
                };

                updateCounter();
            });
        }
    });
}, { threshold: 0.5 });

statsObserver.observe(document.querySelector('.stats'));

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

const cartModal = document.getElementById('cartModal');
const orderModal = document.getElementById('orderModal');
const cartLink = document.querySelector('.cart-link');
const closeButtons = document.querySelectorAll('.modal-close');

cartLink.addEventListener('click', (e) => {
    e.preventDefault();
    renderCart();
    cartModal.classList.add('show');
});

closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        cartModal.classList.remove('show');
        orderModal.classList.remove('show');
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});

function addToCart(productCard) {
    const product = {
        id: productCard.dataset.id,
        name: productCard.dataset.name,
        brand: productCard.dataset.brand,
        price: parseInt(productCard.dataset.price),
        image: productCard.querySelector('.product-image img').src
    };

    const existingProduct = cart.find(item => item.id === product.id);
    
    if (!existingProduct) {
        cart.push(product);
        updateCartCount();
        showNotification('Товар добавлен в корзину!');
    } else {
        showNotification('Этот товар уже в корзине!');
    }
}

function updateCartCount() {
    document.getElementById('cart-count').textContent = cart.length;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #000;
        color: white;
        padding: 20px 30px;
        border-radius: 0;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const totalPriceElement = document.getElementById('total-price');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="cart-empty">Ваша корзина пуста</div>';
        totalPriceElement.textContent = '0';
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        total += item.price;
        html += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <div class="cart-item-brand">${item.brand}</div>
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price.toLocaleString()} ₽</div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">×</button>
            </div>
        `;
    });
    
    cartItemsContainer.innerHTML = html;
    totalPriceElement.textContent = total.toLocaleString();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    renderCart();
    showNotification('Товар удален из корзины');
}

document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', (e) => {
        const productCard = button.closest('.product-card');
        addToCart(productCard);
    });
});

document.querySelectorAll('.order-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        orderModal.classList.add('show');
    });
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        showNotification('Добавьте товары в корзину!');
        return;
    }
    cartModal.classList.remove('show');
    orderModal.classList.add('show');
});

const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const inputs = contactForm.querySelectorAll('input, textarea');
    let hasError = false;
    
    inputs.forEach(input => {
        const formGroup = input.parentElement;
        
        if (!input.value.trim()) {
            hasError = true;
            formGroup.classList.add('error', 'shake');
            
            setTimeout(() => {
                formGroup.classList.remove('shake');
            }, 500);
        } else {
            formGroup.classList.remove('error');
        }
    });
    
    if (!hasError) {
        alert('Сообщение отправлено!');
        contactForm.reset();
    }
});

document.querySelector('#orderModal form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const inputs = e.target.querySelectorAll('input');
    let hasError = false;
    
    inputs.forEach(input => {
        const formGroup = input.parentElement;
        
        if (!input.value.trim()) {
            hasError = true;
            formGroup.classList.add('error', 'shake');
            
            setTimeout(() => {
                formGroup.classList.remove('shake');
            }, 500);
        } else {
            formGroup.classList.remove('error');
        }
    });
    
    if (!hasError) {
        alert('Заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.');
        orderModal.classList.remove('show');
        cart = [];
        updateCartCount();
        e.target.reset();
    }
});

document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href !== '') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Закрыть мобильное меню если открыто
                if (navLinks.classList.contains('active')) {
                    burger.classList.remove('active');
                    navLinks.classList.remove('active');
                }
            }
        }
    });
});