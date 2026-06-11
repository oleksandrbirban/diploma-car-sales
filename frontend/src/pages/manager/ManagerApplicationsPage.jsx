import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../../components/EmptyState.jsx';
import PageLoader from '../../components/PageLoader.jsx';
import { fetchManagerApplications, updateApplication } from '../../api/manager.js';
import { getUserErrorMessage } from '../../utils/messages.js';

const STATUSES = [
  { value: '', label: 'Усі' },
  { value: 'new', label: 'Нова' },
  { value: 'in_progress', label: 'В обробці' },
  { value: 'completed', label: 'Завершена' },
  { value: 'rejected', label: 'Відхилена' },
];

function formatDate(iso) {
  return new Date(iso).toLocaleString('uk-UA');
}

export default function ManagerApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || '';
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  function load() {
    setLoading(true);
    fetchManagerApplications(statusFilter)
      .then(setItems)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [statusFilter]);

  function handleFilterChange(e) {
    const value = e.target.value;
    if (value) setSearchParams({ status: value });
    else setSearchParams({});
  }

  async function handleStatusChange(id, status) {
    setActionError('');
    try {
      const updated = await updateApplication(id, { status });
      setItems((prev) =>
        prev.map((app) => (app.id === id ? { ...app, ...updated } : app))
      );
    } catch (err) {
      setActionError(getUserErrorMessage(err));
      load();
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-carvana-navy">Заявки</h1>
      <p className="text-sm text-carvana-gray mt-1">Заявки клієнтів з каталогу</p>

      {actionError && <p className="mt-4 text-red-600 text-sm">{actionError}</p>}

      <div className="mt-4">
        <select
          value={statusFilter}
          onChange={handleFilterChange}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading && <PageLoader className="mt-6 py-8" />}

      {!loading && items.length === 0 && (
        <EmptyState
          title="Заявок поки немає"
          description="Нові заявки зʼявляться після оформлення на сайті."
        />
      )}

      {!loading && items.length > 0 && (
        <div className="mt-6 space-y-4">
          {items.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-xl p-4 shadow-md border border-slate-100"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-bold text-carvana-blue">{app.id}</span>
                  <span className="text-sm text-carvana-gray ml-2">
                    {formatDate(app.created_at)}
                  </span>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-carvana-mint text-carvana-navy">
                  {app.status_label}
                </span>
              </div>
              <p className="mt-2 font-medium">{app.car_title}</p>
              <p className="text-sm text-carvana-gray mt-1">
                {app.guest_name} · {app.phone} · {app.email}
              </p>
              {app.comment && (
                <p className="text-sm mt-2 italic">&quot;{app.comment}&quot;</p>
              )}
              <div className="mt-3">
                <label className="text-xs text-carvana-gray mr-2">Статус:</label>
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(app.id, e.target.value)}
                  className="border border-slate-200 rounded-lg px-2 py-1 text-sm"
                >
                  {STATUSES.filter((s) => s.value).map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
