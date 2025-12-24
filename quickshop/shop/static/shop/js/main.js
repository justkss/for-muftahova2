document.addEventListener('DOMContentLoaded', function() {
    // Добавление в корзину
    const addToCartButtons = document.querySelectorAll('.add-to-cart');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.dataset.productId;
            const quantityInput = document.getElementById('quantity');
            const quantity = quantityInput ? quantityInput.value : 1;

            addToCart(productId, quantity);
        });
    });

    // Управление количеством товаров
    const quantityButtons = document.querySelectorAll('.quantity-btn');

    quantityButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input[type="number"]');
            let currentValue = parseInt(input.value);

            if (this.classList.contains('minus')) {
                if (currentValue > 1) {
                    input.value = currentValue - 1;
                }
            } else if (this.classList.contains('plus')) {
                const max = parseInt(input.max) || 99;
                if (currentValue < max) {
                    input.value = currentValue + 1;
                }
            }

            // Обновить состояние кнопок
            updateQuantityButtons(input);
        });
    });

    // Обновление состояния кнопок +/-
    function updateQuantityButtons(input) {
        const value = parseInt(input.value);
        const max = parseInt(input.max) || 99;
        const parent = input.parentElement;

        const minusBtn = parent.querySelector('.minus');
        const plusBtn = parent.querySelector('.plus');

        minusBtn.disabled = value <= 1;
        plusBtn.disabled = value >= max;
    }

    // Инициализация состояния кнопок количества
    document.querySelectorAll('input[type="number"]').forEach(input => {
        updateQuantityButtons(input);
    });

    // Функция добавления в корзину
    function addToCart(productId, quantity = 1) {
        const csrfToken = getCookie('csrftoken');

        fetch(`/cart/add/${productId}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrfToken,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `quantity=${quantity}`
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Network response was not ok.');
        })
        .then(data => {
            if (data && data.success) {
                showNotification('Товар добавлен в корзину!', 'success');
                updateCartCount(data.cart_count);
            } else {
                showNotification('Ошибка при добавлении товара', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Произошла ошибка. Пожалуйста, попробуйте еще раз.', 'error');
        });
    }

    // Функция обновления счетчика корзины
    function updateCartCount(count) {
        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = count;
        }

        // Анимация обновления
        if (cartCountElement) {
            cartCountElement.classList.add('updated');
            setTimeout(() => {
                cartCountElement.classList.remove('updated');
            }, 300);
        }
    }

    // Показать уведомление
    function showNotification(message, type = 'success') {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // Стили для уведомления
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
            color: white;
            border-radius: 4px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;

        // Добавляем в документ
        document.body.appendChild(notification);

        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Добавляем стили для анимаций
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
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
                transform: translateX(100%);
                opacity: 0;
            }
        }

        #cart-count.updated {
            animation: bounce 0.3s;
        }

        @keyframes bounce {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
        }
    `;
    document.head.appendChild(style);

    // Валидация форм
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredInputs = this.querySelectorAll('input[required], select[required], textarea[required]');
            let isValid = true;

            requiredInputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#e74c3c';

                    // Показываем сообщение об ошибке
                    let errorMessage = input.nextElementSibling;
                    if (!errorMessage || !errorMessage.classList.contains('error-message')) {
                        errorMessage = document.createElement('div');
                        errorMessage.className = 'error-message';
                        errorMessage.style.cssText = 'color: #e74c3c; font-size: 0.8rem; margin-top: 0.3rem;';
                        errorMessage.textContent = 'Это поле обязательно для заполнения';
                        input.parentNode.appendChild(errorMessage);
                    }
                } else {
                    input.style.borderColor = '#ddd';

                    // Убираем сообщение об ошибке
                    const errorMessage = input.nextElementSibling;
                    if (errorMessage && errorMessage.classList.contains('error-message')) {
                        errorMessage.remove();
                    }
                }
            });

            if (!isValid) {
                e.preventDefault();
                showNotification('Пожалуйста, заполните все обязательные поля', 'error');
            }
        });
    });

    // Автоматическое обновление корзины при изменении количества
    const quantityForms = document.querySelectorAll('.quantity-form');

    quantityForms.forEach(form => {
        const input = form.querySelector('input[type="number"]');
        if (input) {
            input.addEventListener('change', function() {
                form.submit();
            });
        }
    });

    // Подтверждение удаления из корзины
    const deleteButtons = document.querySelectorAll('.btn-danger');

    deleteButtons.forEach(button => {
        if (button.textContent.includes('Удалить')) {
            button.addEventListener('click', function(e) {
                if (!confirm('Вы уверены, что хотите удалить этот товар из корзины?')) {
                    e.preventDefault();
                }
            });
        }
    });

    // Фильтрация товаров с дебаунсом
    let searchTimeout;
    const searchInput = document.querySelector('input[name="search"]');

    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (this.value.trim().length >= 2 || this.value.trim().length === 0) {
                    this.form.submit();
                }
            }, 500);
        });
    }

    // Плавная прокрутка
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // Функция для получения CSRF токена
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    // Инициализация карусели товаров (если нужно)
    initProductCarousel();

    function initProductCarousel() {
        const featuredProducts = document.querySelector('.featured-products .products-grid');
        if (featuredProducts && featuredProducts.children.length > 4) {
            // Можно добавить логику для карусели
            console.log('Carousel can be implemented here');
        }
    }

    // Обработка быстрой покупки
    const buyNowButtons = document.querySelectorAll('.buy-now');

    buyNowButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.dataset.productId;
            const quantityInput = document.getElementById('quantity');
            const quantity = quantityInput ? quantityInput.value : 1;

            // Добавляем в корзину и сразу переходим к оформлению
            addToCart(productId, quantity).then(() => {
                window.location.href = '/checkout/';
            });
        });
    });
});