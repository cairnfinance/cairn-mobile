import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { Action, Icon, Tap, colors, font, s } from './ui';
import { updateWaitlist, validate, type RequestData } from './waitlistApi';

function Consent({
  text,
  checked,
  toggle,
  disabled,
}: {
  text: string;
  checked: boolean;
  toggle: () => void;
  disabled: boolean;
}) {
  return (
    <Tap
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={text}
      disabled={disabled}
      onPress={toggle}
      style={styles.checkRow}
    >
      <View style={[styles.check, checked && styles.checked]}>
        {checked && <Icon name="check" size={17} color="white" />}
      </View>
      <Text style={styles.label}>{text}</Text>
    </Tap>
  );
}

export function Waitlist() {
  const [remove, setRemove] = useState(false);
  const [email, setEmail] = useState('');
  const [pilot, setPilot] = useState(false);
  const [beta, setBeta] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const pending = useRef(false);

  function start(removing: boolean) {
    setComplete(false);
    setPilot(false);
    setBeta(false);
    setError('');
    setRemove(removing);
  }

  async function submit() {
    if (pending.current) return;
    const data: RequestData = remove
      ? { action: 'remove', email }
      : { action: 'join', email, pilotConsent: pilot, betaConsent: beta };
    const problem = validate(data);
    if (problem) {
      setError(problem);
      return;
    }
    Keyboard.dismiss();
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      await updateWaitlist(data);
      setComplete(true);
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: 18 }}>
      <Text style={s.title} accessibilityRole="header">
        {remove ? 'Leave the waitlist' : 'Join the pilot'}
      </Text>
      {complete ? (
        <View style={[s.card, { gap: 16 }]}>
          <View style={styles.icon}>
            <Icon name="check" size={26} />
          </View>
          <Text accessibilityLiveRegion="polite" style={s.heading}>
            {remove ? 'Your email was removed' : 'You’re on the list'}
          </Text>
          <Text style={s.body}>
            {remove
              ? 'You can sign up again anytime.'
              : 'We’ll email you when the next Cairn pilot opens.'}
          </Text>
          <Action text={remove ? 'Join again' : 'Remove my email'} onPress={() => start(!remove)} />
        </View>
      ) : (
        <>
          <Text style={s.body}>
            {remove
              ? 'Enter the address you used to sign up. This removes it from the pilot and later beta invitations.'
              : 'Try Cairn in the next Stellar Testnet pilot. Join with your email to get an invitation when the pilot opens.'}
          </Text>
          <View style={[s.card, { gap: 12 }]}>
            <Text style={s.bold}>Email address</Text>
            <TextInput
              accessibilityLabel="Email address"
              editable={!busy}
              textContentType="emailAddress"
              autoComplete="email"
              autoCorrect={false}
              autoCapitalize="none"
              keyboardType="email-address"
              inputMode="email"
              placeholder="you@example.com"
              placeholderTextColor="#747F99"
              style={styles.input}
              value={email}
              maxLength={254}
              onChangeText={(v) => {
                setEmail(v);
                setError('');
              }}
              returnKeyType="done"
            />
            {!remove && (
              <>
                <Consent
                  text="Email me an invitation to the next pilot."
                  disabled={busy}
                  checked={pilot}
                  toggle={() => {
                    setPilot(!pilot);
                    setError('');
                  }}
                />
                <Consent
                  text="Also invite me to later betas (optional)."
                  disabled={busy}
                  checked={beta}
                  toggle={() => setBeta(!beta)}
                />
                <Text style={s.small}>
                  We keep your email for up to{' '}
                  {beta ? '180 days with later beta invitations' : '45 days'}. Sign up again to
                  update your preferences or remove your email anytime.
                </Text>
              </>
            )}
            {!!error && (
              <Text accessibilityRole="alert" style={[s.body, { color: colors.red }]}>
                {error}
              </Text>
            )}
            <Action
              text={busy ? 'Saving…' : remove ? 'Remove my email' : 'Join the waitlist'}
              onPress={submit}
              disabled={busy}
              icon={remove ? 'arrow' : 'mail'}
            />
          </View>
          <Tap style={styles.switch} onPress={() => start(!remove)} disabled={busy}>
            <Text style={s.link}>{remove ? 'Back to signup' : 'Remove my email'}</Text>
          </Tap>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderRadius: 15,
    borderColor: '#CBD3E7',
    borderWidth: 1,
    fontSize: 16,
    fontFamily: font.book,
    color: colors.ink,
    padding: 14,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    minHeight: 44,
    paddingVertical: 5,
  },
  label: { fontFamily: font.medium, fontSize: 15, lineHeight: 22, color: colors.ink, flex: 1 },
  check: {
    width: 23,
    height: 23,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#91A0BE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { borderColor: colors.blue, backgroundColor: colors.blue },
  icon: {
    backgroundColor: colors.tint,
    borderRadius: 26,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switch: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
