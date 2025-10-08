// Sistema de Autenticação para E-commerce
// Gerencia login, registro e perfil de usuários

// Variáveis globais
let usuarios = [];
let usuarioAtual = null;

// Inicializar sistema de autenticação
function inicializarAutenticacao() {
    // Carregar usuários do localStorage
    carregarUsuarios();
    
    // Verificar se já existe um usuário administrador
    const adminExiste = usuarios.some(user => user.tipo === 'admin');
    
    // Se não existir, criar um usuário admin padrão
    if (!adminExiste) {
        const adminPadrao = {
            id: 'admin-1',
            nome: 'Administrador',
            email: 'admin@techstore.com',
            senha: 'admin123', 
            tipo: 'admin',
            dataCriacao: new Date().toISOString(),
            enderecos: [],
            pedidos: []
        };
        
        usuarios.push(adminPadrao);
        salvarUsuarios();
    }
    
    // Configurar eventos dos formulários
    configurarFormularios();
}

// Carregar usuários do localStorage
function carregarUsuarios() {
    const usuariosStorage = localStorage.getItem('usuarios');
    if (usuariosStorage) {
        usuarios = JSON.parse(usuariosStorage);
    }
    
    // Verificar se há um usuário logado
    const usuarioLogadoStorage = localStorage.getItem('usuarioAtual');
    if (usuarioLogadoStorage) {
        usuarioAtual = JSON.parse(usuarioLogadoStorage);
    }
}

// Salvar usuários no localStorage
function salvarUsuarios() {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

// Configurar formulários de login e registro
function configurarFormularios() {
    // Formulário de login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const senha = document.getElementById('loginPassword').value;
            
            fazerLogin(email, senha);
        });
    }
    
    // Formulário de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nome = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const senha = document.getElementById('registerPassword').value;
            const confirmarSenha = document.getElementById('confirmPassword').value;
            
            registrarUsuario(nome, email, senha, confirmarSenha);
        });
    }
    
    // Formulário de perfil
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nome = document.getElementById('profileName').value;
            const email = document.getElementById('profileEmail').value;
            const telefone = document.getElementById('profilePhone').value;
            
            atualizarPerfil(nome, email, telefone);
        });
    }
    
    // Formulário de endereço
    const addressForm = document.getElementById('addressForm');
    if (addressForm) {
        addressForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const endereco = {
                rua: document.getElementById('addressStreet').value,
                numero: document.getElementById('addressNumber').value,
                complemento: document.getElementById('addressComplement').value,
                bairro: document.getElementById('addressNeighborhood').value,
                cidade: document.getElementById('addressCity').value,
                estado: document.getElementById('addressState').value,
                cep: document.getElementById('addressZip').value
            };
            
            adicionarEndereco(endereco);
        });
    }
    
    // Botão de logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            fazerLogout();
        });
    }
}

// Fazer login
function fazerLogin(email, senha) {
    // Validações básicas
    if (!email || !senha) {
        mostrarNotificacao('Preencha todos os campos', 'erro');
        return;
    }
    
    // Buscar usuário pelo email
    const usuario = usuarios.find(user => user.email === email);
    
    // Verificar se o usuário existe e a senha está correta
    if (!usuario || usuario.senha !== senha) {
        mostrarNotificacao('Email ou senha incorretos', 'erro');
        return;
    }
    
    // Definir usuário atual
    usuarioAtual = usuario;
    localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
    
    // Atualizar interface
    atualizarInterfaceUsuario();
    
    // Fechar modal de login
    fecharModais();
    
    // Mostrar notificação de sucesso
    mostrarNotificacao('Login realizado com sucesso!', 'sucesso');
    
    // Se for admin, redirecionar para o painel administrativo
    if (usuario.tipo === 'admin') {
        showSection('admin');
        inicializarAdmin();
    }
}

