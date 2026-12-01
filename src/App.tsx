import { useEffect, useRef, useState } from 'react'
import { CalendarDays, House, MapPin, PawPrint, Plus, Sparkles } from 'lucide-react'
import { CalendarPage } from './components/CalendarPage'
import { DiaryPage } from './components/DiaryPage'
import { Dialog } from './components/Dialog'
import { FeedingForm } from './components/FeedingForm'
import { HealthDialogs, type HealthModal } from './components/HealthDialogs'
import { PetCard } from './components/PetCard'
import { PetForm } from './components/PetForm'
import { NoPets, Today } from './components/Today'
import { localDateKey } from './dates'
import type { FeedingPlan } from './feeding'
import { allVaccinations, calendarEvents, nearestEvent, type PetHealth } from './health'
import type { Pet, PetDetails } from './pets'
import { activePet, loadState, newRecordId, saveState, type PetState } from './storage'

const sections = [
  { key: 'today', label: 'Сегодня', icon: House },
  { key: 'pets', label: 'Питомцы', icon: PawPrint },
  { key: 'calendar', label: 'Календарь', icon: CalendarDays },
  { key: 'map', label: 'Карта', icon: MapPin },
] as const

type Page = (typeof sections)[number]['key']
type Route = { page: Page } | { page: 'diary'; petId: string }
type Modal = HealthModal | { type: 'add' } | { type: 'clear' } | { type: 'edit'; pet: Pet } |
  { type: 'delete'; pet: Pet } | { type: 'feeding'; pet: Pet }

function currentRoute(): Route {
  const hash = window.location.hash.slice(1)
  if (hash.startsWith('diary/')) return { page: 'diary', petId: hash.slice(6) }
  return { page: sections.find(({ key }) => key === hash)?.key ?? 'today' }
}

