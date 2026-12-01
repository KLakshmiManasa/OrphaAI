import { Platform, useWindowDimensions } from 'react-native';

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktopWeb = isWeb && width >= 768;
  const isWideDesktop = isWeb && width >= 1024;
  return { width, isWeb, isDesktopWeb, isWideDesktop };
}
