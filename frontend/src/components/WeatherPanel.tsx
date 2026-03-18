import { useState, useEffect, useCallback, type FormEvent } from 'react'

interface WeatherLocation {
  name: string
  country: string
  region?: string
  latitude: number
  longitude: number
}

interface WeatherCurrent {
  temperature: number
  windspeed: number
  humidity: number
  weathercode: number
  is_day: number
}

interface WeatherData {
  location: WeatherLocation
  current: WeatherCurrent
}

const weatherIcons: Record<number, string> = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌧️', 63: '🌧️', 65: '🌧️',
  71: '🌨️', 73: '🌨️', 75: '❄️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
}

const weatherDescriptions: Record<number, string> = {
  0: 'Céu limpo', 1: 'Predominantemente limpo', 2: 'Parcialmente nublado', 3: 'Nublado',
  45: 'Nevoeiro', 48: 'Nevoeiro com geada',
  51: 'Garoa leve', 53: 'Garoa moderada', 55: 'Garoa intensa',
  61: 'Chuva leve', 63: 'Chuva moderada', 65: 'Chuva forte',
  71: 'Neve leve', 73: 'Neve moderada', 75: 'Neve forte',
  80: 'Pancadas leves', 81: 'Pancadas moderadas', 82: 'Pancadas fortes',
  95: 'Tempestade', 96: 'Tempestade com granizo', 99: 'Tempestade com granizo forte',
}

export default function WeatherPanel() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)

  const fetchWeather = useCallback(async (params: string) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/weather?${params}`)
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erro ao buscar clima')
      }
      const data: WeatherData = await res.json()
      setWeather(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setWeather(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!city.trim()) return
    fetchWeather(`city=${encodeURIComponent(city.trim())}`)
  }

  const handleGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocalização não suportada pelo navegador')
      return
    }
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        fetchWeather(`lat=${latitude}&lon=${longitude}`)
        setGeoLoading(false)
      },
      () => {
        setError('Não foi possível obter sua localização')
        setGeoLoading(false)
      },
      { timeout: 10000 }
    )
  }, [fetchWeather])

  // Try geolocation on mount
  useEffect(() => {
    handleGeolocation()
  }, [handleGeolocation])

  const icon = weather ? (weatherIcons[weather.current.weathercode] ?? '🌡️') : ''
  const description = weather ? (weatherDescriptions[weather.current.weathercode] ?? 'Desconhecido') : ''

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Search form */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Digite uma cidade..."
          className="flex-1 px-4 py-2 rounded-lg bg-secondary text-foreground border border-border placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={loading || !city.trim()}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? '...' : 'Buscar'}
        </button>
        <button
          type="button"
          onClick={handleGeolocation}
          disabled={geoLoading}
          title="Usar minha localização"
          className="px-3 py-2 rounded-lg bg-accent text-accent-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          📍
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">
          {error}
        </div>
      )}

      {/* Weather card */}
      {weather && (
        <div className="rounded-2xl bg-card border border-border p-6 shadow-lg">
          {/* Location */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-semibold text-card-foreground">
              {weather.location.name}
            </h2>
            <p className="text-sm text-muted-foreground">
              {[weather.location.region, weather.location.country].filter(Boolean).join(', ')}
            </p>
          </div>

          {/* Main temp */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="text-6xl">{icon}</span>
            <div>
              <p className="text-5xl font-bold text-card-foreground">
                {Math.round(weather.current.temperature)}°C
              </p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <span className="text-lg">💧</span>
              <div>
                <p className="text-xs text-muted-foreground">Umidade</p>
                <p className="text-sm font-medium text-card-foreground">{weather.current.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <span className="text-lg">💨</span>
              <div>
                <p className="text-xs text-muted-foreground">Vento</p>
                <p className="text-sm font-medium text-card-foreground">{weather.current.windspeed} km/h</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && !weather && (
        <div className="rounded-2xl bg-card border border-border p-6 shadow-lg animate-pulse">
          <div className="h-6 bg-secondary rounded w-1/2 mx-auto mb-4" />
          <div className="h-16 bg-secondary rounded w-2/3 mx-auto mb-6" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-14 bg-secondary rounded" />
            <div className="h-14 bg-secondary rounded" />
          </div>
        </div>
      )}
    </div>
  )
}
