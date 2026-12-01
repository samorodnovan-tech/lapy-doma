export type FeedingPlan = {
  dailyHundredths: number
  meals: number
}

export const mealOptions = Array.from({ length: 12 }, (_, index) => index + 1)

const gramFormat = new Intl.NumberFormat('ru-RU')
const plural = new Intl.PluralRules('ru-RU')

export function parseDailyPortion(input: string) {
  const normalized = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null

  const [grams, fraction = ''] = normalized.split('.')
  const total = Number(grams) * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(total) && total > 0 ? total : null
}

export function isFeedingPlan(value: unknown): value is FeedingPlan {
  if (typeof value !== 'object' || value === null) return false
  const { dailyHundredths, meals } = value as Partial<FeedingPlan>

  return typeof dailyHundredths === 'number' && Number.isSafeInteger(dailyHundredths) &&
    typeof meals === 'number' && mealOptions.includes(meals) && dailyHundredths >= meals
}

export function mealPortions({ dailyHundredths, meals }: FeedingPlan) {
  // Сохраняем целые граммы, когда это позволяет суточная порция.
  const step = [100, 10, 1].find((size) => dailyHundredths % size === 0 && dailyHundredths / size >= meals) ?? 1
  const units = dailyHundredths / step
  const base = Math.floor(units / meals)
  const remainder = units % meals
  const portions = []

  if (remainder) portions.push({ count: remainder, hundredths: (base + 1) * step })
  portions.push({ count: meals - remainder, hundredths: base * step })
  return portions
}

export function gramsValue(hundredths: number, grouped = false) {
  const grams = Math.floor(hundredths / 100)
  const fraction = hundredths % 100
  const whole = grouped ? gramFormat.format(grams) : String(grams)
  return fraction ? `${whole},${String(fraction).padStart(2, '0').replace(/0$/, '')}` : whole
}

export function gramsLabel(hundredths: number) {
  return `${gramsValue(hundredths, true)} г`
}

export function mealCountLabel(count: number) {
  const word = { one: 'кормление', few: 'кормления', many: 'кормлений', other: 'кормления' }
  return `${count} ${word[plural.select(count) as keyof typeof word]}`
}
