const express = require('express');
const pool = require('../db');
const { authRequired, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/applications', authRequired, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 5 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = '';
    const queryParams = [];

    if (status && status !== 'all') {
      queryParams.push(status);
      whereClause = `WHERE a.status = $${queryParams.length}`;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) as total
       FROM applications a
       ${whereClause}`,
      queryParams
    );
    const total = Number(countResult.rows[0].total);

    queryParams.push(Number(limit), offset);
    const limitIndex = queryParams.length - 1;
    const offsetIndex = queryParams.length;

    const appsResult = await pool.query(
      `SELECT a.id,
              a.desired_start_date,
              a.payment_method,
              a.status,
              a.created_at,
              u.full_name,
              u.phone,
              u.email,
              c.name AS course_name
       FROM applications a
       JOIN users u ON u.id = a.user_id
       JOIN courses c ON c.id = a.course_id
       ${whereClause}
       ORDER BY a.created_at DESC
       LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
      queryParams
    );

    res.json({
      total,
      page: Number(page),
      limit: Number(limit),
      items: appsResult.rows
    });

  } catch (err) {
    console.error('Ошибка получения заявок админом', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

router.patch('/applications/:id/status', authRequired, adminOnly, async (req, res) => {
  try {
    const appId = req.params.id;
    const { status } = req.body;

    const allowed = ['Новая', 'Идет обучение', 'Обучение завершено'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Неверный статус' });
    }

    await pool.query(
      'UPDATE applications SET status = $1 WHERE id = $2',
      [status, appId]
    );

    res.json({ message: 'Статус обновлен' });
  } catch (err) {
    console.error('Ошибка смены статуса', err);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;