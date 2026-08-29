import { AlertTriangle } from 'lucide-react';

interface MockTestConfirmationDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export default function MockTestConfirmationDialog({
  onConfirm,
  onCancel,
}: MockTestConfirmationDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-inset ring-amber-200">
            <AlertTriangle className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Finish Mock Test?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to submit your mock test? This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="vp-btn-secondary flex-1 justify-center"
          >
            Continue Test
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="vp-btn-primary flex-1 justify-center"
          >
            Finish Mock Test
          </button>
        </div>
      </div>
    </div>
  );
}
