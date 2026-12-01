import { useEffect, useState } from 'react'
import { Download, Smartphone } from 'lucide-react'
import { registerSW } from 'virtual:pwa-register'
import { Dialog } from './Dialog'

type InstallPrompt = Event & { prompt: () => Promise<unknown> }

export function InstallPanel({ visible }: { visible: boolean }) {
  const [prompt, setPrompt] = useState<InstallPrompt>()
  const [showHelp, setShowHelp] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [refresh, setRefresh] = useState<() => void>()
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true)
  const available = import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setPrompt(event as InstallPrompt)
    }
    const onInstalled = () => { setInstalled(true); setPrompt(undefined) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    if (!available) return
    const update = registerSW({
      immediate: true,
      onOfflineReady: () => setReady(true),
      onNeedRefresh: () => setRefresh(() => () => { void update(true) }),
      onRegisterError: () => setFailed(true),
    })
    const onController = () => setReady(Boolean(navigator.serviceWorker.controller))
    onController()
    navigator.serviceWorker.addEventListener('controllerchange', onController)
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onController)
  }, [available])

  async function install() {
    if (!prompt) { setShowHelp(true); return }
    setPrompt(undefined)
    try {
      await prompt.prompt()
    } catch {
      setShowHelp(true)
    }
  }

  if (!visible) return null

  return (
    <section className="install-panel" aria-label="Установка и офлайн-доступ">
      <span className="install-icon"><Smartphone size={20} aria-hidden="true" /></span>
      <p role="status">
        {refresh ? 'Доступна новая версия' : ready ? 'Готово к работе офлайн' : failed
          ? 'Не удалось подготовить офлайн-доступ' : available ? 'Готовим офлайн-доступ…' : 'Установка из собранной версии по HTTPS или на localhost'}
      </p>
      {refresh ? <button type="button" className="button secondary" onClick={refresh}>Обновить</button>
        : !installed && <button type="button" className="button secondary" onClick={() => { void install() }}>
          <Download size={17} aria-hidden="true" /> Установить
        </button>}
      {showHelp && (
        <Dialog title="Добавить «Лапы дома»" onClose={() => setShowHelp(false)}>
          <ul className="install-help">
            <li><strong>iPhone</strong> · В Safari нажмите «Поделиться» → «На экран “Домой”» → «Добавить».</li>
            <li><strong>Android</strong> · В меню Chrome выберите «Добавить на главный экран» или «Установить приложение».</li>
            <li><strong>Mac</strong> · В Safari выберите «Файл» → «Добавить в Dock». В Chrome ищите пункт установки в меню браузера.</li>
          </ul>
          {!available && <p className="dialog-description">Для телефона откройте собранную версию по HTTPS. Инструкцию по запуску с Mac можно найти в README.</p>}
        </Dialog>
      )}
    </section>
  )
}
