// Dados de exemplo (em um sistema real, viriam de um backend)
        const products = [
            {
                id: 1,
                name: "Smartphone XYZ",
                price: 999.99,
                image: "https://via.placeholder.com/300",
                description: "Um smartphone incrível com ótimas funcionalidades."
            },
            {
                id: 2,
                name: "Notebook ABC",
                price: 1999.99,
                image: "https://via.placeholder.com/300",
                description: "Notebook potente para trabalho e entretenimento."
            },
            {
                id: 3,
                name: "Fone de Ouvido Bluetooth",
                price: 199.99,
                image: "https://via.placeholder.com/300",
                description: "Som de alta qualidade com cancelamento de ruído."
            }
        ];
        
        // Carrinho de compras
        let cart = [];
        
        // Função para renderizar produtos
        function renderProducts() {
            const productsContainer = document.querySelector('.products');
            productsContainer.innerHTML = '';
            
            products.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                productCard.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p class="price">R$ ${product.price.toFixed(2)}</p>
                    <p>${product.description}</p>
                    <button onclick="addToCart(${product.id})">Adicionar ao Carrinho</button>
                `;
                productsContainer.appendChild(productCard);
            });
        }
        
        // Função para adicionar produto ao carrinho
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartCount();
    alert(`${product.name} adicionado ao carrinho!`);
}

// Função para mostrar seções
function showSection(sectionId) {
    // Esconder todas as seções
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar a seção selecionada
    document.getElementById(sectionId).classList.add('active');
    
    // Se for a seção de produtos, carregar os produtos
    if (sectionId === 'products') {
        carregarTodosProdutos();
    }
}

// Função para abrir modais
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    document.getElementById('overlay').style.display = 'block';
}

// Função para fechar modais
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
}

// Fechar modais quando clicar no overlay
document.addEventListener('DOMContentLoaded', function() {
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.addEventListener('click', function() {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
            overlay.style.display = 'none';
        });
    }
});
        
        // Função para atualizar contador do carrinho
        function updateCartCount() {
            const cartCount = document.querySelector('.cart-count');
            const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = totalItems;
        }
        
        // Funções principais do site
document.addEventListener('DOMContentLoaded', function() {
    // Inicialização do site
    console.log('Site carregado com sucesso!');
    
    // Verificar se as funções existem antes de chamá-las
    if (typeof initAuth === 'function') {
        initAuth();
    }
    
    if (typeof initCart === 'function') {
        initCart();
    }
    
    if (typeof loadProducts === 'function') {
        loadProducts();
    }
    
    if (typeof isUserAdmin === 'function' && typeof initAdminArea === 'function') {
        if (isUserAdmin()) {
            initAdminArea();
        }
    }
    
    // Configurar navegação
    setupNavigation();
    
    // Configurar modais
    setupModals();
    
    // Configurar filtros
    setupFilters();
});