// Servidor de upload para o Cloudinary.
// O CLOUDINARY_API_SECRET fica APENAS aqui (backend), nunca no browser.
//
// Fluxo: o browser envia a imagem para /api/upload (multipart),
// o servidor assina a requisição e envia ao Cloudinary,
// devolvendo a URL pública da imagem.

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

dotenv.config();

const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_FOLDER = 'eventos-app/capas',
  PORT = 4000,
} = process.env;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    '❌ Faltam variáveis de ambiente. Copie .env.example para .env e preencha:\n' +
      '   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET'
  );
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const app = express();
app.use(cors()); // em produção, restrinja a origem do frontend

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) cb(null, true);
    else cb(new Error('Apenas imagens são aceitas.'));
  },
});

app.post('/api/upload', upload.single('cover'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    // Envia o buffer direto para o Cloudinary (signed, sem URL pública do arquivo)
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: CLOUDINARY_FOLDER,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    res.json({
      ok: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error('Erro no upload:', err);
    res.status(500).json({ error: 'Falha no upload para o Cloudinary.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, cloudName: CLOUDINARY_CLOUD_NAME });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor de upload rodando em http://localhost:${PORT}`);
  console.log(`   Cloud: ${CLOUDINARY_CLOUD_NAME} | Pasta: ${CLOUDINARY_FOLDER}`);
});