import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Slider from '../components/Slider';
import { registerUser } from '../api';

function RegisterPage({ onLogin }) {
  const [form, setForm] = useState({
    login: '',
    password: '',
    fullName: '',
    phone: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [commonError, setCommonError] = useState('');
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const newErrors = {};
    const loginRegex = /^[A-Za-z0-9]{6,}$/;
    const fioRegex = /^[А-Яа-яЁё\s]+$/;
    const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!loginRegex.test(form.login)) {
      newErrors.login = 'Логин: латиница и цифры, минимум 6 символов';
    }
    if (!form.password || form.password.length < 8) {
      newErrors.password = 'Пароль минимум 8 символов';
    }
    if (!fioRegex.test(form.fullName)) {
      newErrors.fullName = 'ФИО: только кириллица и пробелы';
    }
    if (!phoneRegex.test(form.phone)) {
      newErrors.phone = 'Телефон в формате 8(XXX)XXX-XX-XX';
    }
    if (!emailRegex.test(form.email)) {
      newErrors.email = 'Неверный формат email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setCommonError('');

    if (!validate()) return;

    try {
      const res = await registerUser(form);
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setCommonError(data.message || 'Ошибка регистрации');
        }
        return;
      }
      onLogin(data.user, data.token);
      navigate('/applications');
    } catch (err) {
      setCommonError('Ошибка сети');
    }
  }

  return (
    <div className="auth-page">
      <Slider />
      <form className="card" onSubmit={handleSubmit}>
        <h2>Регистрация</h2>
        {commonError && <div className="error-text">{commonError}</div>}

        <label className="form-label">
          Логин
          <input
            name="login"
            value={form.login}
            onChange={handleChange}
            className="input"
          />
          {errors.login && <div className="error-text">{errors.login}</div>}
        </label>

        <label className="form-label">
          Пароль
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="input"
          />
          {errors.password && <div className="error-text">{errors.password}</div>}
        </label>

        <label className="form-label">
          ФИО
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            className="input"
          />
          {errors.fullName && <div className="error-text">{errors.fullName}</div>}
        </label>

        <label className="form-label">
          Телефон
          <input
            name="phone"
            placeholder="8(XXX)XXX-XX-XX"
            value={form.phone}
            onChange={handleChange}
            className="input"
          />
          {errors.phone && <div className="error-text">{errors.phone}</div>}
        </label>

        <label className="form-label">
          Email
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            className="input"
          />
          {errors.email && <div className="error-text">{errors.email}</div>}
        </label>

        <button type="submit" className="btn btn-primary full-width">
          Зарегистрироваться
        </button>

        <p className="form-footer">
          Уже есть аккаунт?{' '}
          <Link to="/login">Войти</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;