

export function direction(s) {
  return Math.sign(s.current - s.base) * s.pct;
}

export const signed = n => `${n > 0 ? '+' : ''}${n}%`;

