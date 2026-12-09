// Upload de imagens de capa via Cloudinary.
// O upload é assinado pelo backend (server/index.js), que guarda o
// CLOUDINARY_API_SECRET. O browser só envia o arquivo e recebe a URL.

const UPLOAD_URL =
  import.meta.env.VITE_UPLOAD_URL || 'http://localhost:4000/api/upload';

export function isCloudinaryConfigured() {
  return true; // o backend valida as credenciais ao subir
}

export async function uploadImage(file) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem (JPG, PNG, WebP, GIF).');
  }

  const formData = new FormData();
  formData.append('cover', file);

  let response;
  try {
    response = await fetch(UPLOAD_URL, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error(
      'Não foi possível conectar ao servidor de upload. Inicie o backend (node server/index.js).'
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) {
    throw new Error(data.error || 'Falha no upload da imagem.');
  }

  return data; // { ok, url, publicId }
}