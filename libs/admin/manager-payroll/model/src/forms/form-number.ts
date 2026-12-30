/** A number as typed («4,5», «2 000»); NaN for an empty or wrong text. */
export function readNumber(text: string): number {
  const plain = text.replace(/\s/g, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : Number.NaN;
}

/** A saved number as the field shows it. */
export const writeNumber = (value: number) => String(value).replace('.', ',');

const hasKopecks = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

/** A number between two borders with at most two digits after the comma. */
export const isAmount = (value: number, from: number, to: number) =>
  value >= from && value <= to && hasKopecks(value);
