import React, { useEffect, useState } from 'react';
import { Braces, Check, X } from 'lucide-react';

interface JsonImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyJson: (jsonText: string) => { ok: boolean; error?: string };
}

const SAMPLE_JSON = `{
  "apps": 7,
  "prompts": 34,
  "tokens": "1.4M"
}`;

export const JsonImportModal: React.FC<JsonImportModalProps> = ({
  isOpen,
  onClose,
  onApplyJson,
}) => {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyJson(jsonText);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'JSON inválido.');
      return;
    }
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="json-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-stone-200 bg-[#FAF9F5] p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#182C4B] text-white">
              <Braces className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="json-modal-title"
                className="text-base font-bold text-stone-900"
              >
                Cargar mis estadísticas
              </h2>
              <p className="text-xs text-stone-500">
                Pega un objeto JSON para rellenar los números y bloques del pasaporte.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de estadísticas"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="json-stats-textarea"
                className="text-xs font-semibold text-stone-700"
              >
                Datos en formato JSON
              </label>
              <button
                type="button"
                onClick={() => {
                  setJsonText(SAMPLE_JSON);
                  setErrorMsg(null);
                }}
                className="text-[11px] font-semibold text-[#182C4B] hover:underline"
              >
                Usar ejemplo
              </button>
            </div>
            <textarea
              id="json-stats-textarea"
              rows={6}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              spellCheck={false}
              placeholder='{"apps": 7, "prompts": 34, "tokens": "1.4M"}'
              className="w-full rounded-xl border border-stone-300 bg-white p-3 font-mono text-xs leading-relaxed text-stone-900 focus:border-[#182C4B] focus:outline-none"
            />
          </div>

          <p className="text-[11px] leading-relaxed text-stone-500">
            Las primeras 2 métricas rellenan los números gigantes de la Hoja 2 y Hoja 3; la tercera rellena el bloque destacado de la Hoja 4. También admite <span className="font-mono">name</span>, <span className="font-mono">year</span> y <span className="font-mono">city</span>.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#182C4B] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#223E69]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Aplicar estadísticas</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
