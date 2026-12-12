export function getProfileAge(now = new Date()) {
  // Jakarta has a fixed UTC+7 offset; avoid Intl setup in the route module.
  const local = new Date(now.getTime() + 7 * 3600000)
  const date = { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() }
  let years = date.year - 2006
  let months = date.month - 1
  let days = date.day - 16
  if (days < 0) {
    months--
    days += new Date(Date.UTC(date.year, date.month - 1, 0)).getUTCDate()
  }
  if (months < 0) { years--; months += 12 }
  return [years, months, days].map(value => String(value).padStart(2, '0')).join(':')
}
