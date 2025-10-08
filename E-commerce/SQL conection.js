// Exemplo simplificado de servidor
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Rotas básicas
app.get('/api/products', (req, res) => {
    // Retornar produtos do banco de dados
    res.json(products);
});

app.post('/api/orders', (req, res) => {
    // Processar pedido
    const order = req.body;
    // Salvar no banco de dados
    res.json({ success: true, orderId: '12345' });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
            cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
            updateCartCount();  


