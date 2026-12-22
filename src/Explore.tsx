import { useState } from 'react';
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { baskets, calculate, shareLabel, type Basket } from './baskets';
import { Action, Coin, Enter, Icon, Sheet, Tap, colors, font, s } from './ui';

type Props = {
  basket: Basket;
  choose: (basket: Basket) => void;
  input: string;
  setInput: (value: string) => void;
};

function AssetRow({ ticker, amount }: { ticker: 'XLM' | 'USDC'; amount?: number }) {
  const asset = ticker === 'XLM' ? 'Stellar Lumens' : 'USD Coin';
  return (
    <View
      accessible
      accessibilityLabel={asset + ', ' + (amount ?? 'unavailable') + ' ' + ticker}
      style={s.between}
    >
      <View style={[s.row, { flex: 1 }]}>
        <Coin ticker={ticker} />
        <View style={{ flex: 1 }}>
          <Text style={s.bold}>{ticker}</Text>
          <Text style={s.small}>{asset}</Text>
        </View>
      </View>
      <Text style={styles.amount}>
        {amount ?? '—'} <Text style={styles.unit}>{ticker}</Text>
      </Text>
    </View>
  );
}

function BasketPicker({ basket, choose }: Pick<Props, 'basket' | 'choose'>) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
      <Text style={[s.body, { marginBottom: 6 }]}>
        Each example shows the amounts behind one share.
      </Text>
      {baskets.map((item) => {
        const selected = item === basket;
        const one = calculate(item, '1')!;
        return (
          <Tap
            key={item.name}
            accessibilityRole="radio"
            aria-checked={selected}
            style={[s.between, styles.option, selected && styles.selected]}
            onPress={() => choose(item)}
          >
            <View style={{ flex: 1, gap: 5 }}>
              <Text style={s.bold}>{item.name}</Text>
              <Text style={s.small}>
                {one.xlm} XLM + {one.usdc} USDC
              </Text>
            </View>
            {selected && <Icon name="check" />}
          </Tap>
        );
      })}
    </View>
  );
}

function Breakdown({
  basket,
  shares,
  close,
}: {
  basket: Basket;
  shares: number;
  close: () => void;
}) {
  const result = calculate(basket, String(shares))!;
  const one = calculate(basket, '1')!;
  return (
    <View style={{ gap: 18 }}>
      <Text style={s.body}>
        The {basket.name} example has {basket.xlm} XLM and {basket.usdc} USDC backing{' '}
        {basket.supply} shares. Each share represents 1/{basket.supply} of both reserves.
      </Text>
      <View style={styles.formula}>
        <Text style={s.bold}>Behind one share</Text>
        <Text style={s.body}>
          {basket.xlm} XLM ÷ {basket.supply} = {one.xlm} XLM
        </Text>
        <Text style={s.body}>
          {basket.usdc} USDC ÷ {basket.supply} = {one.usdc} USDC
        </Text>
      </View>
      <Text style={s.heading}>For {shareLabel(shares)}</Text>
      <AssetRow ticker="XLM" amount={result.xlm} />
      <AssetRow ticker="USDC" amount={result.usdc} />
      <Text style={s.small}>
        Multiply the amount behind one share by {shares}. These are sample asset quantities, before
        network fees.
      </Text>
      <Action text="Done" onPress={close} icon="check" />
    </View>
  );
}

