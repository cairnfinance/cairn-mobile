import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Explore } from './src/Explore';
import { Learn } from './src/Learn';
import { Waitlist } from './src/Waitlist';
import { Action, Enter, Icon, Logo, Sheet, Tap, colors, font, s } from './src/ui';
import { baskets } from './src/baskets';

const tabs = [
  { label: 'Explore', icon: 'explore' },
  { label: 'Learn', icon: 'learn' },
  { label: 'Waitlist', icon: 'mail' },
] as const;
type Page = (typeof tabs)[number]['label'];

export default function App() {
  const [ready, error] = useFonts({
    DMRegular: DMSans_400Regular,
    DMMedium: DMSans_500Medium,
    DMBold: DMSans_700Bold,
    Fraunces: Fraunces_600SemiBold,
  });
  if (!ready && !error) return <ActivityIndicator style={styles.app} color={colors.blue} />;
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

function Shell() {
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState<Page>('Explore');
  const [basket, choose] = useState(baskets[0]);
  const [input, setInput] = useState('3');
  const [about, setAbout] = useState(false);
  function visit(next: Page) {
    Keyboard.dismiss();
    setAbout(false);
    setPage(next);
  }
  // Android's back button returns to the first tab before it leaves the app.
  useEffect(() => {
    if (Platform.OS !== 'android' || page === 'Explore') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setPage('Explore');
      return true;
    });
    return () => back.remove();
  }, [page]);
  return (
    <>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.app} edges={['top', 'left', 'right']}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View accessible accessibilityLabel="Cairn" style={[s.row, { gap: 8 }]}>
              <Logo />
              <Text style={styles.name}>Cairn</Text>
            </View>
            <Tap
              style={styles.badge}
              accessibilityLabel="About this preview"
              onPress={() => setAbout(true)}
              hitSlop={6}
            >
              <Text style={styles.badgeText}>Preview</Text>
              <Icon name="info" size={16} />
            </Tap>
          </View>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            // Android draws edge to edge, so the window does not resize for the keyboard.
            behavior="padding"
            keyboardVerticalOffset={insets.top}
          >
            {page !== 'Waitlist' && (
              <ScrollView
                key={page}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
              >
                <Enter>
                  {page === 'Explore' ? (
                    <Explore {...{ basket, choose, input, setInput }} />
                  ) : (
                    <Learn explore={() => visit('Explore')} />
                  )}
                </Enter>
              </ScrollView>
            )}
            <ScrollView
              style={page !== 'Waitlist' && { display: 'none' }}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              keyboardDismissMode="on-drag"
            >
              <Waitlist />
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <View style={styles.tabs} accessibilityRole="tablist">
            {tabs.map(({ label, icon }) => {
              const selected = label === page;
              const color = selected ? colors.blue : colors.muted;
              return (
                <Tap
                  key={label}
                  accessibilityRole="tab"
                  aria-selected={selected}
                  accessibilityLabel={label}
                  style={styles.tab}
                  onPress={() => visit(label)}
                >
                  <Icon name={icon} color={color} size={23} />
                  <Text
                    style={{
                      fontFamily: selected ? font.strong : font.medium,
                      fontSize: 12,
                      color,
                    }}
                  >
                    {label}
                  </Text>
                </Tap>
              );
            })}
          </View>
        </SafeAreaView>
        {about && (
          <Sheet title="About this preview" close={() => setAbout(false)}>
            <View style={{ gap: 18 }}>
              <Text style={s.body}>
                Explore sample baskets and see what each share represents. The numbers are examples.
                Changing them only changes the calculator on this device.
              </Text>
              <Text style={s.body}>
                To try the next Stellar Testnet pilot, join Cairn’s waitlist. The signup form saves
                your email and invitation preferences.
              </Text>
              <Action text="Go to waitlist" icon="mail" onPress={() => visit('Waitlist')} />
            </View>
          </Sheet>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.canvas },
  container: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { ...s.between, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, minHeight: 70 },
  name: { fontFamily: font.strong, fontSize: 27, letterSpacing: -1.1, color: colors.ink },
  badge: {
    ...s.row,
    gap: 7,
    backgroundColor: colors.tint,
    paddingHorizontal: 13,
    minHeight: 34,
    borderRadius: 22,
  },
  badgeText: { fontFamily: font.strong, fontSize: 13, color: colors.blue },
  content: { paddingHorizontal: 18, paddingBottom: 24 },
  footer: { backgroundColor: colors.white, borderTopWidth: 1, borderColor: colors.line },
  tabs: { flexDirection: 'row', width: '100%', maxWidth: 560, alignSelf: 'center' },
  tab: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
  },
});
