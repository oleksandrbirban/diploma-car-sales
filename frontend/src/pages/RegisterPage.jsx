import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getUserErrorMessage } from '../utils/messages.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      await register(form);
      navigate('/my-applications');
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      else setError(getUserErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-carvana-navy">Реєстрація</h1>
      <p className="text-sm text-carvana-gray mt-1">Створіть акаунт для оформлення та відстеження заявок</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 bg-white p-6 rounded-xl shadow-md border border-slate-100">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium mb-1">
            ПІБ
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            value={form.full_name}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          {fieldErrors.full_name && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.full_name}</p>
          )}
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium mb-1">
            Телефон
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder="+380..."
            value={form.phone}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          {fieldErrors.phone && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.phone}</p>
          )}
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">
            Електронна пошта
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">
            Пароль
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-carvana-blue focus:outline-none"
          />
          <p className="text-xs text-carvana-gray mt-1">Не менше 6 символів</p>
          {fieldErrors.password && (
            <p className="text-red-600 text-xs mt-1">{fieldErrors.password}</p>
          )}
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-carvana-orange text-white font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Реєстрація...' : 'Зареєструватися'}
        </button>
      </form>
      <p className="mt-4 text-sm text-carvana-gray text-center">
        Вже є акаунт?{' '}
        <Link to="/login" className="text-carvana-blue hover:underline">
          Увійти
        </Link>
      </p>
    </div>
  );
}
