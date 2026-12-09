import React, {ReactNode} from 'react';
import {
  AccessibilityRole,
  Pressable,
  PressableProps,
  PressableStateCallbackType,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import {touchTarget} from '../theme/tokens';

type State = PressableStateCallbackType;

export interface TouchableProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Ekran okuyucuya ne olduğunu söyler; zorunlu. */
  accessibilityRole: AccessibilityRole;
  /** Dış yerleşim (kenar boşluğu, esneme, genişlik). Dokunma alanı bunun içindedir. */
  style?: StyleProp<ViewStyle>;
  /** Görünen yüzey: çerçeve, zemin, iç boşluk. Görsel olarak 48 dp'den küçük olabilir. */
  contentStyle?: StyleProp<ViewStyle> | ((state: State) => StyleProp<ViewStyle>);
  children: ReactNode | ((state: State) => ReactNode);
}

/**
 * Uygulamadaki tek basılabilir öğe.
 *
 * Dokunma alanı her zaman en az 48 × 48 dp (`touchTarget`, anayasa VII);
 * görünen yüzey daha küçük olabilir, ortalanır. Diğer dosyalar `Pressable`
 * kullanmaz (__tests__/source/ui-rules.test.ts denetler).
 */
export function Touchable({
  style,
  contentStyle,
  children,
  ...rest
}: TouchableProps) {
  return (
    <Pressable
      {...rest}
      style={[{minHeight: touchTarget, minWidth: touchTarget, justifyContent: 'center'}, style]}>
      {state => (
        <View
          style={typeof contentStyle === 'function' ? contentStyle(state) : contentStyle}>
          {typeof children === 'function' ? children(state) : children}
        </View>
      )}
    </Pressable>
  );
}
