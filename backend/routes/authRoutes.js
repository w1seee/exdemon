const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

const router = express.Router();

const loginRegex = /^[A-Za-z0-9]{6,}$/;
const fioRegex = /^[А-Яа-яЁё\s]+$/;
const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', async (req, res) => {
  try {
    const { login, password, fullName, phone, email } = req.body;

    const errors = {};

    if (!loginRegex.test(login || '')) {
      errors.login = 'Логин: латиница и цифры, минимум 6 символов';
    }
    if (!password || password.length < 8) {
      errors.password = 'Пароль минимум 8 символов';
    }
    if (!fioRegex.test(fullName || '')) {
      errors.fullName = 'ФИО: только кириллица и пробелы';
    }
    if (!phoneRegex.test(phone || '')) {
      errors.phone = 'Телефон в формате 8(XXX)XXX-XX-XX';
    }
    if (!emailRegex.test(email || '')) {
      errors.email = 'Неверный формат email';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    const userCheck = await pool.query(
      'SELECT id FROM users WHERE login = $1 OR email = $2',
      [login, email]
    );
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Пользователь с таким логином или email уже существует' });
    }

    const hash = await bcrypt.hash(password, 10);

    const insertRes = await pool.query(
      `INSERT INTO users (login, password_hash, full_name, phone, email)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, login, role`,
      [login, hash, fullName, phone, email]
    );

    const user = insertRes.rows[0];

    const token = jwt.sign(
      { id: user.id, login: user.login, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(201).json({
      token,
      user: { id: user.id, login: user.login, role: user.role }
    });

  } catch (err) {
    console.error('Ошибка регистрации', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ message: 'Введите логин и пароль' });
    }

    const userRes = await pool.query('SELECT * FROM users WHERE login = $1', [login]);
    if (userRes.rows.length === 0) {
      return res.status(400).json({ message: 'Неверный логин или пароль' });
    }

    const user = userRes.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Неверный логин или пароль' });
    }

    const token = jwt.sign(
      { id: user.id, login: user.login, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        login: user.login,
        role: user.role,
        fullName: user.full_name
      }
    });

  } catch (err) {
    console.error('Ошибка логина', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;