import type { FeedingPlan } from './feeding'
import type { PetHealth } from './health'

export type Species = 'cat' | 'dog'

export type PetDetails = {
  name: string
  species: Species
  ageMonths: number
  weight: number
  photo?: string
}

export type Pet = PetDetails & {
  id: string
  demo?: boolean
  feeding?: FeedingPlan
  health?: PetHealth
}

export const speciesLabel = { cat: 'Кошка', dog: 'Собака' }

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const plural = new Intl.PluralRules('ru-RU')

export function parseWeight(input: string) {
  const normalized = input.trim().replace(',', '.')
  const weight = Number(normalized)
  return /^\d+(\.\d{1,2})?$/.test(normalized) && weight > 0 && weight <= 150 ? weight : null
}

export function weightLabel(weight: number) {
  return `${numberFormat.format(weight)} кг`
}

export function ageLabel(ageMonths: number) {
  const years = Math.floor(ageMonths / 12)
  const months = ageMonths % 12
  const yearWord = { one: 'год', few: 'года', many: 'лет', other: 'лет' }
  const monthWord = { one: 'месяц', few: 'месяца', many: 'месяцев', other: 'месяцев' }
  return [
    years > 0 ? `${years} ${yearWord[plural.select(years) as keyof typeof yearWord]}` : '',
    months > 0 || years === 0 ? `${months} ${monthWord[plural.select(months) as keyof typeof monthWord]}` : '',
  ].filter(Boolean).join(' ')
}
