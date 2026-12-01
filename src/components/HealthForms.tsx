import { useState, type FormEvent } from 'react'
import { validDateKey } from '../dates'
import type { DiaryEntry, VaccinationRecord, Vaccination } from '../health'
import { parseWeight, type Pet } from '../pets'
import { Dialog } from './Dialog'

export function VaccinationForm({ pets, selectedId, record, onClose, onSave }: {
  pets: Pet[]
  selectedId?: string
  record?: VaccinationRecord
  onClose: () => void
  onSave: (petId: string, entry: Omit<Vaccination, 'id'>) => boolean
}) {
  const [error, setError] = useState('')
  const existing = record?.vaccination

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const petId = record?.petId ?? String(fields.get('pet'))
    const name = String(fields.get('name')).trim()
    const date = String(fields.get('date'))
    const nextVisit = String(fields.get('nextVisit'))
    if (!pets.some((pet) => pet.id === petId)) {
      setError('Выберите питомца.')
    } else if (!name) {
      setError('Введите название прививки.')
    } else if (!validDateKey(date)) {
      setError('Укажите дату прививки.')
    } else if (nextVisit && (!validDateKey(nextVisit) || nextVisit < date)) {
      setError('Дата следующего визита должна быть не раньше даты прививки.')
    } else if (!onSave(petId, { name, date, nextVisit: nextVisit || undefined })) {
      setError('Не удалось сохранить прививку. Обновите страницу и попробуйте ещё раз.')
    }
  }

  return (
    <Dialog title={existing ? 'Редактировать прививку' : 'Новая прививка'} onClose={onClose}>
      <form className="pet-form health-form" onSubmit={submit}>
        {record ? <p className="health-form-pet">{record.petName}</p> : (
          <label>
            Питомец
            <select name="pet" defaultValue={selectedId ?? pets[0]?.id} required>
              {pets.map((pet) => <option key={pet.id} value={pet.id}>{pet.name}</option>)}
            </select>
          </label>
        )}
        <label>
          Название прививки
          <input name="name" maxLength={100} required defaultValue={existing?.name} data-initial-focus />
        </label>
        <label>
          Дата прививки
          <input name="date" type="date" required defaultValue={existing?.date} />
        </label>
        <label>
          Дата следующего визита
          <input name="nextVisit" type="date" defaultValue={existing?.nextVisit} aria-describedby="visit-date-help" />
          <span id="visit-date-help" className="field-hint">Заполните, если дату указал ветеринар.</span>
        </label>
        <FormActions error={error} onClose={onClose} />
      </form>
    </Dialog>
  )
}

export function DiaryForm({ pet, today, entry, onClose, onSave }: {
  pet: Pet
  today: string
  entry?: DiaryEntry
  onClose: () => void
  onSave: (entry: Omit<DiaryEntry, 'id'>) => boolean
}) {
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const date = String(fields.get('date'))
    const input = String(fields.get('weight')).trim()
    const weight = input ? parseWeight(input) : undefined
    const wellbeing = String(fields.get('wellbeing')).trim()
    const appetite = String(fields.get('appetite')).trim()
    const visit = String(fields.get('visit')).trim()
    if (!validDateKey(date) || date > today) {
      setError('Выберите сегодняшнюю или прошедшую дату.')
    } else if (weight === null) {
      setError('Введите вес от 0,01 до 150 кг. Можно использовать запятую.')
    } else if (weight === undefined && !wellbeing && !appetite && !visit) {
      setError('Укажите вес или добавьте хотя бы одну заметку.')
    } else if (!onSave({ date, weight, wellbeing, appetite, visit })) {
      setError('Не удалось сохранить запись. Обновите страницу и попробуйте ещё раз.')
    }
  }

  return (
    <Dialog title={entry ? 'Редактировать запись' : 'Новая запись'} onClose={onClose}>
      <form className="pet-form health-form" onSubmit={submit}>
        <p className="health-form-pet">{pet.name}</p>
        <div className="diary-fields">
          <label>
            Дата
            <input type="date" name="date" max={today} defaultValue={entry?.date ?? today} required data-initial-focus />
          </label>
          <label>
            Вес, кг
            <input name="weight" inputMode="decimal" maxLength={6} defaultValue={entry?.weight?.toString().replace('.', ',')} />
          </label>
        </div>
        <label>
          Самочувствие
          <textarea name="wellbeing" rows={2} maxLength={1000} defaultValue={entry?.wellbeing} />
        </label>
        <label>
          Аппетит
          <textarea name="appetite" rows={2} maxLength={1000} defaultValue={entry?.appetite} />
        </label>
        <label>
          Заметка о визите
          <textarea name="visit" rows={2} maxLength={1000} defaultValue={entry?.visit} />
        </label>
        <FormActions error={error} onClose={onClose} />
      </form>
    </Dialog>
  )
}

function FormActions({ error, onClose }: { error: string; onClose: () => void }) {
  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="button secondary" type="button" onClick={onClose}>Отмена</button>
        <button className="button primary" type="submit">Сохранить</button>
      </div>
    </>
  )
}
