import { Link } from 'react-router-dom';
import { formatMileage, formatPrice, STATUS_LABELS } from '../utils/format.js';

export default function CarCard({ car }) {
  const imageUrl = car.images?.[0]?.path;
  const isAvailable = car.status === 'available';

  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-slate-100">
      <Link to={`/cars/${car.id}`}>
        <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              Фото відсутнє
            </div>
          )}
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold text-lg text-carvana-navy">
              {car.brand} {car.model}
            </h2>
            <span
              className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                isAvailable
                  ? 'bg-green-100 text-green-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {STATUS_LABELS[car.status]}
            </span>
          </div>
          <p className="text-sm text-carvana-gray mt-1">
            {car.year} · {formatMileage(car.mileage)} · {car.fuel}
          </p>
          <p className="text-xl font-bold text-carvana-blue mt-2">
            {formatPrice(car.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
