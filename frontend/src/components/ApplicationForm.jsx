import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createApplication } from '../api/applications.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getUserErrorMessage } from '../utils/messages.js';

const emptyForm = {
  guest_name: '',
  phone: '',
  email: '',
  comment: '',
};

export default function ApplicationForm({ carId, carTitle, disabled }) {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setSubmitError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (disabled) return;

    setLoading(true);
    setSubmitError('');
    setFieldErrors({});

    try {
      const payload = user
        ? { car_id: carId, comment: form.comment }
        : { car_id: carId, ...form };
      const result = await createApplication(payload);
      setSuccess(result.application);
      setForm(emptyForm);
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors);
      } else {
        setSubmitError(getUserErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="mt-8 p-6 rounded-xl bg-carvana-mint border border-carvana-blue/30">
        <h3 className="font-semibold text-carvana-navy text-lg">Заявку прийнято</h3>
        <p className="mt-2 text-sm text-carvana-gray">
          Номер заявки:{' '}
          <span className="font-bold text-carvana-blue">{success.id}</span>
        </p>
        <p className="text-sm text-carvana-gray mt-1">
          Авто: {success.car_title || carTitle}
        </p>
        <p className="text-sm text-carvana-gray mt-4">
          Менеджер зв&apos;яжеться з вами найближчим часом.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {user && (
            <Link
              to="/my-applications"
              className="text-sm text-carvana-blue hover:underline"
            >
              Переглянути мої заявки
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="text-sm text-carvana-blue hover:underline"
          >
            Подати ще одну заявку
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <h3 className="font-semibold text-lg text-carvana-navy">Залишити заявку</h3>
      {disabled && (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          Цей автомобіль уже продано. Заявки на нього не приймаються.
        </p>
      )}
      <p className="text-sm text-carvana-gray">
        {user
          ? `Ви подаєте заявку як ${user.full_name}. Контакти взято з профілю.`
          : 'Заповніть контакти — менеджер звʼяжеться з вами для уточнення деталей.'}
      </p>

      {!user && (
        <>
          <div>
            <label htmlFor="guest_name" className="block text-sm font-medium mb-1">
              ПІБ *
            </label>
            <input
              id="guest_name"
              name="guest_name"
              type="text"
              required
              disabled={disabled || loading}
              value={form.guest_name}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue disabled:opacity-50"
            />
            {fieldErrors.guest_name && (
              <p className="text-red-600 text-xs mt-1">{fieldErrors.guest_name}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium mb-1">
              Телефон *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder="+380..."
              disabled={disabled || loading}
              value={form.phone}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue disabled:opacity-50"
            />
            {fieldErrors.phone && (
              <p className="text-red-600 text-xs mt-1">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Електронна пошта *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              disabled={disabled || loading}
              value={form.email}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue disabled:opacity-50"
            />
            {fieldErrors.email && (
              <p className="text-red-600 text-xs mt-1">{fieldErrors.email}</p>
            )}
          </div>
        </>
      )}

      <div>
        <label htmlFor="comment" className="block text-sm font-medium mb-1">
          Коментар
        </label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          disabled={disabled || loading}
          value={form.comment}
          onChange={handleChange}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-carvana-blue disabled:opacity-50"
          placeholder="Питання або побажання (необов'язково)"
        />
      </div>

      {submitError && <p className="text-red-600 text-sm">{submitError}</p>}

      <button
        type="submit"
        disabled={disabled || loading}
        className="w-full px-8 py-3 rounded-lg bg-carvana-orange text-white font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {disabled
          ? 'Недоступно'
          : loading
            ? 'Надсилання...'
            : 'Надіслати заявку'}
      </button>
    </form>
  );
}
