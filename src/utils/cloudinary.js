// Upload de imagens para o Cloudinary (unsigned upload preset).
//
// O app é 100% frontend: o upload é feito direto do navegador para o
// Cloudinary usando um "upload preset" não-assinado. Isso dispensa o
// CLOUDINARY_API_SECRET no cliente (ele só pode ficar num backend).
//
// Configure no arquivo .env (local, não versionado):
//   VITE_CLOUDINARY_CLOUD_NAME=seu_cloud
//   VITE_CLOUDINARY_UPLOAD_PRESET=seu_preset_nao_assinado
//
// Como criar o preset (painel do Cloudinary):
//   Settings → Upload → Add upload preset
//   Mode: Unsigned | Signing: Auto (ou none)
//   Folder: eventos-app (opcional) | Max size: 10 MB (opcional)

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10 MB

export function isCloudinaryConfigured() {
  return Boolean(CLOUD_NAME && UPLOAD_PRESET);
}

export function cloudinaryImageUrl(publicId, { width = 1200, height = 600 } = {}) {
  if (!CLOUD_NAME) return null;
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/` +
    `w_${width},h_${height},c_fill,q_auto,f_auto/${publicId}`;
}

export async function uploadImage(file) {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary não configurado. Defina VITE_CLOUDINARY_CLOUD_NAME e ' +
      'VITE_CLOUDINARY_UPLOAD_PRESET no arquivo .env.'
    );
  }

  if (!file.type?.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem (JPG, PNG, WebP, GIF).');
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    throw new Error('Imagem muito grande (máximo 10 MB).');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'eventos-app');

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const response = await fetch(url, { method: 'POST', body: formData });

  if (!response.ok) {
    let message = `Erro no upload (HTTP ${response.status}).`;
    try {
      const data = await response.json();
      if (data?.error?.message) message = `Cloudinary: ${data.error.message}`;
    } catch { /* ignora */ }
    throw new Error(message);
  }

  const data = await response.json();
  // Retorna a URL otimizada (capa) e o public_id para referências futuras.
  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
}