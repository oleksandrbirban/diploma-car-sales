import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createCar,
  deleteCar,
  fetchManagerCar,
  updateCar,
  uploadPhotos,
} from '../../api/manager.js';
import { getUserErrorMessage } from '../../utils/messages.js';

const FORM_FIELDS = [
  { name: 'brand', label: 'Марка', placeholder: 'Toyota', required: true },
  { name: 'model', label: 'Модель', placeholder: 'Camry', required: true },
  { name: 'year', label: 'Рік випуску', placeholder: '2021', type: 'number', required: true },
  { name: 'price', label: 'Ціна (грн)', placeholder: '785000', type: 'number', required: true },
  { name: 'mileage', label: 'Пробіг (км)', placeholder: '42000', type: 'number', required: true },
  { name: 'color', label: 'Колір', placeholder: 'Сірий', required: true },
  {
    name: 'engine_volume',
    label: "Об'єм двигуна (л)",
    placeholder: '2.5',
  },
  { name: 'vin', label: 'VIN (необовʼязково)', placeholder: '17 символів, якщо є' },
];

const emptyCar = {
  brand: '',
  model: '',
  year: '',
  price: '',
  mileage: '',
  fuel: 'Бензин',
  transmission: 'Автомат',
  color: '',
  engine_volume: '',
  vin: '',
  description: '',
  status: 'available',
  imageUrl: '',
};

export default function ManagerCarFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyCar);
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    fetchManagerCar(id).then((car) => {
      setForm({
        brand: car.brand,
        model: car.model,
        year: String(car.year),
        price: String(car.price),
        mileage: String(car.mileage),
        fuel: car.fuel,
        transmission: car.transmission,
        color: car.color,
        engine_volume: car.engine_volume || '',
        vin: car.vin || '',
        description: car.description || '',
        status: car.status,
        imageUrl: '',
      });
      setExistingImages(car.images?.map((i) => i.path) || []);
    });
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      let images = [...existingImages];

      if (form.imageUrl.trim()) {
        images.push(form.imageUrl.trim());
      }

      if (files.length > 0) {
        const uploaded = await uploadPhotos(files);
        images = [...images, ...uploaded.paths];
      }

      images = images.slice(0, 5);

      const payload = {
        brand: form.brand,
        model: form.model,
        year: Number(form.year),
        price: Number(form.price),
        mileage: Number(form.mileage),
        fuel: form.fuel,
        transmission: form.transmission,
        color: form.color,
        engine_volume: form.engine_volume,
        vin: form.vin,
        description: form.description,
        status: form.status,
        images,
      };

      if (isEdit) {
        await updateCar(id, payload);
      } else {
        await createCar(payload);
      }

      navigate('/manager/cars');
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      else setError(getUserErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function removeExistingImage(url) {
    setExistingImages((prev) => prev.filter((u) => u !== url));
  }

  async function handleDelete() {
    const label = `${form.brand} ${form.model}`.trim() || 'цей автомобіль';
    if (
      !window.confirm(
        `Видалити «${label}» з бази?\n\nАвто, його фото та пов’язані заявки будуть видалені безповоротно.`
      )
    ) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      await deleteCar(id);
      navigate('/manager/cars');
    } catch (err) {
      setError(getUserErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div>
      <Link to="/manager/cars" className="text-carvana-blue text-sm hover:underline">
        ← До списку
      </Link>
      <h1 className="text-2xl font-bold text-carvana-navy mt-4">
        {isEdit ? 'Редагувати авто' : 'Нове авто'}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-6 bg-white rounded-xl p-6 shadow-md border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {FORM_FIELDS.map((field) => (
          <div key={field.name}>
            <label htmlFor={field.name} className="block text-sm font-medium mb-1">
              {field.label}
              {field.required && <span className="text-red-500"> *</span>}
            </label>
            <input
              id={field.name}
              name={field.name}
              type={field.type || 'text'}
              value={form[field.name]}
              onChange={handleChange}
              required={field.required}
              placeholder={field.placeholder}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none placeholder:text-slate-400"
            />
            {fieldErrors[field.name] && (
              <p className="text-red-600 text-xs mt-1">{fieldErrors[field.name]}</p>
            )}
          </div>
        ))}

        <div>
          <label htmlFor="fuel" className="block text-sm font-medium mb-1">
            Пальне <span className="text-red-500">*</span>
          </label>
          <select
            id="fuel"
            name="fuel"
            value={form.fuel}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option>Бензин</option>
            <option>Дизель</option>
            <option>Гібрид</option>
            <option>Електро</option>
          </select>
        </div>

        <div>
          <label htmlFor="transmission" className="block text-sm font-medium mb-1">
            КПП <span className="text-red-500">*</span>
          </label>
          <select
            id="transmission"
            name="transmission"
            value={form.transmission}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option>Автомат</option>
            <option>Механіка</option>
          </select>
        </div>

        {isEdit && (
          <div>
            <label htmlFor="status" className="block text-sm font-medium mb-1">
              Статус
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value="available">В наявності</option>
              <option value="sold">Продано</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium mb-1">
            Опис
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Короткий опис: комплектація, стан, особливості..."
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm placeholder:text-slate-400"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="imageUrl" className="block text-sm font-medium mb-1">
            URL фото (необов&apos;язково)
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
            placeholder="https://..."
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm placeholder:text-slate-400"
          />
          <p className="text-xs text-carvana-gray mt-1">
            Пряме посилання на зображення (JPG, PNG, WebP)
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="photos" className="block text-sm font-medium mb-1">
            Завантажити фото (до 5 шт.)
          </label>
          <input
            id="photos"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setFiles([...e.target.files])}
            className="text-sm w-full"
          />
          <p className="text-xs text-carvana-gray mt-1">
            JPG або PNG, можна обрати кілька файлів одразу
          </p>
        </div>

        {existingImages.length > 0 && (
          <div className="sm:col-span-2 flex gap-2 flex-wrap">
            {existingImages.map((url) => (
              <div key={url} className="relative">
                <img src={url} alt="" className="w-20 h-20 object-cover rounded" />
                <button
                  type="button"
                  onClick={() => removeExistingImage(url)}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="sm:col-span-2 text-red-600 text-sm">{error}</p>
        )}

        <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-lg bg-carvana-orange text-white font-semibold disabled:opacity-50"
          >
            {loading ? 'Збереження...' : 'Зберегти'}
          </button>
          {isEdit && (
            <button
              type="button"
              disabled={loading}
              onClick={handleDelete}
              className="px-6 py-3 rounded-lg border border-red-300 text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50"
            >
              Видалити з бази
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