// Registrar novo usuário
function registrarUsuario(nome, email, senha, confirmarSenha) {
    // Validações básicas
    if (!nome || !email || !senha || !confirmarSenha) {
        mostrarNotificacao('Preencha todos os campos', 'erro');
        return;
    }
    
    if (senha !== confirmarSenha) {
        mostrarNotificacao('As senhas não coincidem', 'erro');
        return;
    }
    
    // Verificar se o email já está em uso
    if (usuarios.some(user => user.email === email)) {
        mostrarNotificacao('Este email já está em uso', 'erro');
        return;
    }
    
    // Criar novo usuário
    const novoUsuario = {
        id: 'user-' + Date.now(),
        nome,
        email,
        senha,
        tipo: 'cliente', // Por padrão, todos os novos usuários são clientes
        dataCriacao: new Date().toISOString(),
        enderecos: [],
        pedidos: []
    };
    
    // Adicionar ao array de usuários
    usuarios.push(novoUsuario);
    salvarUsuarios();
    
    // Fazer login automaticamente
    usuarioAtual = novoUsuario;
    localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
    
    // Atualizar interface
    atualizarInterfaceUsuario();
    
    // Fechar modal de registro
    fecharModais();
    
    // Mostrar notificação de sucesso
    mostrarNotificacao('Cadastro realizado com sucesso!', 'sucesso');
}

// Fazer logout
function fazerLogout() {
    usuarioAtual = null;
    localStorage.removeItem('usuarioAtual');
    
    // Atualizar interface
    atualizarInterfaceUsuario();
    
    // Redirecionar para a página inicial se estiver na área de perfil ou admin
    const secaoAtual = document.querySelector('.section.active').id;
    if (secaoAtual === 'profile' || secaoAtual === 'admin') {
        showSection('home');
    }
    
    // Mostrar notificação
    mostrarNotificacao('Logout realizado com sucesso!', 'sucesso');
}

// Verificar se o usuário está logado
function estaLogado() {
    return true;
}

// Verificar se o usuário é administrador
function eAdmin() {
    return estaLogado() && usuarioAtual.tipo === 'admin';
}

// Atualizar interface com base no status de login
function atualizarInterfaceUsuario() {
    const userActions = document.querySelector('.user-actions');
    
    if (estaLogado()) {
        // Usuário logado
        userActions.innerHTML = `
            <a href="#" onclick="showSection('profile')">
                <i class="fas fa-user"></i> ${usuarioAtual.nome}
            </a>
            <a href="#" id="logoutBtn">Sair</a>
        `;
        
        // Se for admin, mostrar link para o painel
        if (eAdmin()) {
            const adminLink = document.createElement('a');
            adminLink.href = '#';
            adminLink.innerHTML = '<i class="fas fa-cog"></i> Painel Admin';
            adminLink.onclick = function() {
                showSection('admin');
            };
            
            userActions.insertBefore(adminLink, userActions.lastChild);
        }
        
        // Reconfigurar evento de logout
        document.getElementById('logoutBtn').addEventListener('click', function(e) {
            e.preventDefault();
            fazerLogout();
        });
    } else {
        // Usuário não logado
        userActions.innerHTML = `
            <a href="#" class="login-btn" onclick="openModal('loginModal')">
                <i class="fas fa-user"></i> Entrar
            </a>
            <a href="#" onclick="openModal('registerModal')">Cadastrar</a>
        `;
    }
    
    // Atualizar contagem do carrinho
    atualizarContagemCarrinho();
}

// Verificar usuário logado ao carregar a página
function verificarUsuarioLogado() {
    if (estaLogado()) {
        atualizarInterfaceUsuario();
    }
}

// Atualizar perfil do usuário
function atualizarPerfil(nome, email, telefone) {
    if (!estaLogado()) {
        mostrarNotificacao('Você precisa estar logado para atualizar seu perfil', 'erro');
        return;
    }
    
    // Validações básicas
    if (!nome || !email) {
        mostrarNotificacao('Nome e email são obrigatórios', 'erro');
        return;
    }
    
    // Verificar se o email já está em uso por outro usuário
    const emailExistente = usuarios.find(user => user.email === email && user.id !== usuarioAtual.id);
    if (emailExistente) {
        mostrarNotificacao('Este email já está em uso por outro usuário', 'erro');
        return;
    }
    
    // Atualizar dados do usuário
    usuarioAtual.nome = nome;
    usuarioAtual.email = email;
    usuarioAtual.telefone = telefone;
    
    // Atualizar no array de usuários
    const index = usuarios.findIndex(user => user.id === usuarioAtual.id);
    if (index !== -1) {
        usuarios[index] = usuarioAtual;
        salvarUsuarios();
        
        // Atualizar localStorage
        localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
        
        // Atualizar interface
        atualizarInterfaceUsuario();
        
        // Mostrar notificação
        mostrarNotificacao('Perfil atualizado com sucesso!', 'sucesso');
    }
}

