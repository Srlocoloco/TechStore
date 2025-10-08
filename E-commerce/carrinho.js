// Carrinho de Compras
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Inicializar o carrinho
function initCart() {
    // Carregar carrinho do localStorage
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Atualizar exibição do carrinho
    updateCart();
    
    // Configurar eventos do carrinho
    setupCartEvents();
    
    console.log('Carrinho inicializado com', cart.length, 'itens');
}

// Adicionar produto ao carrinho
function addToCart(product, quantity = 1, showNotification = true) {
    if (!product) return;
    
    // Verificar se o produto já está no carrinho
    const index = cart.findIndex(item => item.id === product.id);
    
    if (index !== -1) {
        // Produto já existe, aumentar quantidade
        cart[index].quantity += quantity;
    } else {
        // Adicionar novo produto
        cart.push({
            id: product.id,
            name: product.name || 'Produto',
            price: product.price || 0,
            image: product.image || 'images/product-placeholder.jpg',
            quantity: quantity
        });
    }
    
    // Salvar no localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Atualizar exibição do carrinho
    updateCart();
    
    // Mostrar notificação
    if (showNotification) {
        showCartNotification(product.name, quantity);
    }
}

// Mostrar notificação de produto adicionado
function showCartNotification(productName, quantity) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <p>${quantity}x ${productName} adicionado ao carrinho</p>
    `;
    
    document.body.appendChild(notification);
    
    // Remover notificação após 3 segundos
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

// Atualizar exibição do carrinho
function updateCart() {
    // Atualizar contador de itens
    updateCartCounter();
    
    // Atualizar lista de itens no carrinho
    renderCartItems();
    
    // Atualizar total
    updateCartTotal();
}

// Atualizar contador de itens no carrinho
function updateCartCounter() {
    const cartCounter = document.querySelector('.cart-count');
    if (!cartCounter) return;
    
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    cartCounter.textContent = totalItems;
    
    // Mostrar ou esconder contador
    if (totalItems > 0) {
        cartCounter.classList.add('active');
    } else {
        cartCounter.classList.remove('active');
    }
}

// Renderizar itens no carrinho
function renderCartItems() {
    const cartItemsList = document.querySelector('.cart-items');
    if (!cartItemsList) return;
    
    // Limpar lista
    cartItemsList.innerHTML = '';
    
    // Verificar se o carrinho está vazio
    if (cart.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
                <button class="btn btn-primary continue-shopping">Continuar Comprando</button>
            </div>
        `;
        
        // Adicionar evento para continuar comprando
        const continueBtn = cartItemsList.querySelector('.continue-shopping');
        if (continueBtn) {
            continueBtn.addEventListener('click', function() {
                // Fechar modal do carrinho
                const cartModal = document.getElementById('cart-modal');
                if (cartModal) {
                    if (typeof closeModal === 'function') {
                        closeModal(cartModal);
                    } else {
                        cartModal.classList.remove('active');
                        document.querySelector('.overlay').classList.remove('active');
                    }
                }
            });
        }
        
        return;
    }
    
    // Adicionar itens
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.setAttribute('data-id', item.id);
        
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">R$ ${item.price.toFixed(2)}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn minus" data-id="${item.id}">-</button>
                    <input type="number" min="1" value="${item.quantity}" class="quantity-input" data-id="${item.id}">
                    <button class="quantity-btn plus" data-id="${item.id}">+</button>
                </div>
            </div>
            <div class="cart-item-total">
                <p>R$ ${(item.price * item.quantity).toFixed(2)}</p>
                <button class="remove-item" data-id="${item.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        cartItemsList.appendChild(cartItem);
    });
    
    // Configurar eventos dos itens
    setupCartItemEvents();
}

