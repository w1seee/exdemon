import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Slider from '../components/Slider';
import { loginUser } from '../api';

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.login || !form.password) {
      setError('Введите логин и пароль');
      return;
    }

    try {
      const res = await loginUser(form);
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || 'Ошибка авторизации');
        return;
      }
      const data = await res.json();
      onLogin(data.user, data.token);
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/applications');
      }
    } catch (err) {
      setError('Ошибка сети');
    }
  }

  return (
    <div className="auth-page">
      <Slider />
      <form className="card" onSubmit={handleSubmit}>
        <h2>Авторизация</h2>
        {error && <div className="error-text">{error}</div>}

        <label className="form-label">
          Логин
          <input
            name="login"
            value={form.login}
            onChange={handleChange}
            className="input"
          />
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
        </label>

        <button type="submit" className="btn btn-primary full-width">
          Войти
        </button>

        <p className="form-footer">
          Еще не зарегистрированы?{' '}
          <Link to="/register">Регистрация</Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;