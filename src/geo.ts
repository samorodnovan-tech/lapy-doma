import type { Point } from './data/alanyaShops'

const localNumber = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
const radians = Math.PI / 180

export function distanceMeters(from: Point, to: Point) {
  const latDelta = (to.lat - from.lat) * radians
  const lngDelta = (to.lng - from.lng) * radians
  const square = Math.sin(latDelta / 2) ** 2 +
    Math.cos(from.lat * radians) * Math.cos(to.lat * radians) * Math.sin(lngDelta / 2) ** 2

  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, square)))
}

export function distanceLabel(meters: number) {
  if (meters < 10) return 'менее 10 м'
  if (meters < 1000) return `${localNumber.format(Math.round(meters / 10) * 10)} м`
  return `${localNumber.format(meters / 1000)} км`
}

export function routeUrl(to: Point) {
  const params = new URLSearchParams({ api: '1', destination: `${to.lat},${to.lng}` })
  return `https://www.google.com/maps/dir/?${params}`
}
