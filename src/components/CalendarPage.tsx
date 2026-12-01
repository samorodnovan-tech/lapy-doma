import { useState } from 'react'
import { CalendarDays, CalendarHeart, Pencil, Plus, Trash2 } from 'lucide-react'
import { dateLabel, monthLabel, shiftMonth } from '../dates'
import { eventLabel, type CalendarEvent, type VaccinationRecord } from '../health'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function CalendarPage({ records, events, today, hasPets, onAdd, onEdit, onRemove }: {
  records: VaccinationRecord[]
  events: CalendarEvent[]
  today: string
  hasPets: boolean
  onAdd: () => void
  onEdit: (record: VaccinationRecord) => void
  onRemove: (record: VaccinationRecord) => void
}) {
  const newestFirst = [...records].sort((a, b) => b.vaccination.date.localeCompare(a.vaccination.date))

  return (
    <>
      <div className="page-heading pets-heading">
        <div>
          <h1>Календарь</h1>
          <p className="page-intro">Прививки и даты следующих визитов.</p>
        </div>
        {hasPets && (
          <button className="button primary" type="button" onClick={onAdd}>
            <Plus size={20} aria-hidden="true" /> Добавить прививку
          </button>
        )}
      </div>
      <div className="health-layout">
        <MonthView events={events} today={today} />
        <section className="health-sheet" aria-labelledby="vaccinations-title">
          <h2 id="vaccinations-title">Прививки</h2>
          {!hasPets ? (
            <div className="health-empty">
              <p>Добавьте питомца, чтобы записать его прививки.</p>
              <a className="button secondary" href="#pets">Перейти к питомцам</a>
            </div>
          ) : newestFirst.length ? (
            <div className="health-list">
              {newestFirst.map((record) => (
                <article className="health-record" key={record.petId + ':' + record.vaccination.id}>
                  <div className="record-header">
                    <span className="event-icon"><CalendarHeart size={20} aria-hidden="true" /></span>
                    <div>
                      <h3>{record.vaccination.name}</h3>
                      <p>{record.petName}</p>
                    </div>
                  </div>
                  <dl className="record-values">
                    <div>
                      <dt>Дата прививки</dt>
                      <dd><time dateTime={record.vaccination.date}>{dateLabel(record.vaccination.date)}</time></dd>
                    </div>
                    {record.vaccination.nextVisit && (
                      <div>
                        <dt>Следующий визит</dt>
                        <dd><time dateTime={record.vaccination.nextVisit}>{dateLabel(record.vaccination.nextVisit)}</time></dd>
                      </div>
                    )}
                  </dl>
                  <div className="record-actions">
                    <button className="button quiet" type="button" onClick={() => onEdit(record)}>
                      <Pencil size={16} aria-hidden="true" /> Редактировать
                    </button>
                    <button className="button quiet danger-text" type="button" onClick={() => onRemove(record)}>
                      <Trash2 size={16} aria-hidden="true" /> Удалить
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="health-empty">Записей пока нет. Добавьте первую прививку питомца.</p>}
        </section>
      </div>
    </>
  )
}

function MonthView({ events, today }: { events: CalendarEvent[]; today: string }) {
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selectedDate, setSelectedDate] = useState<string>()
  const first = new Date(`${month}-01`)
  const offset = (first.getUTCDay() + 6) % 7
  const end = new Date(first)
  end.setUTCMonth(first.getUTCMonth() + 1, 0)
  const daysInMonth = end.getUTCDate()
  const byDate = new Map<string, CalendarEvent[]>()
  for (const event of events) {
    if (!event.date.startsWith(month)) continue
    const dayEvents = byDate.get(event.date) ?? []
    dayEvents.push(event)
    byDate.set(event.date, dayEvents)
  }
  const selectedEvents = selectedDate ? byDate.get(selectedDate) : undefined

  function move(offset: number) {
    setMonth(shiftMonth(month, offset))
    setSelectedDate(undefined)
  }

  return (
    <section className="health-sheet month-sheet" aria-labelledby="calendar-month">
      <div className="month-controls">
        <button type="button" className="button quiet" aria-label="Предыдущий месяц" onClick={() => move(-1)}>Назад</button>
        <h2 id="calendar-month" aria-live="polite">{monthLabel(month)}</h2>
        <button type="button" className="button quiet" aria-label="Следующий месяц" onClick={() => move(1)}>Вперёд</button>
      </div>
      <div className="month-grid">
        {weekdays.map((weekday) => <span className="weekday" key={weekday}>{weekday}</span>)}
        {Array.from({ length: offset }, (_, index) => <span aria-hidden="true" key={`blank-${index}`} />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1
          const date = `${month}-${String(day).padStart(2, '0')}`
          const dayEvents = byDate.get(date) ?? []
          const kinds = [...new Set(dayEvents.map(({ kind }) => kind))]
          const className = `month-day${date === today ? ' is-today' : ''}`

          return dayEvents.length ? (
            <button type="button" className={className} key={date} aria-current={date === today ? 'date' : undefined}
              aria-pressed={date === selectedDate} aria-label={`${dateLabel(date)}. ${kinds.map((kind) => eventLabel[kind]).join(', ')}`}
              onClick={() => setSelectedDate(date)}>
              {day}
              <span className="day-marks" aria-hidden="true">
                {kinds.map((kind) => <i key={kind} className={`event-mark ${kind}`} />)}
              </span>
            </button>
          ) : <time key={date} className={className} dateTime={date} aria-current={date === today ? 'date' : undefined}>{day}</time>
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="event-mark vaccination" /> Прививка</span>
        <span><i className="event-mark visit" /> Следующий визит</span>
      </div>
      {selectedDate && selectedEvents && (
        <div className="calendar-day-details" aria-live="polite">
          <h3><CalendarDays size={18} aria-hidden="true" /> {dateLabel(selectedDate)}</h3>
          <ul>
            {selectedEvents.map(({ record, kind }) => (
              <li key={`${record.petId}:${record.vaccination.id}:${kind}`}>
                <b>{eventLabel[kind]}</b>
                <span>{record.petName} · {record.vaccination.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
