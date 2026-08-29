import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import ListeningResults from '../components/ListeningResults';
import type { ListeningResult } from '../types/listening';

export default function ListeningResultsPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<ListeningResult | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem('vp:listening:result');
    if (!raw) {
      setError(true);
      return;
    }
    try {
      const parsed: ListeningResult = JSON.parse(raw);
      setResult(parsed);
    } catch {
      setError(true);
    }
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="vp-container py-14">
          <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
              <AlertTriangle className="h-7 w-7 text-rose-600" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-rose-900">
              No results found
            </h2>
            <p className="mt-2 text-sm text-rose-700">
              Complete the listening test first to view your results.
            </p>
            <button
              type="button"
              onClick={() => navigate('/practice/listening')}
              className="mt-5 inline-flex items-center gap-1 rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-500"
            >
              Start Listening Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return <ListeningResults result={result} />;
}
