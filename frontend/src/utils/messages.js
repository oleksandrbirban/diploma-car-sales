const GENERIC_ERROR = 'Сталася помилка. Спробуйте ще раз.';

/** User-facing message from API error; hides raw HTTP status codes. */
export function getUserErrorMessage(err, fallback = GENERIC_ERROR) {
  if (!err?.message) return fallback;
  if (/^Помилка \d{3}$/.test(err.message)) return fallback;
  return err.message;
}

export { GENERIC_ERROR };
