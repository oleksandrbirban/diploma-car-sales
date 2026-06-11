import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteCar, fetchManagerCars, updateCarStatus } from '../../api/manager.js';
import EmptyState from '../../components/EmptyState.jsx';
import PageLoader from '../../components/PageLoader.jsx';
import { getUserErrorMessage } from '../../utils/messages.js';
import { formatPrice, STATUS_LABELS } from '../../utils/format.js';

export default function ManagerCarsPage() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  function load() {
    setLoading(true);
    fetchManagerCars()
      .then(setCars)
      .catch((err) => setError(getUserErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(car) {
    const label = `${car.brand} ${car.model}`;
    if (
      !window.confirm(
        `Видалити «${label}» з бази?\n\nАвто, його фото та пов’язані заявки будуть видалені безповоротно.`
      )
    ) {
      return;
    }
    setActionError('');
    try {
      await deleteCar(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
    } catch (err) {
      setActionError(getUserErrorMessage(err));
    }
  }

  async function handleStatusChange(id, newStatus) {
    setActionError('');
    try {
      await updateCarStatus(id, newStatus);
      setCars((prev) =>
        prev.map((car) => (car.id === id ? { ...car, status: newStatus } : car))
      );
    } catch (err) {
      setActionError(getUserErrorMessage(err));
      load();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-carvana-navy">Автомобілі</h1>
          <p className="text-sm text-carvana-gray mt-1">Каталог для публікації на сайті</p>
        </div>
        <Link
          to="/manager/cars/new"
          className="px-4 py-2 rounded-lg bg-carvana-blue text-white text-sm font-semibold hover:bg-carvana-blue-dark"
        >
          + Додати авто
        </Link>
      </div>

      {loading && <PageLoader className="mt-6 py-8" />}
      {error && (
        <p className="mt-6 text-red-600 text-sm">
          Не вдалося завантажити список. Спробуйте оновити сторінку.
        </p>
      )}
      {actionError && <p className="mt-4 text-red-600 text-sm">{actionError}</p>}

      {!loading && !error && cars.length === 0 && (
        <EmptyState
          title="Автомобілів ще немає"
          description="Додайте перше авто — воно зʼявиться в публічному каталозі."
        />
      )}

      {!loading && !error && cars.length > 0 && (
        <div className="mt-6 overflow-x-auto bg-white rounded-xl shadow-md border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-carvana-mint">
              <tr>
                <th className="px-4 py-3 text-center">Авто</th>
                <th className="px-4 py-3 text-center">Рік</th>
                <th className="px-4 py-3 text-center">Ціна</th>
                <th className="px-4 py-3 text-center">Статус</th>
                <th className="px-4 py-3 text-center">Дії</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-center">
                    {car.brand} {car.model}
                  </td>
                  <td className="px-4 py-3 text-center">{car.year}</td>
                  <td className="px-4 py-3 text-center">{formatPrice(car.price)}</td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={car.status}
                      onChange={(e) => handleStatusChange(car.id, e.target.value)}
                      className={`text-xs px-2 py-1.5 rounded-lg border border-slate-200 cursor-pointer ${
                        car.status === 'available'
                          ? 'bg-green-50 text-green-800'
                          : 'bg-slate-50 text-slate-700'
                      }`}
                    >
                      <option value="available">{STATUS_LABELS.available}</option>
                      <option value="sold">{STATUS_LABELS.sold}</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <Link
                        to={`/manager/cars/${car.id}/edit`}
                        className="text-carvana-blue hover:underline"
                      >
                        Редагувати
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(car)}
                        className="text-red-600 hover:underline"
                      >
                        Видалити
                      </button>
                    </div>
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
