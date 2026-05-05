import React from 'react';
import { Link } from 'react-router-dom';
import Slider from '../components/Slider';

function HomePage() {
  return (
    <div className="home-page">
      <Slider />
      <div className="card">
        <h1>Добро пожаловать в Корочки.есть</h1>
        <p className="home-description">
          Платформа для подачи заявок на обучение. Выберите курс, 
          подайте заявку и начните обучение!
        </p>
        
        <div className="home-actions">
          <Link to="/login" className="btn btn-primary full-width">
            Войти
          </Link>
          <Link to="/register" className="btn btn-outline full-width">
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

