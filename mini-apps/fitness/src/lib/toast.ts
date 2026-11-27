/**
 * toast.ts — short confirmations at the bottom of the screen (spec §2.10):
 * "Added to compare", "Removed {name}" + Undo, "Compare cleared" + Undo.
 * One at a time; 4 s; ToastHost (App.js) renders it. For blocking errors use
 * the Dialog (lib/dialog) instead.
 */
import type { ToneName } from '../tokens';

export interface ToastOptions {
  text: string;
  tone?: ToneName;
  actionLabel?: string;
  onAction?: () => void;
}

type Listener = (t: (ToastOptions & { id: number }) | null) => void;
let current: (ToastOptions & { id: number }) | null = null;
let seq = 0;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l(current));

export const toast = {
  show(options: ToastOptions): void {
    seq += 1;
    current = { ...options, id: seq };
    emit();
  },
  hide(): void {
    current = null;
    emit();
  },
  subscribe(l: Listener): () => void {
    listeners.add(l);
    l(current);
    return () => {
      listeners.delete(l);
    };
  },
};
