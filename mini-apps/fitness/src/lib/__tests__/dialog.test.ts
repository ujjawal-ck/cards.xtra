import { dialog } from '../dialog';

test('one dialog at a time; subscribers see show and hide', () => {
  const seen: (string | null)[] = [];
  const off = dialog.subscribe((d) => seen.push(d?.title ?? null));
  dialog.show({ type: 'single', title: 'A', primaryLabel: 'Got it' });
  dialog.show({ type: 'dual', title: 'B', primaryLabel: 'Try again', secondaryLabel: 'Not now' });
  dialog.hide();
  off();
  dialog.show({ type: 'single', title: 'C', primaryLabel: 'Got it' });
  expect(seen).toEqual([null, 'A', 'B', null]);
  dialog.hide();
});
