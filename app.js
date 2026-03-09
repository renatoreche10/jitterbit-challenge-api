const express = require('express'); 
const mysql = require('mysql2');   
const app = express();
const port = 3000;                 

app.use(express.json());          

// conexão com o banco MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',                 
    database: 'jitterbit_challenge' 
});

// testa conexão com o banco
db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err.message);
        return;
    }
    console.log('Conectado ao banco de dados MySQL com sucesso!');
});

// ROTA : CRIAR PEDIDO (POST /order)
app.post('/order', (req, res) => {

    const input = req.body; // dados enviados pelo cliente

    // faz o mapping dos campos conforme pedido no teste
    const pedidoMapeado = {
        orderId: input.numeroPedido,       
        value: input.valorTotal,           
        creationDate: new Date(input.dataCriacao) 
    };

    // salva o pedido na tabela Order
    const sqlOrder = "INSERT INTO `Order` SET ?";
    db.query(sqlOrder, pedidoMapeado, (err) => {

        if (err) return res.status(500).json({ error: "Erro ao salvar pedido: " + err.message });

        // prepara os itens para salvar na tabela Items
        const itensMapeados = input.items.map(item => [
            pedidoMapeado.orderId,      
            parseInt(item.idItem),      
            item.quantidadeItem,        
            item.valorItem             
        ]);

        // salva todos os itens do pedido
        const sqlItems = "INSERT INTO Items (orderId, productId, quantity, price) VALUES ?";
        db.query(sqlItems, [itensMapeados], (errItems) => {

            if (errItems) return res.status(500).json({ error: "Erro ao salvar itens: " + errItems.message });

            // retorna sucesso
            res.status(201).json({ 
                message: "Pedido criado e mapeado com sucesso!", 
                orderId: pedidoMapeado.orderId 
            });

        });
    });
});

// ROTA : BUSCAR PEDIDO (GET /order/:orderId)
app.get('/order/:orderId', (req, res) => {

    const id = req.params.orderId; // pega o id da URL
    
    // busca pedido junto com os itens
    const sql = `
        SELECT o.*, i.productId, i.quantity, i.price 
        FROM \`Order\` o 
        LEFT JOIN Items i ON o.orderId = i.orderId 
        WHERE o.orderId = ?`;

    db.query(sql, [id], (err, results) => {

        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Pedido não encontrado" });

        // monta o objeto do pedido
        const pedido = {
            orderId: results[0].orderId,
            value: results[0].value,
            creationDate: results[0].creationDate,
            items: results.map(row => ({
                productId: row.productId,
                quantity: row.quantity,
                price: row.price
            }))
        };

        res.json(pedido);

    });
});

// ROTA : LISTAR TODOS OS PEDIDOS
app.get('/order/list', (req, res) => {

    const sql = "SELECT * FROM `Order` ORDER BY creationDate DESC";

    db.query(sql, (err, results) => {

        if (err) return res.status(500).json({ error: err.message });

        res.json(results);

    });

});

// ROTA : DELETAR PEDIDO
app.delete('/order/:orderId', (req, res) => {

    const id = req.params.orderId;

    // primeiro remove os itens do pedido
    db.query("DELETE FROM Items WHERE orderId = ?", [id], (err) => {

        if (err) return res.status(500).json({ error: err.message });

        // depois remove o pedido
        db.query("DELETE FROM `Order` WHERE orderId = ?", [id], (errOrder, result) => {

            if (errOrder) return res.status(500).json({ error: errOrder.message });

            if (result.affectedRows === 0)
                return res.status(404).json({ message: "Pedido não encontrado" });

            res.json({ message: "Pedido e itens excluídos com sucesso!" });

        });

    });

});

// ROTA : ATUALIZAR VALOR DO PEDIDO
app.put('/order/:orderId', (req, res) => {

    const id = req.params.orderId;
    const novoValor = req.body.valorTotal; 
    const sql = "UPDATE `Order` SET value = ? WHERE orderId = ?";

    db.query(sql, [novoValor, id], (err, result) => {

        if (err) return res.status(500).json({ error: err.message });

        if (result.affectedRows === 0)
            return res.status(404).json({ message: "Pedido não encontrado" });

        res.json({ message: "Valor do pedido atualizado com sucesso!" });

    });

});

// inicia o servidor
app.listen(port, () => {
    console.log(`API Jitterbit rodando em http://localhost:${port}`);
});