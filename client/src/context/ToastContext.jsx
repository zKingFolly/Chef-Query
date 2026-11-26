import { createContext, useCallback, useContext, useState } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

const ToastContext = createContext(null);
let nextId = 0;

/** Small toasts for action feedback ("Saved to Favourites"). Announced politely. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, { tone = 'success' } = {}) => {
    nextId += 1;
    const id = nextId;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-60 flex flex-col items-center gap-2 px-4 md:bottom-6 print:hidden"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'error' ? CircleAlert : CircleCheck;
          return (
            <div
              key={toast.id}
              className="toast-in pointer-events-auto flex max-w-md items-center gap-2.5 rounded-field border border-line bg-surface-2 px-4 py-3 text-sm font-medium text-ink shadow-xl shadow-black/30"
            >
              <Icon
                className={`size-4 shrink-0 ${toast.tone === 'error' ? 'text-danger' : 'text-success'}`}
                aria-hidden="true"
              />
              {toast.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
