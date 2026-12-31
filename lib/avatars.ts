export function memberAvatarUrl(seed: string) {
  const query = new URLSearchParams({
    seed,
    size: '128',
    backgroundColor: 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf',
  })
  return `https://api.dicebear.com/9.x/identicon/svg?${query.toString()}`
}
