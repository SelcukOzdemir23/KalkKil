import React from 'react';
import {View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '../theme/ThemeProvider';

/**
 * Durum çubuğunun arkasını zemin rengiyle örter; kaydırılan içerik saatin
 * altına girmez. Kaydırılabilir ekranın son çocuğu olarak konur.
 */
export function StatusScrim() {
  const {palette} = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top,
        backgroundColor: palette.background,
      }}
    />
  );
}
