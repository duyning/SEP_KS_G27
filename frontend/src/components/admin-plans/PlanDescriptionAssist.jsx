import { useEffect, useRef, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { request } from '../../services/auth.js';
import '../../styles/property-writing.css';

export default function PlanDescriptionAssist({
  facts, validationMessage, hasDescription, disabled, onApply,
}) {
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');
  const pending = useRef(null);
  const button = useRef(null);

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  async function generate() {
    if (disabled || pending.current) return;
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    setSuggestion('');

    try {
      const result = await request('/host-plans/description', {
        basePath: '/api/admin', method: 'POST', body: facts, signal: controller.signal,
      });
      if (pending.current !== controller) return;
      const description = typeof result?.description === 'string' ? result.description.trim() : '';
      if (!description || description.length > 1000) {
        setError('AI trả về mô tả chưa hợp lệ. Vui lòng thử lại.');
        return;
      }
      setSuggestion(description);
    } catch (cause) {
      if (pending.current === controller) {
        setError(cause.message || 'Chưa thể tạo mô tả. Vui lòng thử lại.');
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <div className="property-writing">
      <div>
        <button
          ref={button} type="button" className="ahp-btn ahp-btn-secondary"
          onClick={generate} disabled={disabled || busy}
        >
          {busy ? <Loader2 size={15} className="ahp-spin" aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
          {busy ? 'AI đang viết…' : 'Tạo mô tả bằng AI'}
        </button>
      </div>
      {busy && <small role="status">Đang tạo gợi ý mô tả…</small>}
      {error && <p className="ahp-field-error" role="alert">{error}</p>}
      {suggestion && !disabled && (
        <section className="property-writing-preview" aria-label="Gợi ý mô tả gói">
          <strong role="status">Gợi ý từ AI</strong>
          <p>{suggestion}</p>
          {hasDescription && <small>Dùng gợi ý sẽ thay mô tả đang nhập.</small>}
          <div>
            <button type="button" className="ahp-btn ahp-btn-primary" onClick={() => {
              onApply(suggestion);
              setSuggestion('');
            }}>Dùng mô tả này</button>
            <button type="button" className="ahp-btn ahp-btn-secondary" onClick={() => {
              setSuggestion('');
              button.current?.focus();
            }}>Bỏ gợi ý</button>
          </div>
        </section>
      )}
    </div>
  );
}