// Configurar eventos dos itens do carrinho
function setupCartItemEvents() {
    // Botões de quantidade
    const minusBtns = document.querySelectorAll('.cart-item .quantity-btn.minus');
    const plusBtns = document.querySelectorAll('.cart-item .quantity-btn.plus');
    const quantityInputs = document.querySelectorAll('.cart-item .quantity-input');
    const removeButtons = document.querySelectorAll('.cart-item .remove-item');
    
    // Botão de diminuir quantidade
    minusBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            updateItemQuantity(id, -1);
        });
    });
    
    // Botão de aumentar quantidade
    plusBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            updateItemQuantity(id, 1);
        });
    });
    
    // Input de quantidade
    quantityInputs.forEach(input => {
        input.addEventListener('change', function() {
            const id = parseInt(this.getAttribute('data-id'));
            const quantity = parseInt(this.value);
            
            if (isNaN(quantity) || quantity < 1) {
                this.value = 1;
                setItemQuantity(id, 1);
            } else {
                setItemQuantity(id, quantity);
            }
        });
    });
    
    // Botão de remover item
    removeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            removeFromCart(id);
        });
    });
}

// Atualizar quantidade de um item
function updateItemQuantity(id, change) {
    const index = cart.findIndex(item => item.id === id);
    
    if (index !== -1) {
        // Atualizar quantidade
        cart[index].quantity += change;
        
        // Verificar se a quantidade é menor que 1
        if (cart[index].quantity < 1) {
            // Remover item
            removeFromCart(id);
        } else {
            // Salvar no localStorage
            localStorage.setItem('cart', JSON.stringify(cart));
            
            // Atualizar exibição do carrinho
            updateCart();
        }
    }
}

// Definir quantidade de um item
function setItemQuantity(id, quantity) {
    const index = cart.findIndex(item => item.id === id);
    
    if (index !== -1) {
        // Atualizar quantidade
        cart[index].quantity = quantity;
        
        // Salvar no localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Atualizar exibição do carrinho
        updateCart();
    }
}

// Remover item do carrinho
function removeFromCart(id) {
    // Filtrar item
    cart = cart.filter(item => item.id !== id);
    
    // Salvar no localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Atualizar exibição do carrinho
    updateCart();
}

// Atualizar total do carrinho
function updateCartTotal() {
    const cartTotal = document.querySelector('.cart-total-value');
    if (!cartTotal) return;
    
    // Calcular total
    const total = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    // Atualizar total
    cartTotal.textContent = `R$ ${total.toFixed(2)}`;
    
    // Atualizar botão de finalizar compra
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        if (cart.length === 0) {
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.disabled = false;
        }
    }
}

// Limpar carrinho
function clearCart() {
    // Limpar array
    cart = [];
    
    // Salvar no localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Atualizar exibição do carrinho
    updateCart();
}

// Configurar eventos do carrinho
function setupCartEvents() {
    // Botão de abrir carrinho
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', function() {
            // Abrir modal do carrinho
            const cartModal = document.getElementById('cart-modal');
            if (cartModal) {
                if (typeof openModal === 'function') {
                    openModal(cartModal);
                } else {
                    cartModal.classList.add('active');
                    document.querySelector('.overlay').classList.add('active');
                }
            }
        });
    }
    
    // Botão de limpar carrinho
    const clearCartBtn = document.querySelector('.clear-cart-btn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja limpar o carrinho?')) {
                clearCart();
            }
        });
    }
    
    // Botão de finalizar compra
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            // Verificar se o usuário está logado
            const isLoggedIn = localStorage.getItem('currentUser') !== null;
            
            if (!isLoggedIn) {
                // Abrir modal de login
                const loginModal = document.getElementById('login-modal');
                if (loginModal) {
                    if (typeof openModal === 'function') {
                        openModal(loginModal);
                    } else {
                        loginModal.classList.add('active');
                        document.querySelector('.overlay').classList.add('active');
                    }
                }
                
                // Fechar modal do carrinho
                const cartModal = document.getElementById('cart-modal');
                if (cartModal) {
                    if (typeof closeModal === 'function') {
                        closeModal(cartModal);
                    } else {
                        cartModal.classList.remove('active');
                    }
                }
                
                // Mostrar mensagem
                alert('Por favor, faça login para finalizar a compra.');
                return;
            }
            
            // Abrir modal de checkout
            const checkoutModal = document.getElementById('checkout-modal');
            if (checkoutModal) {
                if (typeof openModal === 'function') {
                    openModal(checkoutModal);
                } else {
                    checkoutModal.classList.add('active');
                    document.querySelector('.overlay').classList.add('active');
                }
                
                // Fechar modal do carrinho
                const cartModal = document.getElementById('cart-modal');
                if (cartModal) {
                    if (typeof closeModal === 'function') {
                        closeModal(cartModal);
                    } else {
                        cartModal.classList.remove('active');
                    }
                }
                
                // Preencher resumo do pedido
                fillOrderSummary();
            }
        });
    }
}

