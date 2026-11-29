const jakartaDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: 'numeric', day: 'numeric',
})

export function getProfileAge(now = new Date()) {
  const date = Object.fromEntries(jakartaDate.formatToParts(now).filter(part => part.type !== 'literal').map(part => [part.type, Number(part.value)]))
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
