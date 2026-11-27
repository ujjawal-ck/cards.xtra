/**
 * navigationRef — the app's navigation container ref, for code outside a
 * screen (the session-expired dialog in AuthContext). App.js passes it to
 * <NavigationContainer ref>.
 */
import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();
