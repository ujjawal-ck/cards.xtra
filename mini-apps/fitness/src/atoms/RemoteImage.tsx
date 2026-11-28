/**
 * RemoteImage — a drop-in <Image> that self-heals CashKaro CDN host mismatches.
 *
 * CashKaro serves each store/banner asset from EITHER asset11.ckassets.com OR
 * asset21.ckassets.com — and which host has a given file is per-image, not
 * uniform: some images 200 on asset11 and 403 on asset21, others the reverse
 * (verified across the offers catalogue). So no single host rewrite can be
 * correct for the whole set — a fixed swap just trades which half breaks.
 *
 * This component tries the URI as given and, on a load error, retries on each
 * other known ckassets host in turn (asset21, asset11, asset51: the Flipkart
 * logo .jfif, 29 Nov 2026, is only on asset51). Whichever host has the file
 * wins, so every logo resolves regardless of where the asset lives. Non-ckassets URIs and
 * local (require'd) sources pass straight through, behaving exactly like Image.
 */
import React from 'react';
import { Image, type ImageProps } from 'react-native';

const CK_HOST_RE = /asset\d+\.ckassets\.com/i;
const HOSTS = ['asset21.ckassets.com', 'asset11.ckassets.com', 'asset51.ckassets.com'];

/** The same URI on every known ckassets host, the given one first. */
export function ckAssetCandidates(uri: string): string[] {
  const match = uri.match(CK_HOST_RE);
  if (!match) return [uri];
  const out = [uri];
  for (const h of HOSTS) {
    const u = uri.replace(CK_HOST_RE, h);
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

export function RemoteImage({ source, onError, ...rest }: ImageProps) {
  const uri =
    source && typeof source === 'object' && !Array.isArray(source) && 'uri' in source
      ? (source as { uri?: string }).uri
      : undefined;

  const [attempt, setAttempt] = React.useState(0);

  // Reset when the incoming URI changes (e.g. tile recycled to another store).
  React.useEffect(() => {
    setAttempt(0);
  }, [uri]);

  // Local assets / non-ckassets URLs: behave exactly like a plain Image.
  if (!uri || !CK_HOST_RE.test(uri)) {
    return <Image source={source} onError={onError} {...rest} />;
  }

  const candidates = ckAssetCandidates(uri);
  return (
    <Image
      source={{ uri: candidates[Math.min(attempt, candidates.length - 1)] }}
      onError={(e) => {
        if (attempt < candidates.length - 1) {
          setAttempt(attempt + 1);
          return;
        }
        onError?.(e);
      }}
      {...rest}
    />
  );
}
