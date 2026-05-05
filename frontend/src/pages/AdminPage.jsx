import React, { useEffect, useState } from 'react';
import { getAdminApplications, updateApplicationStatus } from '../api';

function AdminPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [appsData, setAppsData] = useState({ items: [], total: 0, limit: 5 });
  const [info, setInfo] = useState('');

  async function load() {
    try {
      const data = await getAdminApplications({
        status: statusFilter,
        page,
        limit: 5
      });
      setAppsData(data);
    } catch (err) {
      console.error('Ошибка загрузки заявок:', err);
      setAppsData({ items: [], total: 0, limit: 5 });
    }
  }

  useEffect(() => {
    load();
  }, [statusFilter, page]);

  async function changeStatus(id, newStatus) {
    const res = await updateApplicationStatus(id, newStatus);
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || 'Ошибка смены статуса');
      return;
    }
    setInfo('Статус заявки обновлен');
    setTimeout(() => setInfo(''), 2000);
    load();
  }

  const totalPages = Math.ceil(appsData.total / appsData.limit) || 1;

  return (
    <div className="page">
      <div className="card">
        <h2>Панель администратора</h2>
        <div className="admin-filters">
          <select
            value={statusFilter}
            onChange={e => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="input"
          >
            <option value="all">Все статусы</option>
            <option value="Новая">Новая</option>
            <option value="Идет обучение">Идет обучение</option>
            <option value="Обучение завершено">Обучение завершено</option>
          </select>
          {info && <div className="toast">{info}</div>}
        </div>

        <div className="list">
          {appsData.items.map(app => (
            <div key={app.id} className="list-item admin-item">
              <div>
                <div className="list-title">{app.course_name}</div>
                <div className="list-sub">
                  ФИО: {app.full_name}
                </div>
                <div className="list-sub">
                  Телефон: {app.phone}, Email: {app.email}
                </div>
                <div className="list-sub">
                  Дата начала: {new Date(app.desired_start_date).toLocaleDateString()}
                </div>
                <div className="list-sub">
                  Оплата: {app.payment_method === 'cash' ? 'Наличными' : 'Перевод по телефону'}
                </div>
              </div>
              <div className="admin-status-block">
                <span>Статус:</span>
                <select
                  defaultValue={app.status}
                  onChange={(e) => changeStatus(app.id, e.target.value)}
                  className="input"
                >
                  <option value="Новая">Новая</option>
                  <option value="Идет обучение">Идет обучение</option>
                  <option value="Обучение завершено">Обучение завершено</option>
                </select>
              </div>
            </div>
          ))}

          {appsData.items.length === 0 && <p>Нет заявок.</p>}
        </div>

        <div className="pagination">
          <button
            className="btn btn-small"
            disabled={page <= 1}
            onClick={() => setPage(p => p - 1)}
          >
            Назад
          </button>
          <span>Страница {page} из {totalPages}</span>
          <button
            className="btn btn-small"
            disabled={page >= totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            Вперед
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminPage;