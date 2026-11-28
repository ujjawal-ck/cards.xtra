import { ckAssetCandidates } from '../RemoteImage';

test('a CashKaro logo is tried on every known asset host, given host first', () => {
  const u = 'https://asset21.ckassets.com/resources/image/stores/flipkart-1795857558.jfif';
  expect(ckAssetCandidates(u)).toEqual([
    u,
    'https://asset11.ckassets.com/resources/image/stores/flipkart-1795857558.jfif',
    'https://asset51.ckassets.com/resources/image/stores/flipkart-1795857558.jfif',
  ]);
  expect(ckAssetCandidates('https://example.com/a.png')).toEqual(['https://example.com/a.png']);
});
