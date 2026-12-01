import { useEffect, useState } from 'react'
import type { Point } from '../data/alanyaShops'

type Position = Point & { accuracy: number }

type LiveLocation =
  | { state: 'idle' }
  | { state: 'waiting' }
  | { state: 'active'; position: Position; delayed?: boolean }
  | { state: 'error'; message: string }

export function useLiveLocation() {
  const [location, setLocation] = useState<LiveLocation>({ state: 'idle' })
  const tracking = location.state === 'waiting' || location.state === 'active'

  useEffect(() => {
    if (!tracking) return
    let watching = true
    let receivedPosition = false

    function fail(message: string) {
      if (!watching) return
      watching = false
      setLocation((previous) => previous.state === 'idle' ? previous : { state: 'error', message })
    }

    let watchId: number
    try {
      watchId = navigator.geolocation.watchPosition(
        ({ coords }) => {
          if (!watching) return
          receivedPosition = true
          setLocation((previous) => previous.state === 'idle' || previous.state === 'error' ? previous : {
            state: 'active',
            position: { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy },
          })
        },
        ({ code }) => {
          if (!watching) return
          if (code === 1) {
            fail('Доступ к геопозиции закрыт. Разрешите его в браузере или выберите район.')
          } else if (receivedPosition) {
            setLocation((previous) => previous.state === 'active' ? { ...previous, delayed: true } : previous)
          } else {
            fail('Геопозиция пока недоступна. Попробуйте ещё раз или выберите район.')
          }
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 5000 },
      )
    } catch {
      fail('Браузер не смог запустить геолокацию. Выберите район вручную.')
      return
    }

    return () => {
      watching = false
      navigator.geolocation.clearWatch(watchId)
    }
  }, [tracking])

  function toggle() {
    if (tracking) {
      setLocation({ state: 'idle' })
    } else if (!window.isSecureContext || !navigator.geolocation) {
      setLocation({ state: 'error', message: 'Геолокация недоступна в этом браузере. Выберите район вручную.' })
    } else {
      setLocation({ state: 'waiting' })
    }
  }

  return { tracking, location, toggle }
}
