// Função para aplicar filtros
function aplicarFiltros() {
    const categoria = document.getElementById('categoryFilter').value;
    const precoMin = parseFloat(document.getElementById('priceMin').value) || 0;
    const precoMax = parseFloat(document.getElementById('priceMax').value) || Infinity;
    const ordenacao = document.getElementById('sortFilter').value;
    const busca = document.getElementById('searchInput').value.toLowerCase();
    const apenasPromocoes = document.getElementById('promoFilter')?.checked || false;
    const apenasEmEstoque = document.getElementById('stockFilter')?.checked || false;
    
    let produtosFiltrados = [...products];
    
    // Filtrar por categoria
    if (categoria !== 'todos') {
        produtosFiltrados = produtosFiltrados.filter(produto => produto.category === categoria);
    }
    
    // Filtrar por preço
    produtosFiltrados = produtosFiltrados.filter(produto => 
        produto.price >= precoMin && produto.price <= precoMax
    );
    
    // Filtrar por termo de busca
    if (busca) {
        produtosFiltrados = produtosFiltrados.filter(produto => 
            produto.name.toLowerCase().includes(busca) || 
            produto.description?.toLowerCase().includes(busca) ||
            produto.category.toLowerCase().includes(busca) ||
            (produto.tags && produto.tags.some(tag => tag.toLowerCase().includes(busca)))
        );
    }
    
    // Filtrar apenas promoções
    if (apenasPromocoes) {
        produtosFiltrados = produtosFiltrados.filter(produto => 
            produto.oldPrice && produto.price < produto.oldPrice
        );
    }
    
    // Filtrar apenas produtos em estoque
    if (apenasEmEstoque) {
        produtosFiltrados = produtosFiltrados.filter(produto => produto.stock > 0);
    }
    
    // Aplicar ordenação
    switch (ordenacao) {
        case 'preco-asc':
            produtosFiltrados.sort((a, b) => a.preco - b.preco);
            break;
        case 'preco-desc':
            produtosFiltrados.sort((a, b) => b.preco - a.preco);
            break;
        case 'nome-asc':
            produtosFiltrados.sort((a, b) => a.nome.localeCompare(b.nome));
            break;
        case 'nome-desc':
            produtosFiltrados.sort((a, b) => b.nome.localeCompare(a.nome));
            break;
        case 'avaliacao':
            produtosFiltrados.sort((a, b) => b.avaliacao - a.avaliacao);
            break;
        case 'popularidade':
            produtosFiltrados.sort((a, b) => (b.avaliacaoCount || 0) - (a.avaliacaoCount || 0));
            break;
        case 'novidades':
            // Simulando produtos mais recentes (em um sistema real, usaríamos a data de cadastro)
            produtosFiltrados.sort((a, b) => (b.dataCadastro || 0) - (a.dataCadastro || 0));
            break;
        case 'relevancia':
            // Ordenação por relevância (combinação de avaliação, popularidade e correspondência com busca)
            if (busca) {
                produtosFiltrados.sort((a, b) => {
                    const relevanciaA = calcularRelevancia(a, busca);
                    const relevanciaB = calcularRelevancia(b, busca);
                    return relevanciaB - relevanciaA;
                });
            }
            break;
    }
    
    // Exibir produtos filtrados
    exibirProdutos(produtosFiltrados);
    
    // Atualizar contador de resultados
    const resultadosCount = document.getElementById('resultadosCount');
    if (resultadosCount) {
        resultadosCount.textContent = `${produtosFiltrados.length} produtos encontrados`;
    }
    
    // Salvar filtros no localStorage para persistência
    salvarFiltrosAtuais();
}

// Função para calcular relevância de um produto em relação à busca
function calcularRelevancia(produto, termoBusca) {
    let pontuacao = 0;
    
    // Pontos por correspondência no nome (maior peso)
    if (produto.nome.toLowerCase().includes(termoBusca)) {
        pontuacao += 10;
        // Bônus se o termo estiver no início do nome
        if (produto.nome.toLowerCase().startsWith(termoBusca)) {
            pontuacao += 5;
        }
    }
    
    // Pontos por correspondência na descrição
    if (produto.descricao && produto.descricao.toLowerCase().includes(termoBusca)) {
        pontuacao += 3;
    }
    
    // Pontos por correspondência nas tags
    if (produto.tags && produto.tags.some(tag => tag.toLowerCase().includes(termoBusca))) {
        pontuacao += 5;
    }
    
    // Pontos por avaliação e popularidade
    pontuacao += (produto.avaliacao || 0) * 2;
    pontuacao += Math.min((produto.avaliacaoCount || 0) / 10, 5);
    
    // Bônus para produtos em promoção
    if (produto.precoAntigo && produto.preco < produto.precoAntigo) {
        pontuacao += 2;
    }
    
    return pontuacao;
}

// Função para salvar filtros atuais no localStorage
function salvarFiltrosAtuais() {
    const filtrosAtuais = {
        categoria: document.getElementById('categoryFilter').value,
        precoMin: document.getElementById('priceMin').value,
        precoMax: document.getElementById('priceMax').value,
        ordenacao: document.getElementById('sortFilter').value,
        busca: document.getElementById('searchInput').value,
        apenasPromocoes: document.getElementById('promoFilter')?.checked || false,
        apenasEmEstoque: document.getElementById('stockFilter')?.checked || false
    };
    
    localStorage.setItem('filtrosProdutos', JSON.stringify(filtrosAtuais));
}

// Função para restaurar filtros salvos
function restaurarFiltrosSalvos() {
    const filtrosSalvos = JSON.parse(localStorage.getItem('filtrosProdutos') || '{}');
    
    if (Object.keys(filtrosSalvos).length > 0) {
        // Restaurar valores nos campos de filtro
        if (document.getElementById('categoryFilter')) {
            document.getElementById('categoryFilter').value = filtrosSalvos.categoria || 'todos';
        }
        
        if (document.getElementById('priceMin')) {
            document.getElementById('priceMin').value = filtrosSalvos.precoMin || '';
        }
        
        if (document.getElementById('priceMax')) {
            document.getElementById('priceMax').value = filtrosSalvos.precoMax || '';
        }
        
        if (document.getElementById('sortFilter')) {
            document.getElementById('sortFilter').value = filtrosSalvos.ordenacao || 'relevancia';
        }
        
        if (document.getElementById('searchInput')) {
            document.getElementById('searchInput').value = filtrosSalvos.busca || '';
        }
        
        if (document.getElementById('promoFilter')) {
            document.getElementById('promoFilter').checked = filtrosSalvos.apenasPromocoes || false;
        }
        
        if (document.getElementById('stockFilter')) {
            document.getElementById('stockFilter').checked = filtrosSalvos.apenasEmEstoque || false;
        }
        
        // Aplicar filtros restaurados
        aplicarFiltros();
    }
}