import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import PageLoader from '../components/PageLoader.jsx';
import { fetchMyApplications } from '../api/applications.js';

const STATUS_STYLES = {
  new: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-800',
  completed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

function formatDate(iso) {
  return new Date(iso).toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MyApplicationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyApplications()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-carvana-navy">Мої заявки</h1>
      <p className="text-sm text-carvana-gray mt-1">Статуси оновлюються після обробки менеджером</p>

      {loading && <PageLoader className="mt-8" />}
      {error && (
        <p className="mt-8 text-center text-red-600">
          Не вдалося завантажити заявки. Спробуйте пізніше.
        </p>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="У вас ще немає заявок"
          description="Оберіть автомобіль у каталозі та оформіть заявку."
          action={
            <Link to="/" className="text-carvana-blue hover:underline text-sm">
              Перейти до каталогу
            </Link>
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-md">
          <table className="w-full text-sm">
            <thead className="bg-carvana-mint">
              <tr>
                <th className="px-4 py-3 font-semibold text-center">№</th>
                <th className="px-4 py-3 font-semibold text-center">Дата</th>
                <th className="px-4 py-3 font-semibold text-center">Авто</th>
                <th className="px-4 py-3 font-semibold text-center">Статус</th>
              </tr>
            </thead>
            <tbody>
              {items.map((app) => (
                <tr key={app.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-carvana-blue text-center">
                    {app.id}
                  </td>
                  <td className="px-4 py-3 text-carvana-gray text-center">
                    {formatDate(app.created_at)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link
                      to={`/cars/${app.car_id}`}
                      className="text-carvana-navy hover:text-carvana-blue"
                    >
                      {app.car_title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-block text-xs px-2 py-1 rounded-full ${
                        STATUS_STYLES[app.status] || 'bg-slate-100'
                      }`}
                    >
                      {app.status_label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
