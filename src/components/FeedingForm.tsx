import { useState, type FormEvent } from 'react'
import { Scale, Utensils } from 'lucide-react'
import { gramsLabel, gramsValue, isFeedingPlan, mealOptions, mealPortions, parseDailyPortion, type FeedingPlan } from '../feeding'
import { weightLabel, type Pet } from '../pets'
import { Dialog } from './Dialog'
import { PetPhoto } from './PetCard'

export function FeedingForm({ pet, onClose, onSave }: {
  pet: Pet
  onClose: () => void
  onSave: (plan: FeedingPlan) => boolean
}) {
  const [portion, setPortion] = useState(pet.feeding ? gramsValue(pet.feeding.dailyHundredths) : '')
  const [meals, setMeals] = useState(pet.feeding?.meals ?? 0)
  const [submitted, setSubmitted] = useState(false)
  const [saveError, setSaveError] = useState(false)

  const dailyHundredths = parseDailyPortion(portion)
  const draft = { dailyHundredths, meals }
  const plan = isFeedingPlan(draft) ? draft : undefined
  const portionError = submitted && dailyHundredths === null ? 'Введите вес порции больше нуля. Можно указать до двух знаков после запятой.' : ''
  const mealsError = submitted && !meals
    ? 'Выберите количество кормлений.'
    : submitted && dailyHundredths !== null && dailyHundredths < meals
      ? 'Эта порция слишком мала для выбранного числа кормлений при точности до 0,01 г.'
      : ''

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!plan) {
      const field = dailyHundredths === null ? 'input' : 'select'
      event.currentTarget.querySelector<HTMLElement>(field)?.focus()
      return
    }
    setSaveError(!onSave(plan))
  }

  return (
    <Dialog title="Кормление" onClose={onClose}>
      <div className="feeding-pet">
        <PetPhoto pet={pet} className="option-photo" />
        <strong>{pet.name}</strong>
        <div className="feeding-weight">
          <span><Scale size={15} aria-hidden="true" /> Текущий вес</span>
          <b>{weightLabel(pet.weight)}</b>
        </div>
      </div>
      <p className="feeding-note">
        Возьмите суточную порцию с упаковки корма или из рекомендаций ветеринара. Вес питомца указан для справки.
      </p>
      <form className="pet-form feeding-form" noValidate onSubmit={submit}>
        <label>
          Суточная порция, г
          <input
            required
            inputMode="decimal"
            placeholder="Например, 101"
            value={portion}
            onChange={(event) => { setPortion(event.target.value); setSaveError(false) }}
            aria-invalid={portionError ? true : undefined}
            aria-describedby={portionError ? 'portion-error' : undefined}
            data-initial-focus
          />
        </label>
        {portionError && <p id="portion-error" className="form-error" role="alert">{portionError}</p>}
        <label>
          Кормлений в день
          <select
            required
            value={meals || ''}
            onChange={(event) => { setMeals(Number(event.target.value)); setSaveError(false) }}
            aria-invalid={mealsError ? true : undefined}
            aria-describedby={mealsError ? 'meals-error' : undefined}
          >
            <option disabled value="">Выберите количество</option>
            {mealOptions.map((count) => <option key={count} value={count}>{count}</option>)}
          </select>
        </label>
        {mealsError && <p id="meals-error" className="form-error" role="alert">{mealsError}</p>}
        <FeedingResult plan={plan} />
        {saveError && <p className="form-error" role="alert">Не удалось сохранить схему. Проверьте настройки хранилища браузера.</p>}
        <div className="dialog-actions">
          <button className="button secondary" type="button" onClick={onClose}>Отмена</button>
          <button className="button primary" type="submit">Сохранить схему</button>
        </div>
      </form>
    </Dialog>
  )
}

function FeedingResult({ plan }: { plan?: FeedingPlan }) {
  const groups = plan ? mealPortions(plan) : []
  let firstMeal = 1

  return (
    <section className="feeding-result" aria-labelledby="feeding-result-title" aria-live="polite">
      <h3 id="feeding-result-title"><Utensils size={17} aria-hidden="true" /> Порции на день</h3>
      {plan ? (
        <>
          <dl>
            {groups.map(({ count, hundredths }) => {
              const start = firstMeal
              const end = start + count - 1
              firstMeal = end + 1
              const label = groups.length === 1
                ? 'На одно кормление'
                : start === end ? `Кормление ${start}` : `Кормления ${start}–${end}`

              return <div key={start}><dt>{label}</dt><dd>{gramsLabel(hundredths)}</dd></div>
            })}
          </dl>
          <p className="feeding-total">Всего за день <strong>{gramsLabel(plan.dailyHundredths)}</strong></p>
        </>
      ) : <p>Укажите суточную порцию и количество кормлений.</p>}
    </section>
  )
}