// Preencher resumo do pedido
function fillOrderSummary() {
    const orderItems = document.querySelector('.order-items');
    if (!orderItems) return;
    
    // Limpar lista
    orderItems.innerHTML = '';
    
    // Adicionar itens
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        
        orderItem.innerHTML = `
            <div class="order-item-info">
                <span>${item.quantity}x</span>
                <span>${item.name}</span>
            </div>
            <div class="order-item-price">
                R$ ${(item.price * item.quantity).toFixed(2)}
            </div>
        `;
        
        orderItems.appendChild(orderItem);
    });
    
    // Atualizar total
    const orderTotal = document.querySelector('.order-total-value');
    if (orderTotal) {
        const total = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        orderTotal.textContent = `R$ ${total.toFixed(2)}`;
    }
    
    // Configurar formulário de checkout
    setupCheckoutForm();
}

// Configurar formulário de checkout
function setupCheckoutForm() {
    const checkoutForm = document.getElementById('checkout-form');
    if (!checkoutForm) return;
    
    checkoutForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Simular processamento de pagamento
        const paymentModal = document.getElementById('payment-modal');
        if (paymentModal) {
            if (typeof openModal === 'function') {
                openModal(paymentModal);
            } else {
                paymentModal.classList.add('active');
                document.querySelector('.overlay').classList.add('active');
            }
            
            // Fechar modal de checkout
            const checkoutModal = document.getElementById('checkout-modal');
            if (checkoutModal) {
                if (typeof closeModal === 'function') {
                    closeModal(checkoutModal);
                } else {
                    checkoutModal.classList.remove('active');
                }
            }
            
            // Simular processamento
            const paymentProgress = document.querySelector('.payment-progress');
            if (paymentProgress) {
                let progress = 0;
                const interval = setInterval(() => {
                    progress += 10;
                    paymentProgress.style.width = `${progress}%`;
                    
                    if (progress >= 100) {
                        clearInterval(interval);
                        
                        // Mostrar mensagem de sucesso
                        const paymentStatus = document.querySelector('.payment-status');
                        if (paymentStatus) {
                            paymentStatus.innerHTML = `
                                <i class="fas fa-check-circle"></i>
                                <h3>Pagamento Aprovado</h3>
                                <p>Seu pedido foi processado com sucesso!</p>
                            `;
                        }
                        
                        // Adicionar botão de continuar
                        const paymentActions = document.querySelector('.payment-actions');
                        if (paymentActions) {
                            paymentActions.innerHTML = `
                                <button class="btn btn-primary continue-shopping">Continuar Comprando</button>
                            `;
                            
                            // Adicionar evento para continuar comprando
                            const continueBtn = paymentActions.querySelector('.continue-shopping');
                            if (continueBtn) {
                                continueBtn.addEventListener('click', function() {
                                    // Fechar modal de pagamento
                                    if (typeof closeModal === 'function') {
                                        closeModal(paymentModal);
                                    } else {
                                        paymentModal.classList.remove('active');
                                        document.querySelector('.overlay').classList.remove('active');
                                    }
                                    
                                    // Limpar carrinho
                                    clearCart();
                                });
                            }
                        }
                        
                        // Salvar pedido no histórico
                        saveOrder();
                    }
                }, 200);
            }
        }
    });
}

// Salvar pedido no histórico
function saveOrder() {
    // Obter usuário atual
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    // Obter todos os usuários
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Encontrar usuário
    const userIndex = users.findIndex(user => user.email === currentUser.email);
    if (userIndex === -1) return;
    
    // Criar pedido
    const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
        status: 'Processando'
    };
    
    // Adicionar pedido ao histórico do usuário
    if (!users[userIndex].orders) {
        users[userIndex].orders = [];
    }
    
    users[userIndex].orders.push(order);
    
    // Salvar no localStorage
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(users[userIndex]));
}