export function Explore({ basket, choose, input, setInput }: Props) {
  const [sheet, setSheet] = useState<'picker' | 'math' | null>(null);
  const [editing, setEditing] = useState(false);
  const { width } = useWindowDimensions();
  const result = calculate(basket, input);
  const close = () => setSheet(null);
  const change = (count: number) => {
    Keyboard.dismiss();
    setInput(String(count));
  };
  function open(name: 'picker' | 'math') {
    Keyboard.dismiss();
    setSheet(name);
  }
  return (
    <View>
      <View style={[styles.cover, width < 355 && { paddingHorizontal: 16 }]}>
        <Image
          source={require('../assets/cairn.webp')}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition={{ left: '75%', top: '50%' }}
        />
        <LinearGradient
          colors={['rgba(9,25,93,.62)', 'rgba(18,36,115,.3)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.84, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[s.row, { gap: 7 }]}>
          <Icon name="layers" size={16} color="white" />
          <Text style={styles.eyebrow}>SAMPLE BASKET</Text>
        </View>
        <Enter key={basket.name}>
          <Text
            accessibilityRole="header"
            style={[styles.coverName, basket.name.length > 10 && styles.longName]}
          >
            {basket.name}
          </Text>
        </Enter>
        <Tap
          accessibilityLabel="Switch basket"
          onPress={() => open('picker')}
          style={styles.switch}
        >
          <Text style={styles.switchText}>Switch basket</Text>
          <Icon name="down" color="white" size={16} />
        </Tap>
      </View>
      <View style={styles.headingRow}>
        <Text accessibilityRole="header" aria-level={2} style={s.heading}>
          Share calculator
        </Text>
        <Tap
          style={styles.max}
          onPress={() => change(basket.supply)}
          accessibilityLabel={'Use all ' + basket.supply + ' shares'}
        >
          <Text style={[s.link, { fontSize: 13 }]}>Max {basket.supply}</Text>
        </Tap>
      </View>
      <View style={[s.card, width < 355 && { padding: 14 }]}>
        <View style={s.between}>
          <Tap
            accessibilityLabel="Subtract one share"
            disabled={result?.shares === 1}
            style={styles.stepper}
            onPress={() => change(result ? result.shares - 1 : 1)}
          >
            <Icon name="minus" size={25} />
          </Tap>
          <View style={[styles.inputGroup, editing && { borderColor: colors.blue }]}>
            <TextInput
              accessibilityLabel="Number of shares"
              value={input}
              onChangeText={setInput}
              onFocus={() => setEditing(true)}
              onBlur={() => setEditing(false)}
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={3}
              returnKeyType="done"
              selectTextOnFocus
              onSubmitEditing={() => Keyboard.dismiss()}
              placeholder="0"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <Text style={[s.small, { fontSize: 15 }]}>
              {result?.shares === 1 ? 'share' : 'shares'}
            </Text>
          </View>
          <Tap
            accessibilityLabel="Add one share"
            disabled={result?.shares === basket.supply}
            style={[styles.stepper, { backgroundColor: colors.blue }]}
            onPress={() => change(result ? result.shares + 1 : 1)}
          >
            <Icon name="plus" color="white" size={25} />
          </Tap>
        </View>
        {!result && (
          <Text
            accessibilityRole="alert"
            style={[s.small, { color: colors.red, textAlign: 'center', marginTop: 8 }]}
          >
            Enter a whole number from 1 to {basket.supply}.
          </Text>
        )}
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Sample share counts"
          style={styles.presets}
        >
          {[1, 3, 10, 25].map((n) => {
            const selected = n === result?.shares;
            return (
              <Tap
                key={n}
                onPress={() => change(n)}
                hitSlop={4}
                accessibilityRole="radio"
                accessibilityLabel={shareLabel(n)}
                aria-checked={selected}
                style={[styles.preset, selected && styles.selected]}
              >
                <Text
                  style={[s.bold, { fontSize: 15, color: selected ? colors.blue : colors.muted }]}
                >
                  {n}
                </Text>
              </Tap>
            );
          })}
        </View>
        <View style={s.divider} />
        <Text style={[s.small, { marginBottom: 14 }]}>
          Assets behind {result ? shareLabel(result.shares) : 'your shares'}
        </Text>
        <View accessibilityLiveRegion="polite" style={{ gap: 16 }}>
          <AssetRow ticker="XLM" amount={result?.xlm} />
          <AssetRow ticker="USDC" amount={result?.usdc} />
        </View>
        <View style={[s.divider, { marginBottom: 6 }]} />
        <Tap style={[s.between, { minHeight: 44 }]} disabled={!result} onPress={() => open('math')}>
          <Text style={s.link}>See the calculation</Text>
          <Icon name="right" size={18} />
        </Tap>
      </View>
      {sheet === 'picker' && (
        <Sheet title="Choose a basket" close={close}>
          <BasketPicker
            basket={basket}
            choose={(item) => {
              choose(item);
              // Keep the chosen count when switching, up to what the new basket has.
              setInput(String(Math.min(result?.shares ?? 3, item.supply)));
              close();
            }}
          />
        </Sheet>
      )}
      {sheet === 'math' && result && (
        <Sheet title="How it adds up" close={close}>
          <Breakdown basket={basket} shares={result.shares} close={close} />
        </Sheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    minHeight: 188,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#274FBC',
    paddingHorizontal: 22,
    paddingVertical: 22,
    justifyContent: 'center',
  },
  coverName: {
    fontFamily: font.title,
    fontSize: 37,
    lineHeight: 46,
    color: 'white',
    letterSpacing: -1.3,
    marginTop: 7,
    marginBottom: 19,
  },
  longName: { fontSize: 30, lineHeight: 32, maxWidth: '65%', marginVertical: 6 },
  eyebrow: { fontFamily: font.strong, fontSize: 11, color: 'white', letterSpacing: 1.3 },
  switch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 15,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#ffffff75',
    borderRadius: 22,
    backgroundColor: '#10256980',
  },
  switchText: { color: 'white', fontSize: 14, fontFamily: font.strong },
  headingRow: { ...s.between, marginTop: 13, marginBottom: 6 },
  max: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  stepper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.tint,
  },
  inputGroup: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    paddingBottom: 4,
    borderRadius: 14,
  },
  input: {
    fontFamily: font.strong,
    fontSize: 42,
    fontVariant: ['tabular-nums'],
    color: colors.ink,
    padding: 0,
    width: '100%',
    textAlign: 'center',
    ...Platform.select({ web: { outlineWidth: 0 } }),
  },
  presets: { flexDirection: 'row', gap: 9, marginTop: 14 },
  preset: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 13,
    minHeight: 38,
    borderColor: colors.line,
  },
  selected: { borderColor: '#90ACFA', backgroundColor: colors.tint },
  amount: {
    fontSize: 20,
    fontFamily: font.strong,
    fontVariant: ['tabular-nums'],
    color: colors.ink,
    letterSpacing: -0.4,
  },
  unit: { fontSize: 13, fontFamily: font.medium, color: colors.muted, letterSpacing: 0 },
  option: { borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 16 },
  formula: { backgroundColor: colors.canvas, padding: 18, gap: 8, borderRadius: 16 },
});
