import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_OPTIONS, Habit, HabitCategory, LIMITS } from '../types';
import { HabitFormInput } from '../hooks/useDaybookData';

interface HabitModalProps {
  open: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSubmit: (input: HabitFormInput, editingId?: string) => Promise<void>;
}

export function HabitModal({ open, editingHabit, onClose, onSubmit }: HabitModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HabitCategory>('mind');
  const [mode, setMode] = useState<'check' | 'count'>('check');
  const [targetCount, setTargetCount] = useState(1);
  const [unit, setUnit] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      if (editingHabit.targetCount > 1) {
        setMode('count');
        setTargetCount(editingHabit.targetCount);
        setUnit(editingHabit.unit);
      } else {
        setMode('check');
        setTargetCount(1);
        setUnit('');
      }
    } else {
      setName('');
      setCategory('mind');
      setMode('check');
      setTargetCount(4);
      setUnit('glasses');
    }
  }, [open, editingHabit]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          category,
          targetCount: mode === 'count' ? Math.max(2, Math.min(LIMITS.HABIT_TARGET_MAX, targetCount)) : 1,
          unit: mode === 'count' ? unit.trim() : '',
        },
        editingHabit?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-db-paper border-t sm:border border-db-hairline rounded-t-3xl sm:rounded-db-card pb-safe animate-sheet-up sm:animate-dialog-in overflow-hidden"
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-db-hairline" />
        </div>

        <form onSubmit={handleSave} className="p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <h2 id="habit-modal-title" className="font-display text-xl font-medium text-db-ink">
              {editingHabit ? 'Edit habit' : 'New daily habit'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-db-control text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="habit-name" className="text-sm font-medium text-db-ink">
              What would you like to keep track of?
            </label>
            <input
              id="habit-name"
              type="text"
              required
              maxLength={LIMITS.HABIT_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning walk, Drink water, Read 10 pages"
              autoFocus
              className="w-full min-h-[46px] px-4 rounded-db-control bg-db-canvas border border-db-hairline text-sm text-db-ink placeholder:text-db-muted/65 focus:outline-none focus:ring-2 focus:ring-db-accent/35"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-db-ink">Area</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`min-h-[38px] px-3.5 rounded-db-control text-xs font-medium transition-colors whitespace-nowrap ${
                    category === cat.value
                      ? 'bg-db-accent text-db-accent-ink'
                      : 'bg-db-canvas text-db-muted hover:text-db-ink'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-db-ink">Tracking style</span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-db-control bg-db-canvas">
              <button
                type="button"
                onClick={() => setMode('check')}
                className={`min-h-[38px] rounded-[calc(var(--db-radius-control)-4px)] text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'check' ? 'bg-db-paper text-db-ink' : 'text-db-muted'
                }`}
              >
                Simple check-off
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('count');
                  if (targetCount < 2) setTargetCount(4);
                }}
                className={`min-h-[38px] rounded-[calc(var(--db-radius-control)-4px)] text-xs font-medium transition-colors whitespace-nowrap ${
                  mode === 'count' ? 'bg-db-paper text-db-ink' : 'text-db-muted'
                }`}
              >
                Daily counter
              </button>
            </div>
          </div>

          {mode === 'count' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="habit-target" className="text-xs font-medium text-db-muted">
                  Daily goal
                </label>
                <input
                  id="habit-target"
                  type="number"
                  min={2}
                  max={LIMITS.HABIT_TARGET_MAX}
                  value={targetCount}
                  onChange={(e) => setTargetCount(Number(e.target.value) || 2)}
                  className="w-full min-h-[44px] px-3.5 rounded-db-control bg-db-canvas border border-db-hairline text-sm tabular-nums text-db-ink focus:outline-none focus:ring-2 focus:ring-db-accent/35"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="habit-unit" className="text-xs font-medium text-db-muted">
                  Unit (optional)
                </label>
                <input
                  id="habit-unit"
                  type="text"
                  maxLength={LIMITS.HABIT_UNIT_MAX}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="glasses, mins"
                  className="w-full min-h-[44px] px-3.5 rounded-db-control bg-db-canvas border border-db-hairline text-sm text-db-ink placeholder:text-db-muted/60 focus:outline-none focus:ring-2 focus:ring-db-accent/35"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-db-control text-sm font-medium text-db-muted hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || submitting}
              className="min-h-[44px] px-5 rounded-db-control bg-db-accent text-db-accent-ink text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingHabit ? 'Save changes' : 'Add habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
