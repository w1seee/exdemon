import React from 'react';
import { Link } from 'react-router-dom';

function Header({ user, onLogout }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo">Корочки.есть</div>
        <nav className="nav">
          {user && user.role === 'user' && (
            <>
              <Link to="/applications">Мои заявки</Link>
              <Link to="/applications/new">Новая заявка</Link>
            </>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin">Админ-панель</Link>
          )}
        </nav>
        <div className="auth-block">
          {user ? (
            <>
              <span className="user-label">{user.login}</span>
              <button className="btn btn-small" onClick={onLogout}>Выход</button>
            </>
          ) : (
            <>
              <Link className="btn btn-small" to="/login">Вход</Link>
              <Link className="btn btn-outline btn-small" to="/register">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;