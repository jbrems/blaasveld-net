/**
 * Picks a random item that differs from the current one when possible.
 * @param items - The items to choose from.
 * @param current - The item to avoid.
 */
export const pickAnother = <Item>(items: readonly Item[], current?: Item): Item | undefined => {
  const candidates = items.length > 1 ? items.filter(item => item !== current) : items
  return candidates[Math.floor(Math.random() * candidates.length)]
}
