export default function PageLoader({ className = 'py-16' }) {
  return (
    <p className={`text-center text-carvana-gray ${className}`} role="status">
      Завантаження…
    </p>
  );
}
