import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboard } from '../../api/manager.js';
import PageLoader from '../../components/PageLoader.jsx';

export default function ManagerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <PageLoader className="py-8" />;
  }

  const cards = [
    { label: 'Авто в наявності', value: stats?.cars_available, to: '/manager/cars' },
    {
      label: 'Нові заявки сьогодні',
      value: stats?.applications_new_today,
      to: '/manager/applications?status=new',
    },
    {
      label: 'Заявки в обробці',
      value: stats?.applications_in_progress,
      to: '/manager/applications?status=in_progress',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-carvana-navy">Дашборд</h1>
      <p className="text-sm text-carvana-gray mt-1">Огляд каталогу та заявок</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="bg-white rounded-xl p-6 shadow-md border border-slate-100 hover:border-carvana-blue transition-colors"
          >
            <p className="text-sm text-carvana-gray">{card.label}</p>
            <p className="text-3xl font-bold text-carvana-blue mt-2">{card.value ?? 0}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