export default function App() {
  const [data, setData] = useState(loadState)
  const [route, setRoute] = useState(currentRoute)
  const { page } = route
  const [modal, setModal] = useState<Modal | null>(null)
  const [dialogError, setDialogError] = useState('')
  const focusCard = useRef<string>(null)
  const main = useRef<HTMLElement>(null)
  const { state, error } = data
  const selected = activePet(state)
  const hasDemo = state.pets.some((pet) => pet.demo)
  const today = localDateKey()
  const vaccinations = allVaccinations(state.pets)
  const events = calendarEvents(vaccinations)
  const diaryPet = route.page === 'diary'
    ? state.pets.find(({ id }) => encodeURIComponent(id) === route.petId)
    : undefined

  useEffect(() => {
    const onHashChange = () => setRoute(currentRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (route.page === 'pets' && focusCard.current) {
      document.getElementById(`pet-${focusCard.current}`)?.focus()
      focusCard.current = null
    }
  }, [route])

  function persist(update: (current: PetState) => PetState | null) {
    const latest = loadState()
    if (latest.error) return false
    const next = update(latest.state)
    if (!next) return false
    try {
      saveState(next)
      setData({ state: next, error: '' })
      return true
    } catch {
      return false
    }
  }

  function showModal(next: Modal) {
    setDialogError('')
    setModal(next)
  }

  function savePet(details: PetDetails) {
    const edited = modal?.type === 'edit' ? modal.pet : undefined
    const saved = persist((current) => {
      if (!edited) {
        const pet = { ...details, id: newRecordId() }
        return { pets: [...current.pets, pet], selectedId: pet.id }
      }
      if (!current.pets.some(({ id }) => id === edited.id)) return null
      const pets = current.pets.map((pet) => pet.id === edited.id ? { ...pet, ...details } : pet)
      return { ...current, pets }
    })
    if (saved) setModal(null)
    return saved
  }

  function saveFeeding(id: string, feeding: FeedingPlan) {
    const saved = persist((current) => {
      if (!current.pets.some((pet) => pet.id === id)) return null
      const pets = current.pets.map((pet) => pet.id === id ? { ...pet, feeding } : pet)
      return { ...current, pets }
    })
    if (saved) setModal(null)
    return saved
  }

  function updateHealth(petId: string, update: (health: PetHealth) => PetHealth | null) {
    const saved = persist((current) => {
      const pet = current.pets.find(({ id }) => id === petId)
      if (!pet) return null
      const health = update(pet.health ?? { vaccinations: [], diary: [] })
      if (!health) return null
      return { ...current, pets: current.pets.map((item) => item.id === petId ? { ...item, health } : item) }
    })
    if (saved) setModal(null)
    return saved
  }

  function selectPet(pet: Pet) {
    if (pet.id === selected?.id) return
    if (!persist((current) => current.pets.some(({ id }) => id === pet.id) ? { ...current, selectedId: pet.id } : null)) {
      setData({ state, error: 'Не удалось сохранить выбор. Проверьте настройки браузера.' })
    }
  }

  function removePets() {
    const saved = persist((current) => {
      const pets = modal?.type === 'delete'
        ? current.pets.filter((pet) => pet.id !== modal.pet.id)
        : current.pets.filter((pet) => !pet.demo)
      const next = { pets, selectedId: current.selectedId }
      return { ...next, selectedId: activePet(next)?.id ?? null }
    })
    if (!saved) {
      setDialogError('Не удалось сохранить изменения. Проверьте настройки браузера.')
      return
    }
    setModal(null)
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }))
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#today" aria-label="Лапы дома · Сегодня">
            <img src={`${import.meta.env.BASE_URL}paw.svg`} alt="" width={42} height={42} />
            <span>Лапы дома</span>
          </a>
          {hasDemo && (
            <button className="demo-button" type="button" onClick={() => showModal({ type: 'clear' })}>
              <Sparkles size={16} aria-hidden="true" /> <span>Демо-данные</span>
            </button>
          )}
        </div>
      </header>

      <main className="main-container" ref={main} tabIndex={-1}>
        {error && <p className="storage-error" role="alert">{error}</p>}
        {page === 'today' && (
          <Today selected={selected} pets={state.pets} event={nearestEvent(events, today)} onSelect={selectPet}
            onAdd={() => showModal({ type: 'add' })}
            onOpen={() => { focusCard.current = selected?.id ?? null; window.location.hash = 'pets' }}
          />
        )}
        {page === 'pets' && (
          <>
            <div className="page-heading pets-heading">
              <div>
                <h1>Питомцы</h1>
                <p className="page-intro">Карточки ваших кошек и собак.</p>
              </div>
              {state.pets.length > 0 && (
                <button className="button primary" type="button" onClick={() => showModal({ type: 'add' })}>
                  <Plus size={20} aria-hidden="true" /> Добавить питомца
                </button>
              )}
            </div>
            {state.pets.length ? (
              <div className="profiles">
                {state.pets.map((pet) => (
                  <PetCard key={pet.id} pet={pet} selected={selected?.id === pet.id} onSelect={() => selectPet(pet)}
                    onFeeding={() => showModal({ type: 'feeding', pet })}
                    onEdit={() => showModal({ type: 'edit', pet })} onDelete={() => showModal({ type: 'delete', pet })} />
                ))}
              </div>
            ) : <NoPets onAdd={() => showModal({ type: 'add' })} />}
          </>
        )}
        {page === 'calendar' && (
          <CalendarPage records={vaccinations} events={events} today={today} hasPets={state.pets.length > 0}
            onAdd={() => showModal({ type: 'vaccination' })} onEdit={(record) => showModal({ type: 'vaccination', record })}
            onRemove={(record) => showModal({ type: 'remove-vaccination', record })} />
        )}
        {page === 'diary' && (diaryPet ? (
          <DiaryPage pet={diaryPet}
            onAdd={() => showModal({ type: 'diary-entry', petId: diaryPet.id })}
            onEdit={(entry) => showModal({ type: 'diary-entry', petId: diaryPet.id, entry })}
            onRemove={(entry) => showModal({ type: 'remove-diary-entry', petId: diaryPet.id, entry })} />
        ) : (
          <section className="empty-state">
            <h1>Карточка питомца не найдена</h1>
            <a className="button primary" href="#pets">К питомцам</a>
          </section>
        ))}
        {page === 'map' && (
          <>
            <div className="page-heading"><h1>Карта</h1></div>
            <section className="empty-state">
              <span className="empty-icon"><MapPin size={32} aria-hidden="true" /></span>
              <h2>Здесь будет карта зоомагазинов</h2>
              <p>Этот раздел появится на одном из следующих этапов.</p>
            </section>
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Разделы приложения">
        <div className="nav-inner">
          {sections.map(({ key, label, icon: Icon }) => (
            <a key={key} href={`#${key}`} aria-current={page === key || (page === 'diary' && key === 'pets') ? 'page' : undefined}>
              <span className="nav-icon"><Icon size={22} aria-hidden="true" /></span>
              {label}
            </a>
          ))}
        </div>
      </nav>

      {(modal?.type === 'add' || modal?.type === 'edit') && (
        <PetForm pet={modal.type === 'edit' ? modal.pet : undefined} onClose={() => setModal(null)} onSave={savePet} />
      )}
      {modal?.type === 'feeding' && (
        <FeedingForm pet={modal.pet} onClose={() => setModal(null)} onSave={(plan) => saveFeeding(modal.pet.id, plan)} />
      )}
      {(modal?.type === 'vaccination' || modal?.type === 'diary-entry' ||
        modal?.type === 'remove-vaccination' || modal?.type === 'remove-diary-entry') && (
        <HealthDialogs modal={modal} pets={state.pets} selectedId={selected?.id} today={today}
          updateHealth={updateHealth} onClose={() => setModal(null)} />
      )}
      {(modal?.type === 'clear' || modal?.type === 'delete') && (
        <Dialog title={modal.type === 'clear' ? 'Очистить демо-данные?' : `Удалить карточку «${modal.pet.name}»?`} onClose={() => setModal(null)}>
          <p className="dialog-description">
            {modal.type === 'clear'
              ? 'Удалятся только карточки с пометкой «Демо».'
              : 'Карточка будет удалена с этого устройства.'}
          </p>
          {dialogError && <p className="form-error" role="alert">{dialogError}</p>}
          <div className="dialog-actions">
            <button className="button secondary" type="button" data-initial-focus onClick={() => setModal(null)}>Отмена</button>
            <button className="button danger" type="button" onClick={removePets}>
              {modal.type === 'clear' ? 'Очистить демо' : 'Удалить карточку'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
