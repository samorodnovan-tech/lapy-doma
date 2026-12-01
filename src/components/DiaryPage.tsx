import { Activity, NotebookPen, Pencil, Plus, Scale, Trash2 } from 'lucide-react'
import { dateLabel, shortDateLabel } from '../dates'
import { weightHistory, type DiaryEntry } from '../health'
import { weightLabel, type Pet } from '../pets'
import { PetPhoto } from './PetCard'

export function DiaryPage({ pet, onAdd, onEdit, onRemove }: {
  pet: Pet
  onAdd: () => void
  onEdit: (entry: DiaryEntry) => void
  onRemove: (entry: DiaryEntry) => void
}) {
  const entries = pet.health?.diary ?? []
  const newestFirst = [...entries].reverse().sort((a, b) => b.date.localeCompare(a.date))

  return (
    <>
      <a className="button quiet health-back" href="#pets">К питомцам</a>
      <div className="page-heading pets-heading diary-heading">
        <div>
          <h1>Дневник здоровья</h1>
          <div className="diary-profile"><PetPhoto pet={pet} className="option-photo" /> <strong>{pet.name}</strong></div>
        </div>
        <button className="button primary" type="button" onClick={onAdd}>
          <Plus size={20} aria-hidden="true" /> Добавить запись
        </button>
      </div>
      <div className="health-layout">
        <WeightChart entries={entries} />
        <section className="health-sheet" aria-labelledby="diary-entries">
          <h2 id="diary-entries">Записи</h2>
          {newestFirst.length ? (
            <div className="health-list">
              {newestFirst.map((entry) => (
                <article className="health-record" key={entry.id}>
                  <div className="record-header">
                    <span className="event-icon"><NotebookPen size={20} aria-hidden="true" /></span>
                    <h3><time dateTime={entry.date}>{dateLabel(entry.date)}</time></h3>
                  </div>
                  <dl className="record-values">
                    {entry.weight !== undefined && <div><dt>Вес</dt><dd>{weightLabel(entry.weight)}</dd></div>}
                    {entry.wellbeing && <div><dt>Самочувствие</dt><dd>{entry.wellbeing}</dd></div>}
                    {entry.appetite && <div><dt>Аппетит</dt><dd>{entry.appetite}</dd></div>}
                    {entry.visit && <div><dt>Заметка о визите</dt><dd>{entry.visit}</dd></div>}
                  </dl>
                  <div className="record-actions">
                    <button className="button quiet" type="button" onClick={() => onEdit(entry)}>
                      <Pencil size={16} aria-hidden="true" /> Редактировать
                    </button>
                    <button className="button quiet danger-text" type="button" onClick={() => onRemove(entry)}>
                      <Trash2 size={16} aria-hidden="true" /> Удалить
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="health-empty">Записей пока нет. Добавьте вес или заметку о здоровье питомца.</p>}
        </section>
      </div>
    </>
  )
}

function WeightChart({ entries }: { entries: DiaryEntry[] }) {
  const measurements = weightHistory(entries)
  const first = measurements[0]
  const latest = measurements.at(-1)

  return (
    <section className="health-sheet weight-sheet" aria-labelledby="weight-title">
      <h2 id="weight-title"><Activity size={21} aria-hidden="true" /> График веса</h2>
      {first && latest ? (
        <>
          <div className="latest-weight">
            <span className="fact-icon"><Scale size={19} aria-hidden="true" /></span>
            <div><span>Последнее измерение</span><strong>{weightLabel(latest.weight)}</strong></div>
            <time dateTime={latest.date}>{shortDateLabel(latest.date)}</time>
          </div>
          <WeightPlot measurements={measurements} />
        </>
      ) : <p className="health-empty">График появится после первой записи с весом.</p>}
    </section>
  )
}

function WeightPlot({ measurements }: { measurements: ReturnType<typeof weightHistory> }) {
  const first = measurements[0]
  const latest = measurements[measurements.length - 1]
  const weights = measurements.map(({ weight }) => weight)
  const min = Math.min(...weights)
  const max = Math.max(...weights)
  const padding = Math.max(0.1, (max - min) * 0.12)
  const bottom = Math.max(0, Math.floor((min - padding) * 10) / 10)
  const top = Math.ceil((max + padding) * 10) / 10
  const startTime = Date.parse(first.date)
  const span = Date.parse(latest.date) - startTime
  const points = measurements.map(({ date, weight }) => ({
    date,
    weight,
    x: span ? 7 + (Date.parse(date) - startTime) / span * 306 : 160,
    y: 7 + (top - weight) / (top - bottom) * 96,
  }))

  return (
    <div className="weight-plot" role="img" aria-label={`График веса. Измерений: ${points.length}. Минимум ${weightLabel(min)}, максимум ${weightLabel(max)}.`}>
      <div className="weight-axis" aria-hidden="true"><span>{weightLabel(top)}</span><span>{weightLabel(bottom)}</span></div>
      <div className="weight-series">
        <svg viewBox="0 0 320 110" preserveAspectRatio="none" aria-hidden="true">
          {[7, 55, 103].map((y) => <line className="weight-guide" key={y} x1="0" x2="320" y1={y} y2={y} />)}
          <polyline className="weight-line" points={points.map(({ x, y }) => `${x},${y}`).join(' ')} />
          {points.map(({ date, weight, x, y }) => (
            <circle className="weight-point" key={date} cx={x} cy={y} r="4">
              <title>{dateLabel(date)} · {weightLabel(weight)}</title>
            </circle>
          ))}
        </svg>
        <div className="weight-dates" aria-hidden="true">
          <span>{shortDateLabel(first.date)}</span>
          {latest.date !== first.date && <span>{shortDateLabel(latest.date)}</span>}
        </div>
      </div>
    </div>
  )
}
