export function formatPrice(value) {
  return new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMileage(km) {
  return `${new Intl.NumberFormat('uk-UA').format(km)} км`;
}

export const STATUS_LABELS = {
  available: 'В наявності',
  sold: 'Продано',
};
