import { useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface ScreenshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FIGURES = [
  {
    id: 'fig-1',
    title: 'Figure 1: Main Window — Expense List & Summary Dashboard',
    src: '/screenshots/figure-1-main-dashboard.png',
    filename: 'figure-1-main-dashboard.png',
  },
  {
    id: 'fig-2',
    title: 'Figure 2: Add / Edit Expense Form',
    src: '/screenshots/figure-2-add-edit-form.png',
    filename: 'figure-2-add-edit-form.png',
  },
  {
    id: 'fig-3',
    title: 'Figure 3: Filtered View by Category and Month',
    src: '/screenshots/figure-3-filtered-view.png',
    filename: 'figure-3-filtered-view.png',
  },
];

export function ScreenshotsModal({ isOpen, onClose }: ScreenshotsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="screenshots-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="screenshots-modal-title" className="text-base font-semibold text-slate-900">
              Project Report Screenshots
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Preview and download the 3 main application views as PNG images
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screenshots viewer"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto bg-slate-50 p-6">
          {FIGURES.map((fig) => (
            <div
              key={fig.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-900">{fig.title}</h3>
                <a
                  href={fig.src}
                  download={fig.filename}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PNG</span>
                </a>
              </div>
              <img
                src={fig.src}
                alt={fig.title}
                className="block w-full h-auto"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
