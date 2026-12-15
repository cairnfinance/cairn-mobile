import { useState } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Action, Icon, Tap, colors, s } from './ui';

const lessons = [
  [
    'What is a basket?',
    'A basket holds several assets together. The Everyday example holds 124 XLM and 62 USDC. A share represents a fraction of every asset in the basket.',
  ],
  [
    'Where do shares come from?',
    'The first deposit sets the reserves. Later deposits add each asset in the same proportion. In Everyday, adding 1 XLM and 0.5 USDC would create one new share.',
  ],
  [
    'What can I redeem?',
    'Redeeming a share gives you its portion of each asset. With 124 shares in Everyday, three shares represent 3/124 of both reserves. That works out to 3 XLM and 1.5 USDC.',
  ],
  [
    'Do the amounts follow prices?',
    'The calculator uses token quantities. A price change affects the value of those tokens. It does not change the quantities in this example.',
  ],
  [
    'Can I use my own assets here?',
    'This preview uses sample quantities. The next pilot will use test assets on Stellar Testnet. Join the waitlist for an invitation.',
  ],
];

export function Learn({ explore }: { explore: () => void }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <View style={{ gap: 18 }}>
      <Text accessibilityRole="header" style={s.title}>
        How shares work
      </Text>
      <View style={[s.card, { padding: 0, overflow: 'hidden' }]}>
        <Image source={require('../assets/sky.webp')} contentFit="cover" style={{ height: 104 }} />
        <View style={{ padding: 18, gap: 7 }}>
          <Text style={s.heading}>One share, two assets</Text>
          <Text style={s.body}>
            Each Everyday share represents both 1 XLM and 0.5 USDC. You can see the two amounts
            together at any time.
          </Text>
        </View>
      </View>
      <View style={[s.card, { paddingVertical: 6 }]}>
        {lessons.map(([question, answer], i) => (
          <View key={question} style={{ borderTopColor: colors.line, borderTopWidth: i ? 1 : 0 }}>
            <Tap
              style={[s.between, { minHeight: 56, paddingVertical: 12 }]}
              accessibilityState={{ expanded: open === i }}
              onPress={() => setOpen(open === i ? null : i)}
            >
              <Text style={[s.bold, { flex: 1 }]}>{question}</Text>
              <Icon size={19} name={open === i ? 'minus' : 'plus'} />
            </Tap>
            {open === i && <Text style={[s.body, { marginBottom: 17 }]}>{answer}</Text>}
          </View>
        ))}
      </View>
      <Action text="Try the calculator" onPress={explore} />
    </View>
  );
}
