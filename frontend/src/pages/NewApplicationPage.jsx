import React, { useEffect, useState } from 'react';
import { getCourses, createApplication } from '../api';

function NewApplicationPage() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    courseId: '',
    desiredDate: '',
    paymentMethod: 'cash'
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getCourses().then(setCourses);
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!form.courseId || !form.desiredDate || !form.paymentMethod) {
      setError('Заполните все поля');
      return;
    }

    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(form.desiredDate)) {
      setError('Дата в формате ДД.ММ.ГГГГ');
      return;
    }

    try {
      const res = await createApplication(form);
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Ошибка отправки заявки');
        return;
      }
      setMessage('Заявка отправлена на рассмотрение');
      setForm({ courseId: '', desiredDate: '', paymentMethod: 'cash' });
    } catch (err) {
      setError('Ошибка сети');
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Новая заявка</h2>
        {message && <div className="success-text">{message}</div>}
        {error && <div className="error-text">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="form-label">
            Наименование курса
            <select
              name="courseId"
              value={form.courseId}
              onChange={handleChange}
              className="input"
            >
              <option value="">Выберите курс</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="form-label">
            Желаемая дата начала (ДД.ММ.ГГГГ)
            <input
              name="desiredDate"
              placeholder="01.09.2025"
              value={form.desiredDate}
              onChange={handleChange}
              className="input"
            />
          </label>

          <label className="form-label">
            Способ оплаты
          </label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={form.paymentMethod === 'cash'}
                onChange={handleChange}
              />
              Наличными
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="phone"
                checked={form.paymentMethod === 'phone'}
                onChange={handleChange}
              />
              Перевод по номеру телефона
            </label>
          </div>

          <button type="submit" className="btn btn-primary full-width">
            Отправить
          </button>
        </form>
      </div>
    </div>
  );
}

export default NewApplicationPage;