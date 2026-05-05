const express = require('express');
const pool = require('../db');
const { authRequired } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authRequired, async (req, res) => {
  try {
    const userId = req.user.id;
    const { applicationId, rating, text } = req.body;

    if (!applicationId || !rating || !text) {
      return res.status(400).json({ message: 'Заполните все поля отзыва' });
    }

    const appRes = await pool.query(
      `SELECT status FROM applications
       WHERE id = $1 AND user_id = $2`,
      [applicationId, userId]
    );
    if (appRes.rows.length === 0) {
      return res.status(403).json({ message: 'Нет доступа к этой заявке' });
    }

    const app = appRes.rows[0];
    if (app.status !== 'Обучение завершено') {
      return res.status(400).json({ message: 'Отзыв можно оставить только после завершения обучения' });
    }

    const revCheck = await pool.query(
      'SELECT id FROM reviews WHERE application_id = $1',
      [applicationId]
    );
    if (revCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Отзыв по этой заявке уже есть' });
    }

    await pool.query(
      `INSERT INTO reviews (application_id, user_id, rating, text)
       VALUES ($1, $2, $3, $4)`,
      [applicationId, userId, rating, text]
    );

    res.status(201).json({ message: 'Отзыв сохранен' });
  } catch (err) {
    console.error('Ошибка отзыва', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;