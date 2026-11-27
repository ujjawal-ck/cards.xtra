/**
 * State art (Figma Dialog/Media 61:9787 and Image/ScreenState): the cat
 * illustrations for connection and error, the stopwatch for success, the
 * documents for empty. Alert uses an icon, not art.
 */
import type { ImageSourcePropType } from 'react-native';

export type StateArt = 'connection' | 'error' | 'success' | 'empty';

export const stateArt: Record<StateArt, ImageSourcePropType> = {
  connection: require('./state-connection.png'),
  error: require('./state-error.png'),
  success: require('./state-success.png'),
  empty: require('./state-empty.png'),
};
