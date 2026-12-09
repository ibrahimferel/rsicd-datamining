const pctFmt = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const numFmt = new Intl.NumberFormat("id-ID");
const dec4 = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 4, maximumFractionDigits: 4 });

export const pct = (p: number) => `${pctFmt.format(p * 100)}%`;
export const num = (n: number) => numFmt.format(n);
export const fixed4 = (n: number) => dec4.format(n);