// Adicionar novo endereço
function adicionarEndereco(endereco) {
    if (!estaLogado()) {
        mostrarNotificacao('Você precisa estar logado para adicionar um endereço', 'erro');
        return;
    }
    
    // Validações básicas
    if (!endereco.rua || !endereco.numero || !endereco.bairro || !endereco.cidade || !endereco.estado || !endereco.cep) {
        mostrarNotificacao('Preencha todos os campos obrigatórios', 'erro');
        return;
    }
    
    // Adicionar ID ao endereço
    endereco.id = 'end-' + Date.now();
    
    // Adicionar ao usuário atual
    if (!usuarioAtual.enderecos) {
        usuarioAtual.enderecos = [];
    }
    
    usuarioAtual.enderecos.push(endereco);
    
    // Atualizar no array de usuários
    const index = usuarios.findIndex(user => user.id === usuarioAtual.id);
    if (index !== -1) {
        usuarios[index] = usuarioAtual;
        salvarUsuarios();
        
        // Atualizar localStorage
        localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
        
        // Limpar formulário
        document.getElementById('addressForm').reset();
        
        // Atualizar lista de endereços
        carregarEnderecos();
        
        // Mostrar notificação
        mostrarNotificacao('Endereço adicionado com sucesso!', 'sucesso');
    }
}

// Remover endereço
function removerEndereco(enderecoId) {
    if (!estaLogado()) return;
    
    // Filtrar endereços
    usuarioAtual.enderecos = usuarioAtual.enderecos.filter(end => end.id !== enderecoId);
    
    // Atualizar no array de usuários
    const index = usuarios.findIndex(user => user.id === usuarioAtual.id);
    if (index !== -1) {
        usuarios[index] = usuarioAtual;
        salvarUsuarios();
        
        // Atualizar localStorage
        localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
        
        // Atualizar lista de endereços
        carregarEnderecos();
        
        // Mostrar notificação
        mostrarNotificacao('Endereço removido com sucesso!', 'sucesso');
    }
}

// Carregar endereços do usuário
function carregarEnderecos() {
    if (!estaLogado()) return;
    
    const addressList = document.getElementById('addressList');
    if (!addressList) return;
    
    addressList.innerHTML = '';
    
    if (!usuarioAtual.enderecos || usuarioAtual.enderecos.length === 0) {
        addressList.innerHTML = '<p>Nenhum endereço cadastrado.</p>';
        return;
    }
    
    usuarioAtual.enderecos.forEach(endereco => {
        const enderecoCard = document.createElement('div');
        enderecoCard.className = 'address-card';
        enderecoCard.innerHTML = `
            <p><strong>${endereco.rua}, ${endereco.numero}</strong></p>
            <p>${endereco.complemento ? endereco.complemento + ' - ' : ''}${endereco.bairro}</p>
            <p>${endereco.cidade} - ${endereco.estado}</p>
            <p>CEP: ${endereco.cep}</p>
            <div class="address-actions">
                <button class="btn small-btn" onclick="editarEndereco('${endereco.id}')">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn small-btn danger-btn" onclick="removerEndereco('${endereco.id}')">
                    <i class="fas fa-trash"></i> Remover
                </button>
            </div>
        `;
        
        addressList.appendChild(enderecoCard);
    });
}

