import { useEffect, useState } from 'react';
import { fetchBrands, fetchCars } from '../api/cars.js';
import CarCard from '../components/CarCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PageLoader from '../components/PageLoader.jsx';

const emptyFilters = {
  brand: '',
  search: '',
  price_min: '',
  price_max: '',
  year_min: '',
  year_max: '',
};

export default function CatalogPage() {
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBrands()
      .then(setBrands)
      .catch(() => setBrands([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchCars({ ...filters, page })
      .then((data) => {
        setCars(data.items);
        setPagination(data.pagination);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters, page]);

  function handleFilterChange(e) {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  }

  function resetFilters() {
    setFilters(emptyFilters);
    setPage(1);
  }

  return (
    <div>
      <section className="bg-gradient-to-r from-carvana-blue to-carvana-blue-dark text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold">Каталог автомобілів</h1>
          <p className="mt-2 text-white/90 max-w-xl">
            Перевірені автомобілі з актуальними цінами. Перегляд без реєстрації.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <form
          className="bg-white rounded-xl p-4 shadow-md border border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          onSubmit={(e) => e.preventDefault()}
        >
          <input
            type="text"
            name="search"
            placeholder="Марка або модель..."
            value={filters.search}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          />
          <select
            name="brand"
            value={filters.brand}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          >
            <option value="">Усі марки</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <input
            type="number"
            name="price_min"
            placeholder="Ціна від"
            value={filters.price_min}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          />
          <input
            type="number"
            name="price_max"
            placeholder="Ціна до"
            value={filters.price_max}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          />
          <input
            type="number"
            name="year_min"
            placeholder="Рік від"
            value={filters.year_min}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          />
          <input
            type="number"
            name="year_max"
            placeholder="Рік до"
            value={filters.year_max}
            onChange={handleFilterChange}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue"
          />
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm text-carvana-gray hover:text-carvana-blue border border-slate-200 rounded-lg py-2"
          >
            Скинути
          </button>
        </form>

        {loading && <PageLoader className="py-12" />}
        {error && (
          <p className="text-center py-12 text-red-600">
            Не вдалося завантажити каталог. Спробуйте оновити сторінку.
          </p>
        )}
        {!loading && !error && cars.length === 0 && (
          <EmptyState
            title="Автомобілів не знайдено"
            description="Змініть фільтри або скиньте параметри пошуку."
          />
        )}

        {!loading && !error && cars.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {cars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-carvana-mint"
                >
                  Назад
                </button>
                <span className="px-4 py-2 text-sm text-carvana-gray">
                  {page} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-carvana-mint"
                >
                  Далі
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
