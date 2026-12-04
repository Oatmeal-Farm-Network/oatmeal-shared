// A dollar amount without the "$": whole dollars as they are ("49", "1,200"),
// anything with cents to two places ("119.20", never "119.2").
export const dollarAmount = (n) => {
  const v = Number(n) || 0;
  const hasCents = Math.round(Math.abs(v) * 100) % 100 !== 0;
  return v.toLocaleString(undefined, { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 });
};
