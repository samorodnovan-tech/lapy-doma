import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Camera, Upload } from 'lucide-react'
import { preparePhoto } from '../photo'
import type { Pet, PetDetails, Species } from '../pets'
import { Dialog } from './Dialog'

export function PetForm({ pet, onClose, onSave }: {
  pet?: Pet
  onClose: () => void
  onSave: (details: PetDetails) => boolean
}) {
  const [photo, setPhoto] = useState(pet?.photo)
  const [photoError, setPhotoError] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [preparing, setPreparing] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    event.currentTarget.value = ''
    setPreparing(true)
    setPhotoError('')
    try {
      setPhoto(await preparePhoto(file))
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Не удалось добавить фото.')
    } finally {
      setPreparing(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preparing) return

    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    const species = data.get('species') as Species
    const ageMonths = Number(data.get('years')) * 12 + Number(data.get('months'))
    const rawWeight = String(data.get('weight')).trim().replace(',', '.')
    const weight = Number(rawWeight)

    if (!name) {
      setFieldError('Введите имя питомца.')
      event.currentTarget.querySelector<HTMLInputElement>('[name="name"]')?.focus()
      return
    }
    if (!/^\d+(\.\d{1,2})?$/.test(rawWeight) || weight <= 0 || weight > 150) {
      setFieldError('Введите вес от 0,01 до 150 кг. Можно использовать запятую.')
      event.currentTarget.querySelector<HTMLInputElement>('[name="weight"]')?.focus()
      return
    }
    setFieldError('')
    if (!onSave({ name, species, ageMonths, weight, photo })) {
      setFieldError('Не удалось сохранить карточку. Проверьте настройки хранилища или попробуйте без фото.')
    }
  }

  return (
    <Dialog title={pet ? 'Редактировать питомца' : 'Новый питомец'} onClose={onClose}>
      <form className="pet-form" onSubmit={submit}>
        <div className="photo-field">
          <div className="photo-preview">
            {photo ? <img src={photo} alt="Фото питомца" /> : <Camera size={24} aria-hidden="true" />}
          </div>
          <div>
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={choosePhoto} />
            <button className="button quiet" type="button" disabled={preparing} onClick={() => fileInput.current?.click()}>
              <Upload size={17} aria-hidden="true" />
              {preparing ? 'Подготовка фото…' : photo ? 'Заменить фото' : 'Добавить фото'}
            </button>
            {photo && (
              <button className="button quiet danger-text" type="button" disabled={preparing} onClick={() => { setPhoto(undefined); setPhotoError('') }}>
                Убрать фото
              </button>
            )}
          </div>
        </div>
        {photoError && <p className="form-error" role="alert">{photoError}</p>}
        <label>
          Имя
          <input name="name" required maxLength={60} placeholder="Например, Буся" defaultValue={pet?.name} data-initial-focus />
        </label>
        <label>
          Вид животного
          <select name="species" defaultValue={pet?.species ?? 'cat'}>
            <option value="cat">Кошка</option>
            <option value="dog">Собака</option>
          </select>
        </label>
        <fieldset className="age-fields">
          <legend>Возраст</legend>
          <label>
            Лет
            <input name="years" type="number" inputMode="numeric" required min={0} max={60} defaultValue={pet ? Math.floor(pet.ageMonths / 12) : 0} />
          </label>
          <label>
            Месяцев
            <input name="months" type="number" inputMode="numeric" required min={0} max={11} defaultValue={pet ? pet.ageMonths % 12 : 0} />
          </label>
        </fieldset>
        <label>
          Текущий вес, кг
          <input name="weight" inputMode="decimal" required maxLength={6} placeholder="Например, 4,6" defaultValue={pet?.weight.toString().replace('.', ',')} />
        </label>
        {fieldError && <p className="form-error" role="alert">{fieldError}</p>}
        <div className="dialog-actions">
          <button className="button secondary" type="button" onClick={onClose}>Отмена</button>
          <button className="button primary" type="submit" disabled={preparing}>Сохранить</button>
        </div>
      </form>
    </Dialog>
  )
}
