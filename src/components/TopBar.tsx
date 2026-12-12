import type { ComponentChildren } from 'preact';
import { navigate } from '../lib/router';

interface Props {
  title: string;
  /** Adress som tillbaka-pilen leder till. */
  back?: string;
  children?: ComponentChildren;
}

export function TopBar({ title, back, children }: Props) {
  return (
    <header class="topbar">
      {back !== undefined && (
        <button class="back" aria-label="Tillbaka" onClick={() => navigate(back)}>
          ‹
        </button>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  );
}
