import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCar } from '../api/cars.js';
import ApplicationForm from '../components/ApplicationForm.jsx';
import PageLoader from '../components/PageLoader.jsx';
import { formatMileage, formatPrice, STATUS_LABELS } from '../utils/format.js';
import { getUserErrorMessage } from '../utils/messages.js';

export default function CarDetailPage() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchCar(id)
      .then(setCar)
      .catch((err) => setError(getUserErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <PageLoader />;
  }

  if (error || !car) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-carvana-navy font-medium">
          {error || 'Автомобіль не знайдено'}
        </p>
        <Link to="/" className="text-carvana-blue mt-4 inline-block hover:underline">
          ← До каталогу
        </Link>
      </div>
    );
  }

  const mainImage = car.images?.[0]?.path;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/" className="text-carvana-blue text-sm hover:underline">
        ← Каталог
      </Link>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-xl overflow-hidden bg-slate-100 aspect-[4/3]">
          {mainImage ? (
            <img
              src={mainImage}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              Фото відсутнє
            </div>
          )}
        </div>

        <div>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              car.status === 'available'
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {STATUS_LABELS[car.status]}
          </span>
          <h1 className="text-3xl font-bold text-carvana-navy mt-2">
            {car.brand} {car.model}
          </h1>
          <p className="text-2xl font-bold text-carvana-blue mt-2">
            {formatPrice(car.price)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-carvana-gray">Рік</dt>
              <dd className="font-medium">{car.year}</dd>
            </div>
            <div>
              <dt className="text-carvana-gray">Пробіг</dt>
              <dd className="font-medium">{formatMileage(car.mileage)}</dd>
            </div>
            <div>
              <dt className="text-carvana-gray">Пальне</dt>
              <dd className="font-medium">{car.fuel}</dd>
            </div>
            <div>
              <dt className="text-carvana-gray">КПП</dt>
              <dd className="font-medium">{car.transmission}</dd>
            </div>
            <div>
              <dt className="text-carvana-gray">Колір</dt>
              <dd className="font-medium">{car.color}</dd>
            </div>
            {car.engine_volume && (
              <div>
                <dt className="text-carvana-gray">Об&apos;єм</dt>
                <dd className="font-medium">{car.engine_volume} л</dd>
              </div>
            )}
          </dl>

          {car.description && (
            <p className="mt-6 text-carvana-gray leading-relaxed">{car.description}</p>
          )}

          <ApplicationForm
            carId={car.id}
            carTitle={`${car.brand} ${car.model}`}
            disabled={car.status !== 'available'}
          />
        </div>
      </div>
    </div>
  );
}
