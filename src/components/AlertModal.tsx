import React, {useEffect, useRef} from 'react';
import {Modal, View, Animated} from 'react-native';
import {useTheme} from '../theme/ThemeProvider';
import {Text} from '../ui/Text';
import {Glyph, type GlyphName} from '../ui/Glyph';
import {Touchable} from '../ui/Touchable';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {touchTarget} from '../theme/tokens';

/** Uyarının türü glifini seçer; başarı mesajında uyarı işareti çıkmaz (FR-004). */
export type AlertKind = 'success' | 'info' | 'warning';

const KIND_GLYPH: Record<AlertKind, GlyphName> = {
  success: 'success',
  info: 'info',
  warning: 'warning',
};

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  kind?: AlertKind;
  /**
   * Geçiş dönemi: eski çağıranlar kendi ikonunu veriyor. 003'ün B aşamasında
   * (T033) kaldırılır; yeni kod `kind` kullanır.
   */
  icon?: React.ReactNode;
  buttonText?: string;
  onClose: () => void;
}

export function AlertModal({
  visible,
  title,
  message,
  kind = 'info',
  icon,
  buttonText = 'Tamam',
  onClose,
}: AlertModalProps) {
  const {palette, radius, spacing, motion} = useTheme();
  const reducedMotion = useReducedMotion();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      fadeAnim.setValue(0);
      return;
    }
    if (reducedMotion) {
      fadeAnim.setValue(1);
      return;
    }
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: motion.fast + 40,
      useNativeDriver: true,
    }).start();
  }, [visible, reducedMotion, fadeAnim, motion.fast]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: palette.overlay,
          justifyContent: 'center',
          paddingHorizontal: spacing.xxl,
        }}>
        <Animated.View style={{opacity: fadeAnim}}>
          <View
            accessibilityViewIsModal
            style={{
              borderRadius: radius.xl,
              borderWidth: 1,
              borderColor: palette.hairlineStrong,
              paddingVertical: spacing.xxl,
              paddingHorizontal: spacing.xl,
              alignItems: 'center',
              backgroundColor: palette.surface,
            }}>
            <View
              style={{
                width: touchTarget,
                height: touchTarget,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: palette.hairline,
                backgroundColor: palette.accentSoft,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: spacing.lg,
              }}>
              {icon ?? <Glyph name={KIND_GLYPH[kind]} tone="accent" />}
            </View>

            <Text
              variant="title"
              accessibilityRole="header"
              style={{textAlign: 'center'}}>
              {title}
            </Text>

            <Text
              variant="caption"
              tone="muted"
              style={{textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl}}>
              {message}
            </Text>

            <Touchable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={buttonText}
              style={{alignSelf: 'stretch'}}
              contentStyle={({pressed}) => ({
                minHeight: touchTarget,
                justifyContent: 'center',
                backgroundColor: pressed ? palette.accentSoft : 'transparent',
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: palette.hairlineStrong,
                alignItems: 'center',
              })}>
              <Text variant="label" tone="accent">
                {buttonText}
              </Text>
            </Touchable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
