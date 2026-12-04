export type FormatMoneyOptions = {
  /**
   * Force the cents on (true) or off (false). By default they show only when
   * the amount is not a whole number of dollars.
   */
  cents?: boolean;
  /**
   * Append a space and the uppercase ISO currency code: 99700 in CAD prints
   * "$997 CAD". Every price a visitor, lead or client reads uses this
   * (Tekmadev 3.5: a price always says CAD). Leave it off only for admin
   * tables, inputs and text that already names the currency next to the amount.
   */
  code?: boolean;
};

/**
 * Formats cents as currency for the marketing site and portal (en-CA, so CAD
 * shows as $; another currency keeps its en-CA symbol, e.g. US$ for USD).
 *
 *   formatMoney(99700)                          "$997"
 *   formatMoney(99700, "CAD", { code: true })   "$997 CAD"
 *   formatMoney(7750, "cad", { code: true })    "$77.50 CAD"
 *
 * With no options the output is exactly what it was before `code` existed.
 */
export function formatMoney(cents: number, currency = "CAD", opts: FormatMoneyOptions = {}): string {
  const code = currency.toUpperCase();
  const showCents = opts.cents ?? cents % 100 !== 0;
  const text = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: code,
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(cents / 100);
  return opts.code ? `${text} ${code}` : text;
}
