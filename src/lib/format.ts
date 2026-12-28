const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const utc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options })

const date = utc({ day: 'numeric', month: 'long', year: 'numeric' })
const clock = utc({ hour: '2-digit', minute: '2-digit', second: '2-digit' })
const dayAndTime = utc({ day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const month = utc({ month: 'long', year: 'numeric' })

export const km = (value: number) => whole.format(Math.floor(value))
export const fixed = (value: number, digits: number) => value.toFixed(digits)
export const formatDate = (time: number) => date.format(time)
export const formatClock = (time: number) => clock.format(time)
export const formatDayAndTime = (time: number) => `${dayAndTime.format(time)} UTC`
export const formatMonth = (yearMonth: string) => month.format(Date.parse(`${yearMonth}-01`))

export function duration(seconds: number) {
  const total = Math.floor(seconds)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(total / 3600)} h ${pad(Math.floor(total / 60) % 60)} min ${pad(total % 60)} s`
}

/** A whole number in the notation of the Golden Record's cover: true is |, false is –. */
export const coverMarks = (value: number) =>
  Math.floor(value)
    .toString(2)
    .split('')
    .map((bit) => bit === '1')
