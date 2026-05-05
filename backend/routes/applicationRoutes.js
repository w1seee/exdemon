const express = require('express');
const pool = require('../db');
const { authRequired } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/my', authRequired, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT a.id,
              a.desired_start_date,
              a.payment_method,
              a.status,
              a.created_at,
              c.name AS course_name,
              r.id AS review_id,
              r.rating,
              r.text AS review_text
       FROM applications a
       JOIN courses c ON c.id = a.course_id
       LEFT JOIN reviews r ON r.application_id = a.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка получения заявок', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

router.post('/', authRequired, async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId, desiredDate, paymentMethod } = req.body;

    if (!courseId || !desiredDate || !paymentMethod) {
      return res.status(400).json({ message: 'Заполните все поля' });
    }

    if (!['cash', 'phone'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Неверный способ оплаты' });
    }

    const parts = desiredDate.split('.');
    if (parts.length !== 3) {
      return res.status(400).json({ message: 'Дата в формате ДД.ММ.ГГГГ' });
    }
    const [dd, mm, yyyy] = parts;
    const isoStr = `${yyyy}-${mm}-${dd}`;

    await pool.query(
      `INSERT INTO applications (user_id, course_id, desired_start_date, payment_method)
       VALUES ($1, $2, $3, $4)`,
      [userId, courseId, isoStr, paymentMethod]
    );

    res.status(201).json({ message: 'Заявка создана' });
  } catch (err) {
    console.error('Ошибка создания заявки', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

router.get('/courses', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name FROM courses WHERE is_active = true ORDER BY id'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка получения курсов', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;