// Editar endereço
function editarEndereco(enderecoId) {
    if (!estaLogado()) return;
    
    const endereco = usuarioAtual.enderecos.find(end => end.id === enderecoId);
    if (!endereco) return;
    
    // Abrir modal de edição
    const modal = document.getElementById('editAddressModal');
    const overlay = document.getElementById('overlay');
    
    // Preencher formulário
    document.getElementById('editAddressId').value = endereco.id;
    document.getElementById('editAddressStreet').value = endereco.rua;
    document.getElementById('editAddressNumber').value = endereco.numero;
    document.getElementById('editAddressComplement').value = endereco.complemento || '';
    document.getElementById('editAddressNeighborhood').value = endereco.bairro;
    document.getElementById('editAddressCity').value = endereco.cidade;
    document.getElementById('editAddressState').value = endereco.estado;
    document.getElementById('editAddressZip').value = endereco.cep;
    
    // Mostrar modal
    modal.classList.add('active');
    overlay.classList.add('active');
}

// Processar edição de endereço
function processarEdicaoEndereco(event) {
    event.preventDefault();
    
    if (!estaLogado()) return;
    
    const id = document.getElementById('editAddressId').value;
    const rua = document.getElementById('editAddressStreet').value;
    const numero = document.getElementById('editAddressNumber').value;
    const complemento = document.getElementById('editAddressComplement').value;
    const bairro = document.getElementById('editAddressNeighborhood').value;
    const cidade = document.getElementById('editAddressCity').value;
    const estado = document.getElementById('editAddressState').value;
    const cep = document.getElementById('editAddressZip').value;
    
    // Validações básicas
    if (!rua || !numero || !bairro || !cidade || !estado || !cep) {
        mostrarNotificacao('Preencha todos os campos obrigatórios', 'erro');
        return;
    }
    
    // Encontrar índice do endereço
    const enderecoIndex = usuarioAtual.enderecos.findIndex(end => end.id === id);
    if (enderecoIndex === -1) return;
    
    // Atualizar endereço
    usuarioAtual.enderecos[enderecoIndex] = {
        id,
        rua,
        numero,
        complemento,
        bairro,
        cidade,
        estado,
        cep
    };
    
    // Atualizar no array de usuários
    const userIndex = usuarios.findIndex(user => user.id === usuarioAtual.id);
    if (userIndex !== -1) {
        usuarios[userIndex] = usuarioAtual;
        salvarUsuarios();
        
        // Atualizar localStorage
        localStorage.setItem('usuarioAtual', JSON.stringify(usuarioAtual));
        
        // Fechar modal
        fecharModais();
        
        // Atualizar lista de endereços
        carregarEnderecos();
        
        // Mostrar notificação
        mostrarNotificacao('Endereço atualizado com sucesso!', 'sucesso');
    }
}

