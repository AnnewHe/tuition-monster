export function formatMoney(value: number, digits = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

/** Whole dollar amounts drop the cents. Calculated costs keep two decimals. */
export function formatPrice(value: number): string {
  return formatMoney(value, Number.isInteger(value) ? 0 : 2)
}

export function formatQuantity(value: number): string {
  return value.toFixed(1)
}

export function formatHours(value: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatPlain(value: number, digits = 0): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatPercent(share: number): string {
  return `${(share * 100).toFixed(2)}%`
}

/** Compact total such as "7h 0m". */
export function formatCompactDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes))
  const hours = Math.floor(total / 60)
  const remainder = total % 60
  return `${hours}h ${remainder}m`
}

/** "3 hours 40 minutes per week" from a minute count. */
export function describeWeeklyMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes - hours * 60
  const remainderText = Number.isInteger(remainder)
    ? String(remainder)
    : remainder.toFixed(1).replace(/\.0$/, '')
  const hourText = `${hours} ${hours === 1 ? 'hour' : 'hours'}`
  const minuteText = `${remainderText} ${remainder === 1 ? 'minute' : 'minutes'}`
  if (hours <= 0) return `${minuteText} per week`
  if (remainder === 0) return `${hourText} per week`
  return `${hourText} ${minuteText} per week`
}

/** "12.2 hours" or "45 hours". */
export function formatHourCount(hours: number): string {
  const rounded = Math.round(hours * 10) / 10
  const text = Number.isInteger(rounded) ? rounded.toLocaleString('en-US') : rounded.toFixed(1)
  return `${text} ${rounded === 1 ? 'hour' : 'hours'}`
}

/** Receipt span, such as "18 hours" or "18 hours 30 minutes". */
export function formatClassroomSpan(hours: number): string {
  const totalMinutes = Math.round(hours * 60)
  const wholeHours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const hourText = `${wholeHours.toLocaleString('en-US')} ${wholeHours === 1 ? 'hour' : 'hours'}`
  if (minutes === 0) return hourText
  const minuteText = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  if (wholeHours === 0) return minuteText
  return `${hourText} ${minuteText}`
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
}
