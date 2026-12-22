export function plural(total: number, um: string, varios: string): string {
  return `${total} ${total === 1 ? um : varios}`
}