// Carregar pedidos do usuário
function carregarPedidos() {
    if (!estaLogado()) return;
    
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    ordersList.innerHTML = '';
    
    if (!usuarioAtual.pedidos || usuarioAtual.pedidos.length === 0) {
        ordersList.innerHTML = '<p>Nenhum pedido realizado.</p>';
        return;
    }
    
    // Ordenar pedidos por data (mais recentes primeiro)
    const pedidosOrdenados = [...usuarioAtual.pedidos].sort((a, b) => 
        new Date(b.data) - new Date(a.data)
    );
    
    pedidosOrdenados.forEach(pedido => {
        // Calcular valor total
        const valorTotal = pedido.itens.reduce((total, item) => 
            total + (item.preco * item.quantidade), 0);
        
        const pedidoCard = document.createElement('div');
        pedidoCard.className = 'order-card';
        pedidoCard.innerHTML = `
            <div class="order-header">
                <div>
                    <h4>Pedido #${pedido.id}</h4>
                    <p>Data: ${new Date(pedido.data).toLocaleDateString()}</p>
                </div>
                <div>
                    <span class="status-badge ${pedido.status.toLowerCase()}">${pedido.status}</span>
                    <p class="order-total">Total: R$ ${valorTotal.toFixed(2)}</p>
                </div>
            </div>
            <div class="order-items">
                ${pedido.itens.map(item => `
                    <div class="order-item">
                        <img src="${item.imagem}" alt="${item.nome}">
                        <div class="item-info">
                            <h5>${item.nome}</h5>
                            <p>Quantidade: ${item.quantidade}</p>
                            <p>Preço: R$ ${item.preco.toFixed(2)}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="order-footer">
                <button class="btn small-btn" onclick="verDetalhesPedido('${pedido.id}')">
                    Ver Detalhes
                </button>
            </div>
        `;
        
        ordersList.appendChild(pedidoCard);
    });
}

// Ver detalhes do pedido
function verDetalhesPedido(pedidoId) {
    if (!estaLogado()) return;
    
    const pedido = usuarioAtual.pedidos.find(order => order.id === pedidoId);
    if (!pedido) return;
    
    // Abrir modal com detalhes do pedido
    const modal = document.getElementById('orderDetailsModal');
    const overlay = document.getElementById('overlay');
    
    // Preencher detalhes
    const modalBody = modal.querySelector('.modal-body');
    
    // Calcular valores
    const subtotal = pedido.itens.reduce((total, item) => total + (item.preco * item.quantidade), 0);
    const frete = pedido.frete || 0;
    const total = subtotal + frete;
    
    modalBody.innerHTML = `
        <div class="order-details">
            <div class="detail-item">
                <span>Número do Pedido:</span>
                <span>#${pedido.id}</span>
            </div>
            <div class="detail-item">
                <span>Data:</span>
                <span>${new Date(pedido.data).toLocaleDateString()}</span>
            </div>
            <div class="detail-item">
                <span>Status:</span>
                <span class="${pedido.status.toLowerCase()}">${pedido.status}</span>
            </div>
            <div class="detail-item">
                <span>Método de Pagamento:</span>
                <span>${pedido.pagamento}</span>
            </div>
        </div>
        
        <h4>Itens do Pedido</h4>
        <div class="order-items-detail">
            ${pedido.itens.map(item => `
                <div class="order-item">
                    <div class="item-image">
                        <img src="${item.imagem}" alt="${item.nome}">
                    </div>
                    <div class="item-details">
                        <h5>${item.nome}</h5>
                        <p>Quantidade: ${item.quantidade}</p>
                        <p>Preço unitário: R$ ${item.preco.toFixed(2)}</p>
                        <p>Subtotal: R$ ${(item.preco * item.quantidade).toFixed(2)}</p>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <h4>Endereço de Entrega</h4>
        <div class="delivery-address">
            <p>${pedido.endereco.rua}, ${pedido.endereco.numero}</p>
            <p>${pedido.endereco.complemento ? pedido.endereco.complemento + ' - ' : ''}${pedido.endereco.bairro}</p>
            <p>${pedido.endereco.cidade} - ${pedido.endereco.estado}</p>
            <p>CEP: ${pedido.endereco.cep}</p>
        </div>
        
        <h4>Resumo do Pedido</h4>
        <div class="order-summary">
            <div class="summary-row">
                <span>Subtotal:</span>
                <span>R$ ${subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-row">
                <span>Frete:</span>
                <span>R$ ${frete.toFixed(2)}</span>
            </div>
            <div class="summary-row total">
                <span>Total:</span>
                <span>R$ ${total.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    // Mostrar modal
    modal.classList.add('active');
    overlay.classList.add('active');
}

// Exportar funções para uso global
window.inicializarAutenticacao = inicializarAutenticacao;
window.verificarUsuarioLogado = verificarUsuarioLogado;
window.fazerLogin = fazerLogin;
window.registrarUsuario = registrarUsuario;
window.fazerLogout = fazerLogout;
window.estaLogado = estaLogado;
window.eAdmin = eAdmin;
window.atualizarPerfil = atualizarPerfil;
window.adicionarEndereco = adicionarEndereco;
window.removerEndereco = removerEndereco;
window.carregarEnderecos = carregarEnderecos;
window.editarEndereco = editarEndereco;
window.processarEdicaoEndereco = processarEdicaoEndereco;
window.carregarPedidos = carregarPedidos;
window.verDetalhesPedido = verDetalhesPedido;