const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { addUser, findByUsername } = require('../models/userModel');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email e password são obrigatórios.' });
    }
    if (findByUsername(username)) {
      return res.status(400).json({ message: 'Usuário já existe.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const novo = addUser({ username, email, passwordHash }); // role default 'user'
    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      user: { id: novo.id, username: novo.username, email: novo.email, role: novo.role }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: 'username e password são obrigatórios.' });
    }
    const user = findByUsername(username);
    if (!user) return res.status(401).json({ message: 'Credenciais inválidas.' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Credenciais inválidas.' });

    const payload = { userId: user.id, userRole: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'defaultsecret', { expiresIn: '1h' });

    return res.status(200).json({ token, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
});

module.exports = router;