export const SLOT = 15000,
  PERIOD = 1800000
export const key = (s) => (s || '').normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
export function link(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''
  } catch {
    return ''
  }
}
export function booked(ads, now) {
  return ads.find((ad) => {
    const t = now - ad.start
    if (t < 0) return false
    if (ad.type === 'premium') return t < 600000
    return ad.type === 'pack' && t < PERIOD && t % 600000 < SLOT
  })
}
// Only an official, actually displayed replacement can start the animation.
// Initial connection, promotion of editorial visuals and reconnects never replay old bids.
export function leaderChange(previous, leader, now) {
  if (
    !leader ||
    !leader.leader ||
    !previous ||
    previous.id === leader.id ||
    !leader.since ||
    leader.since > now ||
    now - leader.since >= SLOT
  )
    return false
  return previous.name !== leader.name
}
export function resultAt(result, at) {
  if (!result || result.at !== at || (at + 3600000) % 86400000 !== 22 * 3600000) return []
  return result.standings
    .filter((p) => p.place >= 1 && p.place <= 3 && p.name)
    .sort((a, b) => a.place - b.place)
}
export function formatClock(t) {
  const seconds = Math.max(0, Math.ceil(t / 1000))
  return [Math.floor(seconds / 60), seconds % 60].map((x) => String(x).padStart(2, '0')).join(':')
}
