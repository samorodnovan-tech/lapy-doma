import { CakeSlice, Cat, Dog, NotebookPen, PawPrint, Pencil, Scale, Trash2, Utensils } from 'lucide-react'
import { gramsLabel, mealCountLabel } from '../feeding'
import { ageLabel, speciesLabel, weightLabel, type Pet } from '../pets'

export function PetPhoto({ pet, className = '' }: { pet: Pet; className?: string }) {
  const SpeciesIcon = pet.species === 'cat' ? Cat : Dog
  return (
    <div className={`pet-photo ${pet.species} ${className}`}>
      {pet.photo ? <img src={pet.photo} alt="" /> : <SpeciesIcon aria-hidden="true" />}
    </div>
  )
}

export function PetFacts({ pet }: { pet: Pet }) {
  return (
    <dl className="pet-facts">
      <div>
        <dt><span className="fact-icon"><CakeSlice aria-hidden="true" size={19} /></span>Возраст</dt>
        <dd>{ageLabel(pet.ageMonths)}</dd>
      </div>
      <div>
        <dt><span className="fact-icon"><Scale aria-hidden="true" size={19} /></span>Вес</dt>
        <dd>{weightLabel(pet.weight)}</dd>
      </div>
    </dl>
  )
}

export function PetCard({ pet, selected, onSelect, onFeeding, onEdit, onDelete }: {
  pet: Pet
  selected: boolean
  onSelect: () => void
  onFeeding: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <article className={`profile-card${selected ? ' is-selected' : ''}`} id={`pet-${pet.id}`} tabIndex={-1}>
      <div className="profile-top">
        <PetPhoto pet={pet} className="profile-photo" />
        <div>
          <p className="profile-species">{speciesLabel[pet.species]}{pet.demo && ' · Демо'}</p>
          <h2>{pet.name}</h2>
        </div>
      </div>
      <PetFacts pet={pet} />
      <button className="feeding-link" type="button" onClick={onFeeding}>
        <span className="feeding-link-icon"><Utensils size={19} aria-hidden="true" /></span>
        <span>
          <strong>Кормление</strong>
          <small>{pet.feeding
            ? `${gramsLabel(pet.feeding.dailyHundredths)} в день · ${mealCountLabel(pet.feeding.meals)}`
            : 'Рассчитать порции'}</small>
        </span>
      </button>
      <a className="feeding-link diary-link" href={`#diary/${encodeURIComponent(pet.id)}`}>
        <span className="feeding-link-icon"><NotebookPen size={19} aria-hidden="true" /></span>
        <strong>Дневник здоровья</strong>
      </a>
      <button
        className={`button pick-pet${selected ? ' picked' : ''}`}
        type="button"
        aria-label={`Активный питомец — ${pet.name}`}
        aria-pressed={selected}
        onClick={onSelect}
      >
        <PawPrint size={18} aria-hidden="true" />{selected ? 'Выбран' : 'Выбрать для «Сегодня»'}
      </button>
      <div className="profile-actions">
        <button className="button quiet" type="button" onClick={onEdit}>
          <Pencil size={17} aria-hidden="true" /> Редактировать
        </button>
        <button className="button quiet danger-text" type="button" onClick={onDelete}>
          <Trash2 size={17} aria-hidden="true" /> Удалить
        </button>
      </div>
    </article>
  )
}
