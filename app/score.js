// DealHound's scoring helpers: turn a deal's two prices and its verdict
// into the numbers the finder sorts by and shows. The discount is always
// worked out from the two prices, never taken from a stored percentage, so
// a card can never display a discount that disagrees with its prices.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function money(amount) {
  const n = Number(amount);
  return `$${n.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

// Score out of 100: the discount does most of the work, with a bonus for a
// genuine price signal. A routine 20%-off sale lands in the 30s; a 50%-off
// new low lands in the 90s.
export function dealScore(deal) {
  const pct = discountPct(deal);
  const bonus = deal.verdict === 'new low' ? 15 : deal.verdict === 'strong price' ? 8 : 0;
  return Math.min(100, Math.round(pct * 1.4) + bonus);
}

export function verdictClass(verdict) {
  if (verdict === 'new low') return 'new-low';
  if (verdict === 'strong price') return 'strong';
  return 'routine';
}

// Deals that are the same product at more than one store share a `group`
// key; this collects those groups so the finder can compare them.
export function compareGroups(deals) {
  const grouped = new Map();
  for (const d of deals) {
    if (!d.group) continue;
    if (!grouped.has(d.group)) grouped.set(d.group, []);
    grouped.get(d.group).push(d);
  }
  return [...grouped.values()].filter((g) => g.length > 1);
}
