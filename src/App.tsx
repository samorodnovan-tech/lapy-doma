import { useEffect, useRef, useState } from 'react'
import { CalendarDays, House, MapPin, PawPrint, Plus, Sparkles } from 'lucide-react'
import { Dialog } from './components/Dialog'
import { FeedingForm } from './components/FeedingForm'
import { PetCard } from './components/PetCard'
import { PetForm } from './components/PetForm'
import { NoPets, Today } from './components/Today'
import type { FeedingPlan } from './feeding'
import type { Pet, PetDetails } from './pets'
import { activePet, loadState, saveState, type PetState } from './storage'

const sections = [
  { key: 'today', label: 'Сегодня', icon: House },
  { key: 'pets', label: 'Питомцы', icon: PawPrint },
  { key: 'calendar', label: 'Календарь', icon: CalendarDays },
  { key: 'map', label: 'Карта', icon: MapPin },
] as const

type Page = (typeof sections)[number]['key']
type Modal = { type: 'add' } | { type: 'clear' } | { type: 'edit'; pet: Pet } | { type: 'delete'; pet: Pet } | { type: 'feeding'; pet: Pet }

function currentPage(): Page {
  return sections.find(({ key }) => '#' + key === window.location.hash)?.key ?? 'today'
}

export default function App() {
  const [data, setData] = useState(loadState)
  const [page, setPage] = useState(currentPage)
  const [modal, setModal] = useState<Modal | null>(null)
  const [dialogError, setDialogError] = useState('')
  const focusCard = useRef<string>(null)
  const main = useRef<HTMLElement>(null)
  const { state, error } = data
  const selected = activePet(state)
  const hasDemo = state.pets.some((pet) => pet.demo)

  useEffect(() => {
    const onHashChange = () => setPage(currentPage())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (page === 'pets' && focusCard.current) {
      document.getElementById(`pet-${focusCard.current}`)?.focus()
      focusCard.current = null
    }
  }, [page])

  function persist(next: PetState) {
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
    const id = edited?.id ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join('-')
    const pet = { ...edited, ...details, id }
    const pets = edited
      ? state.pets.map((existing) => existing.id === id ? pet : existing)
      : [...state.pets, pet]
    const saved = persist({ pets, selectedId: edited ? selected?.id ?? id : id })
    if (saved) setModal(null)
    return saved
  }

  function saveFeeding(id: string, feeding: FeedingPlan) {
    const pets = state.pets.map((pet) => pet.id === id ? { ...pet, feeding } : pet)
    const saved = persist({ ...state, pets })
    if (saved) setModal(null)
    return saved
  }

  function selectPet(pet: Pet) {
    if (pet.id === selected?.id) return
    if (!persist({ ...state, selectedId: pet.id })) {
      setData({ state, error: 'Не удалось сохранить выбор. Проверьте настройки браузера.' })
    }
  }

  function removePets() {
    const pets = modal?.type === 'delete'
      ? state.pets.filter((pet) => pet.id !== modal.pet.id)
      : state.pets.filter((pet) => !pet.demo)
    const next = { pets, selectedId: selected?.id ?? null }
    if (!persist({ ...next, selectedId: activePet(next)?.id ?? null })) {
      setDialogError('Не удалось сохранить изменения. Проверьте настройки браузера.')
      return
    }
    setModal(null)
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }))
  }

  const pendingSection = page === 'calendar' || page === 'map'
    ? sections.find((section) => section.key === page)
    : undefined
  const PendingIcon = pendingSection?.icon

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
          <Today selected={selected} pets={state.pets} onSelect={selectPet}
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
        {pendingSection && PendingIcon && (
          <>
            <div className="page-heading"><h1>{pendingSection.label}</h1></div>
            <section className="empty-state">
              <span className="empty-icon"><PendingIcon size={32} aria-hidden="true" /></span>
              <h2>{page === 'calendar' ? 'Здесь будет календарь прививок' : 'Здесь будет карта зоомагазинов'}</h2>
              <p>Этот раздел появится на одном из следующих этапов.</p>
            </section>
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Разделы приложения">
        <div className="nav-inner">
          {sections.map(({ key, label, icon: Icon }) => (
            <a key={key} href={`#${key}`} aria-current={page === key ? 'page' : undefined}>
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
