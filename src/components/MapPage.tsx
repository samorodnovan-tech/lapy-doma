import { Component, lazy, Suspense, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { LocateFixed, MapPin, Route, ShoppingBasket } from 'lucide-react'
import { alanyaShops, defaultDistrict, districts, type District, type PetShop } from '../data/alanyaShops'
import { distanceLabel, distanceMeters, routeUrl } from '../geo'
import { useOnline } from './useOnline'
import { useLiveLocation } from './useLiveLocation'

const ShopMap = lazy(() => import('./ShopMap').then(({ ShopMap }) => ({ default: ShopMap })))

export function MapPage() {
  const online = useOnline()
  const [district, setDistrict] = useState<District>(defaultDistrict)
  const [selected, setSelected] = useState<{ shop: PetShop }>()
  const { tracking, location, toggle } = useLiveLocation()
  const mapRegion = useRef<HTMLDivElement>(null)
  const shops = useMemo(() => alanyaShops.filter((shop) => district === 'all' || shop.district === district), [district])
  const position = location.state === 'active' ? location.position : undefined
  const nearAlanya = position && alanyaShops.some((shop) => distanceMeters(position, shop) < 25_000)
  const results = shops.map((shop) => ({ shop, distance: position ? distanceMeters(position, shop) : undefined }))
  if (position) results.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))

  const selectShop = useCallback((shop: PetShop) => setSelected({ shop }), [])

  function showOnMap(shop: PetShop) {
    selectShop(shop)
    mapRegion.current?.scrollIntoView({ block: 'nearest' })
  }

  let status = 'Выберите район или включите геопозицию, чтобы увидеть расстояния по прямой.'
  if (location.state === 'waiting') status = 'Определяем геопозицию. Разрешите доступ в браузере, если появится запрос.'
  if (location.state === 'error') status = location.message
  if (location.state === 'active') {
    const accuracy = location.position.accuracy
    const accuracyLabel = accuracy < 10 ? 'менее 10 м' : `около ${distanceLabel(accuracy)}`
    if (location.delayed) status = 'Обновление геопозиции задерживается. Показываем последнюю полученную точку.'
    else if (nearAlanya) status = `Геопозиция обновляется · точность ${accuracyLabel}`
    else status = 'Ваша геопозиция далеко от Аланьи. Карта показывает район с магазинами из подборки.'
  }

  return (
    <>
      <div className="page-heading">
        <h1>Карта</h1>
        <p className="page-intro">Зоомагазины в Аланье, Турция.</p>
      </div>
      <div className="shop-filters">
        <label className="shop-district">
          Район
          <select value={district} onChange={(event) => { setDistrict(event.target.value as District); setSelected(undefined) }}>
            {Object.entries(districts).map(([id, area]) => <option key={id} value={id}>{area.label}</option>)}
          </select>
        </label>
        <button className={`button ${tracking ? 'secondary' : 'primary'}`} type="button" onClick={toggle}>
          <LocateFixed size={20} aria-hidden="true" /> {tracking ? 'Остановить геолокацию' : 'Рядом со мной'}
        </button>
        <p className="shop-location-status" role="status">{status}</p>
      </div>
      <div className="map-layout">
        <div ref={mapRegion} className="map-region">
          {online ? <MapLoadBoundary>
            <Suspense fallback={<div className="map-loading" role="status">Загружаем карту…</div>}>
              <ShopMap shops={shops} center={districts[district].center} position={nearAlanya ? position : undefined}
                selected={selected} onSelect={selectShop} />
            </Suspense>
          </MapLoadBoundary> : (
            <div className="map-loading" role="status">
              <MapPin size={24} aria-hidden="true" />
              <p>Для карты и маршрута нужен интернет. Адреса магазинов доступны ниже.</p>
            </div>
          )}
        </div>
        <section className="health-sheet shop-list" aria-labelledby="shop-list-title">
          <h2 id="shop-list-title">{nearAlanya ? 'Ближайшие магазины' : 'Магазины'}</h2>
          {results.length ? (
            <>
              {position && <p className="shop-list-note">Расстояния по прямой от вашей геопозиции.</p>}
              <ul className="shop-cards">
                {results.map(({ shop, distance }) => (
                  <li className={`shop-card${selected?.shop.id === shop.id ? ' is-active' : ''}`} key={shop.id}>
                    <div className="shop-card-header">
                      <span className="event-icon"><ShoppingBasket size={20} aria-hidden="true" /></span>
                      <div>
                        <h3>{shop.name}</h3>
                        <p><a href={shop.source} target="_blank" rel="noreferrer">{shop.address}</a></p>
                        <p>{districts[shop.district].label}, Аланья</p>
                      </div>
                    </div>
                    {distance !== undefined && <p className="shop-distance"><MapPin size={16} aria-hidden="true" /> {distanceLabel(distance)}</p>}
                    <div className="shop-actions">
                      {online && <button className="button quiet" type="button" onClick={() => showOnMap(shop)} aria-label={`На карте: ${shop.name}`}>На карте</button>}
                      {online && <a className="button secondary" href={routeUrl(shop)} target="_blank" rel="noreferrer" aria-label={`Маршрут: ${shop.name}`}>
                        <Route size={17} aria-hidden="true" /> Маршрут
                      </a>}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="health-empty">
              <p>Для этого района пока нет проверенных магазинов.</p>
              <button className="button secondary" type="button" onClick={() => { setDistrict('all'); setSelected(undefined) }}>
                Показать всю Аланью
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

class MapLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <p className="map-loading" role="status">Карта недоступна. Проверьте интернет и обновите страницу. Адреса есть в списке.</p>
    }
    return this.props.children
  }
}
