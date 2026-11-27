/**
 * dialog.ts — the one way the app shows a confirm / alert / error / success
 * message (spec §2.1, P1-09). Replaces native `Alert.alert`.
 *
 *   dialog.show({ type: 'dual', title, body, primaryLabel, onPrimary, ... })
 *
 * Works from hooks and plain code (useClickOut, gates). `DialogHost`
 * (mounted once in App.js) renders whatever is showing. One dialog at a
 * time: showing a new one replaces the current one.
 */
import type { ReactNode } from 'react';

export type DialogType = 'single' | 'dual' | 'destructive';
export type DialogMedia = 'alert' | 'connection' | 'error' | 'success' | 'empty';

export interface DialogOptions {
  type: DialogType;
  title: string;
  body?: string;
  /** 64 dp art above the title; omit for text only. */
  media?: DialogMedia;
  /** Extra content between the body and the buttons (e.g. tip rows). */
  content?: ReactNode;
  primaryLabel: string;
  onPrimary?: () => void;
  /** Required for 'dual' and 'destructive'. */
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Scrim tap and Android Back close it (= secondary). Default true. */
  dismissible?: boolean;
  /** Warning for errors, light otherwise. Default from the media. */
  haptic?: 'warning' | 'light' | 'success' | 'none';
}

type Listener = (current: DialogOptions | null) => void;

let current: DialogOptions | null = null;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l(current));
}

export const dialog = {
  show(options: DialogOptions): void {
    current = options;
    emit();
  },
  hide(): void {
    current = null;
    emit();
  },
  /** For DialogHost. */
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    listener(current);
    return () => {
      listeners.delete(listener);
    };
  },
  /** For tests. */
  current(): DialogOptions | null {
    return current;
  },
};
