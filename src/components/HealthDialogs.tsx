import { useState } from 'react'
import type { DiaryEntry, PetHealth, VaccinationRecord } from '../health'
import type { Pet } from '../pets'
import { newRecordId } from '../storage'
import { Dialog } from './Dialog'
import { DiaryForm, VaccinationForm } from './HealthForms'

export type HealthModal =
  | { type: 'vaccination'; record?: VaccinationRecord }
  | { type: 'diary-entry'; petId: string; entry?: DiaryEntry }
  | { type: 'remove-vaccination'; record: VaccinationRecord }
  | { type: 'remove-diary-entry'; petId: string; entry: DiaryEntry }

type UpdateHealth = (petId: string, update: (health: PetHealth) => PetHealth | null) => boolean

function saveRecord<T extends { id: string }>(list: T[], entry: T, editing: boolean) {
  if (!editing) return [...list, entry]
  if (!list.some(({ id }) => id === entry.id)) return null
  return list.map((item) => item.id === entry.id ? entry : item)
}

export function HealthDialogs({ modal, pets, selectedId, today, onClose, updateHealth }: {
  modal: HealthModal
  pets: Pet[]
  selectedId?: string
  today: string
  onClose: () => void
  updateHealth: UpdateHealth
}) {
  const [error, setError] = useState('')

  if (modal.type === 'vaccination') {
    const existing = modal.record?.vaccination
    return (
      <VaccinationForm pets={pets} selectedId={selectedId} record={modal.record} onClose={onClose}
        onSave={(petId, draft) => updateHealth(petId, (health) => {
          const vaccinations = saveRecord(health.vaccinations, { ...draft, id: existing?.id ?? newRecordId() }, Boolean(existing))
          return vaccinations && { ...health, vaccinations }
        })}
      />
    )
  }

  if (modal.type === 'diary-entry') {
    const pet = pets.find(({ id }) => id === modal.petId)
    if (!pet) return null
    return (
      <DiaryForm pet={pet} today={today} entry={modal.entry} onClose={onClose}
        onSave={(draft) => updateHealth(pet.id, (health) => {
          const diary = saveRecord(health.diary, { ...draft, id: modal.entry?.id ?? newRecordId() }, Boolean(modal.entry))
          return diary && { ...health, diary }
        })}
      />
    )
  }

  function remove() {
    const saved = modal.type === 'remove-vaccination'
      ? updateHealth(modal.record.petId, (health) => ({
        ...health,
        vaccinations: health.vaccinations.filter(({ id }) => id !== modal.record.vaccination.id),
      }))
      : modal.type === 'remove-diary-entry' && updateHealth(modal.petId, (health) => ({
        ...health,
        diary: health.diary.filter(({ id }) => id !== modal.entry.id),
      }))
    if (!saved) setError('Не удалось удалить запись. Обновите страницу и попробуйте ещё раз.')
  }

  const vaccination = modal.type === 'remove-vaccination'
  return (
    <Dialog title={vaccination ? 'Удалить прививку?' : 'Удалить запись?'} onClose={onClose}>
      <p className="dialog-description">
        {vaccination ? 'Прививка и связанный визит исчезнут из календаря.' : 'Запись исчезнет из дневника и графика веса.'}
      </p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="button secondary" type="button" data-initial-focus onClick={onClose}>Отмена</button>
        <button className="button danger" type="button" onClick={remove}>Удалить</button>
      </div>
    </Dialog>
  )
}
