import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './TaskRow.css';

interface TaskRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  editable?: boolean;
  onEditLabel?: (newLabel: string) => void;
  onRemove?: () => void;
}

export function TaskRow({ label, checked, onToggle, disabled, editable, onEditLabel, onRemove }: TaskRowProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(label);

  useEffect(() => {
    setDraft(label);
  }, [label]);

  if (editing) {
    return (
      <div className="task-row task-row--editing">
        <input
          className="task-row__edit-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus
        />
        <button
          type="button"
          className="task-row__icon-btn"
          onClick={() => {
            onEditLabel?.(draft);
            setEditing(false);
          }}
          aria-label={t('common.save')}
        >
          ✓
        </button>
        <button
          type="button"
          className="task-row__icon-btn"
          onClick={() => {
            setDraft(label);
            setEditing(false);
          }}
          aria-label={t('common.cancel')}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <label className={`task-row ${checked ? 'task-row--checked' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="task-row__input"
      />
      <span className="task-row__box" aria-hidden="true">
        <svg viewBox="0 0 16 16" className="task-row__check">
          <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="task-row__label">{label}</span>
      {editable && (
        <span className="task-row__actions">
          <button
            type="button"
            className="task-row__icon-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setEditing(true);
            }}
            aria-label={t('common.edit')}
          >
            ✎
          </button>
          <button
            type="button"
            className="task-row__icon-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove?.();
            }}
            aria-label={t('common.remove')}
          >
            ×
          </button>
        </span>
      )}
    </label>
  );
}
