import { CalendarDays, CalendarHeart, Cat, Check, Dog, PawPrint, Plus } from 'lucide-react'
import { dateLabel } from '../dates'
import { eventLabel, type CalendarEvent } from '../health'
import { speciesLabel, type Pet } from '../pets'
import { PetFacts, PetPhoto } from './PetCard'

export function NoPets({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="empty-state">
      <span className="empty-icon"><PawPrint aria-hidden="true" size={32} /></span>
      <h2>Здесь появятся ваши питомцы</h2>
      <p>Добавьте карточку кошки или собаки, чтобы держать её основные данные под рукой.</p>
      <button className="button primary" type="button" onClick={onAdd}>
        <Plus size={20} aria-hidden="true" /> Добавить питомца
      </button>
    </section>
  )
}

export function Today({ selected, pets, event, onSelect, onOpen, onAdd }: {
  selected?: Pet
  pets: Pet[]
  event?: CalendarEvent
  onSelect: (pet: Pet) => void
  onOpen: () => void
  onAdd: () => void
}) {
  const date = new Date()
  const dateText = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  const SpeciesIcon = selected?.species === 'dog' ? Dog : Cat

  return (
    <>
      <div className="page-heading today-heading">
        <p className="date-line"><CalendarDays size={17} aria-hidden="true" /> {dateText.charAt(0).toLocaleUpperCase('ru-RU') + dateText.slice(1)}</p>
        <h1>Сегодня</h1>
        <p className="page-intro">Всё важное о вашем питомце под рукой.</p>
      </div>
      {selected ? (
        <>
          <section className="hero-card" aria-label="Выбранный питомец">
            <PetPhoto pet={selected} className="hero-photo" />
            <div className="hero-content">
              <div className="hero-inner">
                <span className="species-pill"><SpeciesIcon size={17} aria-hidden="true" /> {speciesLabel[selected.species]}</span>
                <h2>{selected.name}</h2>
                <PetFacts pet={selected} />
                <button className="button primary hero-action" type="button" onClick={onOpen}>
                  <PawPrint size={19} aria-hidden="true" /> Открыть карточку
                </button>
              </div>
            </div>
          </section>
          <div className="today-details">
            <section aria-labelledby="pets-today">
              <h2 id="pets-today">Мои питомцы</h2>
              <div className="pet-switcher">
                {pets.map((pet) => (
                  <button
                    key={pet.id}
                    className="pet-option"
                    type="button"
                    aria-pressed={selected.id === pet.id}
                    onClick={() => onSelect(pet)}
                  >
                    <PetPhoto pet={pet} className="option-photo" />
                    <span className="option-details">
                      <strong>{pet.name}</strong>
                      <span>{speciesLabel[pet.species]}</span>
                    </span>
                    {selected.id === pet.id && <Check className="option-check" size={17} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </section>
            <section aria-labelledby="next-event">
              <h2 id="next-event">Ближайшее событие</h2>
              <div className="event-card">
                <span className="event-icon"><CalendarHeart size={23} aria-hidden="true" /></span>
                {event ? (
                  <div className="next-event-copy">
                    <strong>{eventLabel[event.kind]}</strong>
                    <p><time dateTime={event.date}>{dateLabel(event.date)}</time> · {event.record.petName}</p>
                    <p>{event.record.vaccination.name}</p>
                  </div>
                ) : (
                  <div>
                    <strong>Событий пока нет</strong>
                    <p>Добавьте прививку или визит в календаре.</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      ) : <NoPets onAdd={onAdd} />}
    </>
  )
}
