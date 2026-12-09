import { useState, useEffect } from 'react';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  birthDate: '',
  notes: '',
};

export default function PersonForm({ person, onSave, onCancel, saving, serverError }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (person) {
      setForm({
        name: person.name || '',
        email: person.email || '',
        phone: person.phone || '',
        birthDate: person.birthDate || '',
        notes: person.notes || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [person]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Informe o nome.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'E-mail inválido.';
    }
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
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      birthDate: form.birthDate || null,
      notes: form.notes.trim(),
    });
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{person ? '✏️ Editar pessoa' : '➕ Nova pessoa'}</h2>
        <form onSubmit={handleSubmit} noValidate>
          {serverError && (
            <span className="error" role="alert">
              {serverError}
            </span>
          )}

          <label>
            Nome *
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Ex.: Maria Silva"
              autoFocus
            />
            {errors.name && <span className="error">{errors.name}</span>}
          </label>

          <label>
            E-mail
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Ex.: maria@exemplo.com"
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </label>

          <label>
            Telefone
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="Ex.: (11) 99999-0000"
            />
          </label>

          <label>
            Data de nascimento
            <input
              type="date"
              value={form.birthDate}
              onChange={(e) => handleChange('birthDate', e.target.value)}
            />
          </label>

          <label>
            Observações
            <textarea
              rows="3"
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Anotações sobre a pessoa..."
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Salvando...' : person ? 'Salvar alterações' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}