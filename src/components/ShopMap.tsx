import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { control, divIcon, latLngBounds, map as createMap, marker, type Map as LeafletMap, type Marker } from 'leaflet'
import {
  CenteredTextSymbolizer, GeomType, leafletLayer, LineLabelSymbolizer, LineSymbolizer, PolygonSymbolizer,
  type LabelRule, type PaintRule,
} from 'protomaps-leaflet'
import 'leaflet/dist/leaflet.css'
import { districts, type PetShop, type Point } from '../data/alanyaShops'

const tileCatalog = 'https://tiles.openfreemap.org/planet'
const majorRoads = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary'])

const paintRules: PaintRule[] = [
  { dataLayer: 'landcover', symbolizer: new PolygonSymbolizer({ fill: '#e7ebdc' }) },
  { dataLayer: 'park', symbolizer: new PolygonSymbolizer({ fill: '#dbe8d2' }) },
  { dataLayer: 'water', symbolizer: new PolygonSymbolizer({ fill: '#c4dce4' }) },
  { dataLayer: 'waterway', symbolizer: new LineSymbolizer({ color: '#c4dce4', width: 2 }) },
  { dataLayer: 'building', minzoom: 14, symbolizer: new PolygonSymbolizer({ fill: '#e5dfd5', stroke: '#d8d2c7', width: 0.6 }) },
  { dataLayer: 'transportation', filter: (_, feature) => feature.geomType === GeomType.Line,
    symbolizer: new LineSymbolizer({ color: '#d4cec1', width: (zoom) => zoom >= 15 ? 4 : 2.25, lineCap: 'round' }) },
  { dataLayer: 'transportation', filter: (_, feature) => feature.geomType === GeomType.Line,
    symbolizer: new LineSymbolizer({ color: '#ffffff', width: (zoom) => zoom >= 15 ? 3 : 1.4, lineCap: 'round' }) },
  { dataLayer: 'transportation', filter: (_, feature) => feature.geomType === GeomType.Line && majorRoads.has(String(feature.props.class)),
    symbolizer: new LineSymbolizer({ color: '#e1cda8', width: (zoom) => zoom >= 15 ? 3 : 1.8, lineCap: 'round' }) },
]

const labelRules: LabelRule[] = [
  { dataLayer: 'place', symbolizer: new CenteredTextSymbolizer({ font: 'bold 12px sans-serif', fill: '#445346', stroke: '#fffefa', width: 2 }) },
  { dataLayer: 'transportation_name', minzoom: 14,
    symbolizer: new LineLabelSymbolizer({ font: '10px sans-serif', fill: '#5b574e', stroke: '#fffefa', width: 2, offset: 3 }) },
]

type MapStatus = 'loading' | 'ready' | 'error'
type TileCatalog = { tiles: string[]; maxzoom: number }

export function ShopMap({ shops, center, position, selected, onSelect }: {
  shops: PetShop[]
  center: Point
  position?: Point
  selected?: { shop: PetShop }
  onSelect: (shop: PetShop) => void
}) {
  const canvas = useRef<HTMLDivElement>(null)
  const map = useRef<LeafletMap | null>(null)
  const markers = useRef<Marker[]>([])
  const locationMarker = useRef<Marker | null>(null)
  const [status, setStatus] = useState<MapStatus>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!canvas.current) return
    const instance = createMap(canvas.current, {
      center: districts.mahmutlar.center,
      zoom: 14,
      minZoom: 6,
      maxZoom: 18,
      attributionControl: false,
      zoomControl: false,
      scrollWheelZoom: false,
    })
    map.current = instance
    control.zoom({ position: 'topright', zoomInTitle: 'Приблизить', zoomOutTitle: 'Отдалить' }).addTo(instance)
    const controller = new AbortController()

    async function loadMap() {
      try {
        const response = await fetch(tileCatalog, { signal: controller.signal })
        if (!response.ok) throw new Error('Каталог карты недоступен.')
        const { tiles, maxzoom }: TileCatalog = await response.json()
        if (!tiles?.[0] || !Number.isFinite(maxzoom)) throw new Error('Каталог карты пуст.')
        if (controller.signal.aborted) return
        const base = leafletLayer({
          url: tiles[0],
          maxDataZoom: maxzoom,
          maxZoom: 18,
          backgroundColor: '#f2efe7',
          paintRules,
          labelRules,
          noWrap: true,
        })
        base.on('load', () => setStatus('ready'))
        base.on('tileerror', () => setStatus('error'))
        base.addTo(instance)
      } catch {
        if (!controller.signal.aborted) setStatus('error')
      }
    }

    const onOffline = () => setStatus('error')
    window.addEventListener('offline', onOffline)
    void loadMap()

    return () => {
      controller.abort()
      window.removeEventListener('offline', onOffline)
      instance.remove()
      markers.current = []
      locationMarker.current = null
      map.current = null
    }
  }, [attempt])

  useEffect(() => {
    const instance = map.current
    if (!instance) return

    if (shops.length > 1) {
      instance.fitBounds(latLngBounds(shops), { padding: [40, 40], maxZoom: 15, animate: false })
    } else {
      instance.setView(shops[0] ?? center, 14, { animate: false })
    }
  }, [attempt, center, shops])

  useEffect(() => {
    const instance = map.current
    if (!instance) return

    for (const pin of markers.current) pin.remove()
    markers.current = shops.map((shop) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'shop-pin'
      button.title = shop.name
      button.setAttribute('aria-label', shop.name)
      button.dataset.shopId = shop.id
      button.addEventListener('click', () => onSelect(shop))
      const icon = divIcon({ className: 'shop-pin-wrap', html: button, iconSize: [44, 44], iconAnchor: [22, 22] })
      return marker(shop, { icon, keyboard: false }).addTo(instance)
    })
  }, [attempt, shops, onSelect])

  useEffect(() => {
    const instance = map.current
    if (!instance) return

    if (!position) {
      locationMarker.current?.remove()
      locationMarker.current = null
    } else if (locationMarker.current) {
      locationMarker.current.setLatLng(position)
    } else {
      const icon = divIcon({ className: 'shop-location-marker', html: '', iconSize: [18, 18] })
      locationMarker.current = marker(position, { icon, interactive: false, keyboard: false, title: 'Ваша геопозиция' }).addTo(instance)
      if (!instance.getBounds().contains(position)) instance.setView(position, 14, { animate: false })
    }
  }, [attempt, position])

  useEffect(() => {
    for (const pin of markers.current) {
      const button = pin.getElement()?.querySelector('button')
      button?.setAttribute('aria-pressed', String(button.dataset.shopId === selected?.shop.id))
    }
    const instance = map.current
    if (selected && instance) {
      instance.setView(selected.shop, Math.max(instance.getZoom(), 15))
    }
  }, [attempt, selected, shops])

  return (
    <section className="shop-map-panel" aria-label="Карта зоомагазинов">
      <div className="shop-map-viewport">
        <div className="shop-map-canvas" key={attempt} ref={canvas} />
        {status === 'loading' && (
          <div className="map-layer-status" role="status">
            <MapPin size={23} aria-hidden="true" />
            <span>Загружаем карту…</span>
          </div>
        )}
      </div>
      <div className="map-credit">
        <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>
        <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      </div>
      {status === 'error' && (
        <div className="map-load-error">
          <p role="status">Карта загрузилась не полностью. Проверьте интернет. Адреса доступны в списке.</p>
          <button className="button secondary" type="button" onClick={() => { setStatus('loading'); setAttempt((value) => value + 1) }}>
            Повторить
          </button>
        </div>
      )}
    </section>
  )
}
