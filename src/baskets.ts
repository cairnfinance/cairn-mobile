export type Basket = {
  name: string;
  supply: number;
  xlm: number;
  usdc: number;
};

// Each sample has integral reserves and exact hundredths per whole share.
export const baskets: readonly Basket[] = [
  { name: 'Everyday', supply: 124, xlm: 124, usdc: 62 },
  { name: 'Mostly Dollars', supply: 80, xlm: 20, usdc: 160 },
  { name: 'Mostly Lumens', supply: 60, xlm: 240, usdc: 15 },
];

export function calculate(basket: Basket, input: string) {
  const shares = Number(input);
  if (!/^[0-9]+$/.test(input) || shares < 1 || shares > basket.supply) return null;

  function portion(reserve: number) {
    const units = reserve * 100 * shares;
    if (units % basket.supply !== 0) throw new Error('Sample needs more precision');
    return units / basket.supply / 100;
  }
  return { shares, xlm: portion(basket.xlm), usdc: portion(basket.usdc) };
}

export function shareLabel(n: number) {
  return n === 1 ? '1 share' : n + ' shares';
}
