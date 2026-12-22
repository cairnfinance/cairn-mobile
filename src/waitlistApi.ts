export type RequestData =
  | { action: 'join'; email: string; pilotConsent: boolean; betaConsent: boolean }
  | { action: 'remove'; email: string };

export function validate(data: RequestData) {
  const email = data.email.trim();
  if (email.length > 254 || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) {
    return 'Enter a valid email address.';
  }
  if (data.action === 'join' && !data.pilotConsent) {
    return 'Allow pilot invitations to join the waitlist.';
  }
  return null;
}

export async function updateWaitlist(data: RequestData) {
  const invalid = validate(data);
  if (invalid) throw new Error(invalid);
  const email = data.email.trim().toLowerCase();
  const joining = data.action === 'join';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const endpoint =
    process.env.EXPO_OS === 'web' ? '/api/waitlist' : 'https://cairnfinance.xyz/api/waitlist';
  let message = 'We couldn’t confirm your request. Check your connection and try again.';
  try {
    const response = await fetch(endpoint, {
      method: joining ? 'POST' : 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        joining
          ? { email, pilotConsent: data.pilotConsent, betaConsent: data.betaConsent }
          : { email },
      ),
      signal: controller.signal,
    });
    const result = await response.json();
    if (response.ok && result?.ok === true) return;
    // The service explains what went wrong, such as signups being unavailable.
    if (!response.ok && typeof result?.error === 'string') message = result.error;
  } catch {
    // A timeout may happen after the server writes the record. Retrying is safe.
  } finally {
    clearTimeout(timer);
  }
  throw new Error(message);
}
