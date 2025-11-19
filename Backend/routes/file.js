const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// POST /file/upload (autenticado)
router.post('/upload', verificarToken, (req, res) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || 'Falha no upload.' });
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Nenhum arquivo enviado.' });
    }
    return res.json({
      message: 'Upload concluído.',
      files: req.files.map(f => f.filename),
    });
  });
});

// DELETE /file/delete/:filename (admin)
router.delete('/delete/:filename', verificarToken, verificarAdmin, (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName) return res.status(400).json({ message: 'Filename obrigatório.' });

  const fullPath = path.join(UPLOAD_DIR, safeName);
  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      return res.status(404).json({ message: 'Arquivo não encontrado.' });
    }
    fs.unlink(fullPath, (unlinkErr) => {
      if (unlinkErr) return res.status(500).json({ message: 'Falha ao deletar arquivo.' });
      return res.json({ message: `Arquivo ${safeName} deletado.` });
    });
  });
});

module.exports = router;