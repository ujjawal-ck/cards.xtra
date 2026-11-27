/**
 * No sample data in anything a user can reach (CLAUDE.md, PM review P1-19).
 * Scans every shipped component and screen for strings that came from the
 * Cards.xtra Figma samples (credit cards, other stores, demo dates).
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '..');
const DIRS = ['atoms', 'molecules', 'organisms', 'screens'];
const SAMPLES: RegExp[] = [
  /AXIS Bank/i,
  /Atlas card/i,
  /Indian Oil/i,
  /HPCL/,
  /Mcaffeine app orders/i,
  /Status goes here/,
  /Sep 19,\s?2025/,
  /October 15, 2025/,
  /Gold Coins? and idols/i,
  /images\.stores\.(tatamg|amazon2)/,
];

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : files(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
}

test('shipped components and screens contain no sample data', () => {
  const hits: string[] = [];
  for (const d of DIRS) {
    for (const f of files(path.join(ROOT, d))) {
      // Comments may name past samples; only code counts.
      const code = fs
        .readFileSync(f, 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:])\/\/.*$/gm, '$1');
      for (const re of SAMPLES) if (re.test(code)) hits.push(`${path.relative(ROOT, f)}: ${re}`);
    }
  }
  expect(hits).toEqual([]);
});
