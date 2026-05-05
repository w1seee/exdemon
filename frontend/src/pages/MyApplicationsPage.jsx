import React, { useEffect, useState } from 'react';
import { getMyApplications, createReview } from '../api';

function MyApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    try {
      const data = await getMyApplications();
      setApps(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openReview(app) {
    if (app.status !== 'Обучение завершено') return;
    setReviewModal({
      appId: app.id,
      text: '',
      rating: 5
    });
  }

  function closeReview() {
    setReviewModal(null);
  }

  async function submitReview(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = await createReview({
        applicationId: reviewModal.appId,
        text: reviewModal.text,
        rating: Number(reviewModal.rating)
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || 'Ошибка отзыва');
        return;
      }
      setMessage('Отзыв сохранен');
      closeReview();
      load();
    } catch (err) {
      alert('Ошибка сети');
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Мои заявки</h2>
        {loading && <p>Загрузка...</p>}
        {message && <div className="success-text">{message}</div>}

        {!loading && apps.length === 0 && (
          <p>Заявок пока нет.</p>
        )}

        <div className="list">
          {apps.map(app => (
            <div key={app.id} className="list-item">
              <div className="list-main">
                <div className="list-title">{app.course_name}</div>
                <div className="list-sub">
                  Дата начала: {new Date(app.desired_start_date).toLocaleDateString()}
                </div>
                <div className="list-sub">
                  Способ оплаты: {app.payment_method === 'cash' ? 'Наличными' : 'Перевод по телефону'}
                </div>
                <div className="badge">
                  {app.status}
                </div>
              </div>

              {app.review_id ? (
                <div className="review-block">
                  <strong>Ваш отзыв:</strong>
                  <div>Оценка: {app.rating}</div>
                  <div>{app.review_text}</div>
                </div>
              ) : (
                app.status === 'Обучение завершено' && (
                  <button
                    className="btn btn-outline btn-small"
                    onClick={() => openReview(app)}
                  >
                    Оставить отзыв
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      </div>

      {reviewModal && (
        <div className="modal-backdrop" onClick={closeReview}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Отзыв о курсе</h3>
            <form onSubmit={submitReview}>
              <label className="form-label">
                Оценка (1-5)
                <select
                  value={reviewModal.rating}
                  onChange={e => setReviewModal({ ...reviewModal, rating: e.target.value })}
                  className="input"
                >
                  {[1, 2, 3, 4, 5].map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="form-label">
                Отзыв
                <textarea
                  className="input"
                  value={reviewModal.text}
                  onChange={e => setReviewModal({ ...reviewModal, text: e.target.value })}
                />
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={closeReview}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyApplicationsPage;