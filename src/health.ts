import { validDateKey } from './dates'

export type Vaccination = {
  id: string
  name: string
  date: string
  nextVisit?: string
}

export type DiaryEntry = {
  id: string
  date: string
  weight?: number
  wellbeing: string
  appetite: string
  visit: string
}

export type PetHealth = { vaccinations: Vaccination[]; diary: DiaryEntry[] }

type HealthProfile = { id: string; name: string; health?: PetHealth }

export type VaccinationRecord = { petId: string; petName: string; vaccination: Vaccination }

export type CalendarEvent = {
  date: string
  kind: 'vaccination' | 'visit'
  record: VaccinationRecord
}

export const eventLabel = { vaccination: 'Прививка', visit: 'Визит к ветеринару' }

export function allVaccinations(pets: HealthProfile[]): VaccinationRecord[] {
  return pets.flatMap((pet) => (pet.health?.vaccinations ?? []).map((vaccination) => ({
    petId: pet.id,
    petName: pet.name,
    vaccination,
  })))
}

export function calendarEvents(records: VaccinationRecord[]): CalendarEvent[] {
  return records.flatMap((record) => {
    const { vaccination } = record
    const events: CalendarEvent[] = [{ date: vaccination.date, kind: 'vaccination', record }]
    if (vaccination.nextVisit) events.push({ date: vaccination.nextVisit, kind: 'visit', record })
    return events
  }).sort((a, b) => a.date.localeCompare(b.date))
}

export function nearestEvent(events: CalendarEvent[], today: string) {
  return events.find((event) => event.date >= today)
}

function isVaccination(value: unknown): value is Vaccination {
  if (typeof value !== 'object' || value === null) return false
  const { id, name, date, nextVisit } = value as Partial<Vaccination>
  return typeof id === 'string' && typeof name === 'string' && name.trim() !== '' && validDateKey(date) &&
    (nextVisit === undefined || (validDateKey(nextVisit) && nextVisit >= date))
}

function isDiaryEntry(value: unknown): value is DiaryEntry {
  if (typeof value !== 'object' || value === null) return false
  const { id, date, weight, wellbeing, appetite, visit } = value as Partial<DiaryEntry>
  return typeof id === 'string' && validDateKey(date) &&
    (weight === undefined || (typeof weight === 'number' && Number.isFinite(weight) && weight > 0 && weight <= 150)) &&
    typeof wellbeing === 'string' && typeof appetite === 'string' && typeof visit === 'string' &&
    (weight !== undefined || Boolean(wellbeing.trim() || appetite.trim() || visit.trim()))
}

export function restoreHealth(value: unknown): PetHealth | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { vaccinations, diary } = value as Partial<PetHealth>
  return {
    vaccinations: Array.isArray(vaccinations) ? vaccinations.filter(isVaccination) : [],
    diary: Array.isArray(diary) ? diary.filter(isDiaryEntry) : [],
  }
}

export function weightHistory(entries: DiaryEntry[]) {
  const byDate = new Map<string, number>()
  for (const { date, weight } of entries) {
    if (weight !== undefined) byDate.set(date, weight)
  }
  return [...byDate].sort(([a], [b]) => a.localeCompare(b))
    .map(([date, weight]) => ({ date, weight }))
}
