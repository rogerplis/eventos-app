import { useState, useEffect, useRef } from 'react';
import { uploadImage, isCloudinaryConfigured } from '../utils/cloudinary';

const EMPTY_FORM = {
  title: '',
  date: '',
  time: '',
  location: '',
  description: '',
  coverUrl: '',
};

export default function EventForm({ event, onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [coverError, setCoverError] = useState('');
  const [loadingCover, setLoadingCover] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (event) {
      setForm({
        title: event.title || '',
        date: event.date || '',
        time: event.time || '',
        location: event.location || '',
        description: event.description || '',
        coverUrl: event.coverUrl || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
    setCoverError('');
  }, [event]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleCoverChange(e) {
    const file = e.target.files?.[0];
    setCoverError('');
    if (!file) return;

    setLoadingCover(true);
    try {
      const { url } = await uploadImage(file);
      setForm((prev) => ({ ...prev, coverUrl: url }));
    } catch (err) {
      setCoverError(err.message || 'Não foi possível carregar a imagem.');
    } finally {
      setLoadingCover(false);
      // Limpa o input para permitir re-selecionar o mesmo arquivo
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function removeCover() {
    setForm((prev) => ({ ...prev, coverUrl: '' }));
    setCoverError('');
  }

  function validate() {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Informe o título do evento.';
    if (!form.date) newErrors.date = 'Informe a data.';
    if (!form.time) newErrors.time = 'Informe o horário.';
    return newErrors;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSave({
      title: form.title.trim(),
      date: form.date,
      time: form.time,
      location: form.location.trim(),
      description: form.description.trim(),
      coverUrl: form.coverUrl || null,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{event ? '✏️ Editar evento' : '➕ Novo evento'}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="cover-field">
            <span className="cover-label">Imagem de capa</span>

            {form.coverUrl ? (
              <div className="cover-preview">
                <img src={form.coverUrl} alt="Pré-visualização da capa" />
                <button
                  type="button"
                  className="cover-remove"
                  onClick={removeCover}
                  title="Remover capa"
                >
                  ✕
                </button>
              </div>
            ) : (
              <label className="cover-dropzone">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  hidden
                />
                {loadingCover ? (
                  <span className="cover-hint">Carregando imagem...</span>
                ) : (
                  <>
                    <span className="cover-icon">🖼️</span>
                    <span className="cover-hint">
                      Clique para escolher uma imagem
                    </span>
                    <span className="cover-sub">
                      JPG, PNG, WebP — redimensionada automaticamente
                    </span>
                  </>
                )}
              </label>
            )}

            {!isCloudinaryConfigured() && (
              <span className="cover-sub" style={{ color: 'var(--danger)' }}>
                ⚠️ Cloudinary não configurado — defina VITE_CLOUDINARY_CLOUD_NAME e
                VITE_CLOUDINARY_UPLOAD_PRESET no arquivo .env
              </span>
            )}
            {coverError && <span className="error">{coverError}</span>}
          </div>

          <label>
            Título *
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Ex.: Meetup de React"
              autoFocus
            />
            {errors.title && <span className="error">{errors.title}</span>}
          </label>

          <div className="form-row">
            <label>
              Data *
              <input
                type="date"
                value={form.date}
                onChange={(e) => handleChange('date', e.target.value)}
              />
              {errors.date && <span className="error">{errors.date}</span>}
            </label>
            <label>
              Horário *
              <input
                type="time"
                value={form.time}
                onChange={(e) => handleChange('time', e.target.value)}
              />
              {errors.time && <span className="error">{errors.time}</span>}
            </label>
          </div>

          <label>
            Local
            <input
              type="text"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Ex.: Auditório, sala 3"
            />
          </label>

          <label>
            Descrição
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Detalhes do evento..."
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {event ? 'Salvar alterações' : 'Criar evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}