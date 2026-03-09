API de Pedidos - Teste Jitterbit

API desenvolvida em Node.js para o gerenciamento e mapeamento de pedidos em banco de dados MySQL.

Como rodar
1. Instale as dependências: `npm install`
2. Configure o banco MySQL com os comandos abaixo:

```sql
CREATE DATABASE jitterbit_challenge;
USE jitterbit_challenge;

CREATE TABLE `Order` (
    orderId VARCHAR(50) PRIMARY KEY,
    value DECIMAL(10, 2),
    creationDate DATETIME
);

CREATE TABLE Items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    orderId VARCHAR(50),
    productId INT,
    quantity INT,
    price DECIMAL(10, 2),
    FOREIGN KEY (orderId) REFERENCES `Order`(orderId)
);
Inicie o servidor: node app.js
Endpoints
POST /order: Criação e mapeamento de pedido.
GET /order/:id: Busca de pedido por ID.
GET /order/list: Listagem completa.
PUT /order/:id: Atualização de valor.
DELETE /order/:id: Remoção de pedido.
