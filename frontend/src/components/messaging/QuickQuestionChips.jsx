/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Các gợi ý câu hỏi nhanh theo ngữ cảnh phòng đính kèm (chỉ chèn vào ô nhập, không tự động gửi).
 */
import { Sparkles } from 'lucide-react';
import { buildRoomQuickQuestions } from './room-inquiry-helpers.js';

export default function QuickQuestionChips({ roomCard, onSelect, disabled = false }) {
  const questions = buildRoomQuickQuestions(roomCard);
  if (!questions.length) return null;

  return (
    <div className="ric-quick-chips" role="group" aria-label="Gợi ý câu hỏi nhanh">
      <span className="ric-quick-label" aria-hidden="true">
        <Sparkles size={12} />
        Gợi ý nhanh:
      </span>
      {questions.map(question => (
        <button
          key={question}
          type="button"
          className="ric-quick-chip"
          disabled={disabled}
          onClick={() => onSelect?.(question)}
        >
          {question}
        </button>
      ))}
    </div>
  );
}
