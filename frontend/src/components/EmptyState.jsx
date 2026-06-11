export default function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-12 px-4">
      {title && <p className="text-carvana-navy font-medium">{title}</p>}
      {description && (
        <p className="text-carvana-gray text-sm mt-2 max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
