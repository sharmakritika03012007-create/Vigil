/** Map a keyboard digit to the option index it picks ("1" to "4"). */
export function keyToOption(key: string): number | null {
  const index = Number(key) - 1
  return index >= 0 && index <= 3 ? index : null
}
