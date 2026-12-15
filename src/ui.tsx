import { useEffect, useRef, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

export const colors = {
  ink: '#161F43',
  muted: '#596482',
  blue: '#294FC2',
  tint: '#E8EEFF',
  canvas: '#F5F7FC',
  line: '#E3E7F2',
  white: '#FFFFFF',
  red: '#A1223A',
};
export const font = {
  book: 'DMRegular',
  medium: 'DMMedium',
  strong: 'DMBold',
  title: 'Fraunces',
};

export function Logo() {
  return (
    <Svg width={29} height={29} viewBox="0 0 64 64" fill={colors.blue}>
      <Ellipse cx={32} cy={50} rx={29} ry={10} />
      <Ellipse cx={32} cy={28} rx={21} ry={8.5} transform="rotate(-5 32 28)" />
      <Ellipse cx={32} cy={9} rx={13} ry={6.5} transform="rotate(5 32 9)" />
    </Svg>
  );
}

const paths = {
  explore: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.4 7.6l-2.7 6.1-6.1 2.7 2.7-6.1Z',
  learn: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
  mail: 'M5 4.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM3 7l8 6a1.7 1.7 0 0 0 2 0l8-6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  right: 'm9 6 6 6-6 6',
  plus: 'M5 12h14m-7-7v14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'm4 12 5 5L20 6',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
  layers: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  divide: 'M4 12h16M12 6v.2M12 18v.2',
  vault:
    'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm9 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-3-3V7m0 8v2m3-5h2m-8 0H7',
};
export type IconName = keyof typeof paths;
export function Icon({
  name,
  color = colors.blue,
  size = 22,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Coin({ ticker }: { ticker: 'XLM' | 'USDC' }) {
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
      <Circle cx={20} cy={20} r={20} fill={ticker === 'XLM' ? '#121524' : '#2775CA'} />
      {ticker === 'XLM' ? (
        <Path
          stroke="white"
          strokeWidth={2}
          d="M9.6 22.4a10.7 10.7 0 0 1 17.9-10.1M30.4 17.6a10.7 10.7 0 0 1-17.9 10.1M7 24l26-13M7 29l26-13"
        />
      ) : (
        <Path
          stroke="white"
          strokeWidth={2}
          strokeLinecap="round"
          d="M15 8.3a12.7 12.7 0 0 0 0 23.4M25 8.3a12.7 12.7 0 0 1 0 23.4M20 11v2m0 14v2m4.4-12c-.6-4.8-9.2-4.7-9 .1.1 4.6 9.4 1.2 9.4 6 0 4.6-9 4.9-9.6-.1"
        />
      )}
    </Svg>
  );
}

type TapProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };
export function Tap({ style, disabled, ...props }: TapProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      disabled={disabled}
      style={({ pressed }) => [style, disabled ? { opacity: 0.45 } : pressed && { opacity: 0.68 }]}
    />
  );
}

export function Action({
  text,
  onPress,
  disabled,
  icon = 'arrow',
}: {
  text: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
}) {
  return (
    <Tap style={s.action} onPress={onPress} disabled={disabled}>
      <Text style={s.actionText}>{text}</Text>
      <Icon name={icon} color="white" size={19} />
    </Tap>
  );
}

export function Enter({ children }: { children: ReactNode }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!mounted) return;
      if (reduce) {
        progress.setValue(1);
        return;
      }
      Animated.timing(progress, {
        toValue: 1,
        duration: 225,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    });
    return () => {
      mounted = false;
      progress.stopAnimation();
    };
  }, [progress]);
  return (
    <Animated.View
      style={{
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.76, 1] }),
        transform: [
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.backdrop}
      >
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={close} />
        <View
          style={[s.sheet, { paddingBottom: Math.max(24, insets.bottom + 12) }]}
          accessibilityViewIsModal
        >
          <View style={[s.between, { marginBottom: 12 }]}>
            <Text accessibilityRole="header" style={[s.title, { fontSize: 26, flex: 1 }]}>
              {title}
            </Text>
            <Tap accessibilityLabel="Close" onPress={close} style={s.dismiss}>
              <Icon name="close" color={colors.ink} />
            </Tap>
          </View>
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: {
    fontFamily: font.title,
    fontSize: 33,
    letterSpacing: -1,
    lineHeight: 39,
    color: colors.ink,
  },
  heading: {
    fontFamily: font.strong,
    fontSize: 19,
    lineHeight: 26,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  body: { fontFamily: font.book, fontSize: 16, lineHeight: 24, color: colors.muted },
  small: { fontFamily: font.medium, fontSize: 13, lineHeight: 19, color: colors.muted },
  bold: { fontFamily: font.strong, fontSize: 16, color: colors.ink },
  link: { fontFamily: font.strong, fontSize: 15, color: colors.blue },
  card: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 24,
    padding: 18,
  },
  action: {
    flexDirection: 'row',
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.blue,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 17,
  },
  actionText: {
    fontFamily: font.strong,
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    flexShrink: 1,
  },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 15 },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(11,22,56,.48)',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '90%',
    backgroundColor: colors.white,
    padding: 22,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  dismiss: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.canvas,
    borderRadius: 22,
  },
});
