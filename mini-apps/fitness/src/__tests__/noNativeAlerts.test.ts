/** Spec §2.1: one in-app Dialog replaces every native Alert. */
import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '..');

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : files(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

test('no Alert.alert and no Alert import from react-native', () => {
  const hits = files(ROOT).filter((f) => {
    const code = fs.readFileSync(f, 'utf8');
    return /Alert\.alert\(/.test(code) || /import\s*\{[^}]*\bAlert\b[^}]*\}\s*from\s*'react-native'/.test(code);
  });
  expect(hits.map((f) => path.relative(ROOT, f))).toEqual([]);
});
