import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';

interface Props {
  title?: string;
  onClose: () => void;
  /** Fyller nästan hela skärmen, för listor. */
  full?: boolean;
  headerExtra?: ComponentChildren;
  children: ComponentChildren;
}

/** Ett ark som glider upp nerifrån. Stängs med Stäng eller tryck utanför. */
export function Sheet({ title, onClose, full, headerExtra, children }: Props) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      class="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div class={`sheet${full ? ' full' : ''}`} role="dialog" aria-label={title}>
        {!full && <div class="grip" />}
        <div class="sheet-head">
          <h2>{title}</h2>
          {headerExtra}
          <button class="btn btn-ghost" style="min-height:40px;padding:0 6px" onClick={onClose}>
            Stäng
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
