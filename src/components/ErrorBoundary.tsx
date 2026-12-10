import React, {Component, ReactNode, ErrorInfo} from 'react';
import {View, Text} from 'react-native';
import {ERROR_MESSAGES} from '../i18n/tr';
import {lightPalette} from '../theme/palette';
import {Touchable} from '../ui/Touchable';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Yakalayıcı, ThemeProvider'ın dışında durur: uygulama çöktüğünde tema
 * bağlamı da çökmüş olabilir. Bu yüzden burada açık palet sabit kullanılır.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {hasError: false, error: null};
  }

  static getDerivedStateFromError(error: Error): State {
    return {hasError: true, error};
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({hasError: false, error: null});
  };

  render() {
    if (this.state.hasError) {
      const palette = lightPalette;

      return (
        <View
          style={{
            flex: 1,
            backgroundColor: palette.background,
            justifyContent: 'center',
            paddingHorizontal: 32,
          }}>
          <Text accessibilityRole="header" style={{fontSize: 24, fontWeight: '600', color: palette.ink}}>
            {ERROR_MESSAGES.title}
          </Text>

          <Text
            style={{
              fontSize: 15,
              lineHeight: 22,
              color: palette.inkMuted,
              marginTop: 10,
            }}>
            {ERROR_MESSAGES.body}
          </Text>

          <View
            style={{
              backgroundColor: palette.surfaceMuted,
              borderRadius: 12,
              padding: 14,
              marginTop: 24,
            }}>
            <Text
              style={{fontSize: 11, color: palette.inkSubtle, lineHeight: 16}}
              numberOfLines={4}>
              {this.state.error?.message || ERROR_MESSAGES.unknown}
            </Text>
          </View>

          <Touchable
            onPress={this.handleReset}
            accessibilityRole="button"
            accessibilityLabel={ERROR_MESSAGES.retry}
            style={{marginTop: 24}}
            contentStyle={({pressed}) => ({
              backgroundColor: palette.accent,
              opacity: pressed ? 0.85 : 1,
              paddingVertical: 14,
              borderRadius: 12,
              alignItems: 'center',
            })}>
            <Text style={{fontSize: 15, color: palette.background}}>{ERROR_MESSAGES.retry}</Text>
          </Touchable>
        </View>
      );
    }

    return this.props.children;
  }
}
