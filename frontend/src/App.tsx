import { useEffect, useState } from 'react'
import WeatherPanel from './components/WeatherPanel'

type ApiStatus = 'checking' | 'online' | 'offline'

const badgeColors: Record<ApiStatus, string> = {
  online: 'bg-green-500',
  offline: 'bg-red-500',
  checking: 'bg-yellow-500',
}

function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const response = await fetch('/health')
        if (response.ok) {
          setApiStatus('online')
        } else {
          setApiStatus('offline')
        }
      } catch {
        setApiStatus('offline')
      }
    }

    checkApiStatus()
    const interval = setInterval(checkApiStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const statusLabel: Record<ApiStatus, string> = {
    online: 'Online',
    offline: 'Offline',
    checking: 'Verificando...',
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 p-4">
      {/* Status flutuante */}
      <div className="fixed top-4 right-4 flex items-center gap-2 px-3 py-2 bg-secondary/50 rounded-full backdrop-blur-sm">
        <span className={`w-3 h-3 rounded-full ${badgeColors[apiStatus]} animate-pulse`} />
        <span className="text-sm font-medium text-foreground">{statusLabel[apiStatus]}</span>
      </div>

      <h1 className="text-4xl font-bold text-foreground">☁️ Soft Weather</h1>
      <WeatherPanel />
    </div>
  )
}

export default App
