// Utilitário para carregar e redimensionar imagens de capa.
// Converte para base64 (data URL) com tamanho máximo de 1200px,
// mantendo o uso do localStorage viável.

export const MAX_COVER_WIDTH = 1200;
export const MAX_COVER_HEIGHT = 600;

export function isImageFile(file) {
  return file && file.type && file.type.startsWith('image/');
}

export function fileToCoverDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error('Selecione um arquivo de imagem (JPG, PNG, WebP, GIF).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;

        // Redimensiona mantendo a proporção dentro dos limites.
        const scale = Math.min(
          MAX_COVER_WIDTH / width,
          MAX_COVER_HEIGHT / height,
          1
        );
        width = Math.round(width * scale);
        height = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // JPEG para imagens com transparência ficar menor; mantém PNG se havia alpha.
        const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(type, 0.85);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}