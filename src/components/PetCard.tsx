import { CakeSlice, Cat, Dog, PawPrint, Pencil, Scale, Trash2 } from 'lucide-react'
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

export function PetCard({ pet, selected, onSelect, onEdit, onDelete }: {
  pet: Pet
  selected: boolean
  onSelect: () => void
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
