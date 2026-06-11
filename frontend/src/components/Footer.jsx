import { FOOTER_TEXT, SITE_NAME } from '../constants/site.js';

export default function Footer() {
  return (
    <footer className="bg-carvana-navy text-white/80 text-sm py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-4 text-center space-y-1">
        <p className="font-medium text-white">{SITE_NAME}</p>
        <p>{FOOTER_TEXT}</p>
      </div>
    </footer>
  );
}
