const express = require('express');
const cors = require('cors');
require('dotenv').config();

const bcrypt = require('bcryptjs');
const { addUser, findByUsername } = require('./models/userModel');

const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/file');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Seed admin para testes (admin/admin123)
if (!findByUsername('admin')) {
  const hash = bcrypt.hashSync('admin123', 10);
  addUser({ username: 'admin', email: 'admin@example.com', passwordHash: hash, role: 'admin' });
  console.log('Usuário admin criado: username=admin, senha=admin123');
}

// Health-check
app.get('/', (req, res) => res.json({ status: 'ok' }));

// Montagem das rotas
app.use('/auth', authRoutes);
app.use('/file', fileRoutes);

app.listen(PORT, () => console.log(`API ouvindo em http://localhost:${PORT}`));