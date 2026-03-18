# PRD — Painel de Clima
**Versão:** 1.0  
**Data:** 15 de março de 2026  
**Status:** Pronto para implementação

---

## 1. Visão do Produto

Aplicação web full-stack para consulta de clima em tempo real. O usuário digita uma cidade (ou permite geolocalização automática) e visualiza condições meteorológicas atuais com alta qualidade de apresentação visual, feedbacks de estado claros e uma camada de personalidade que torna a experiência memorável.

---

## 2. Público-alvo

Usuário brasileiro que acessa pelo navegador (desktop ou mobile) e quer saber o clima atual de qualquer cidade de forma rápida, sem instalar aplicativo.

---

## 3. Objetivos e Métricas de Sucesso

| Objetivo | Métrica |
|---|---|
| Exibir dados météo em < 2s após busca | Tempo de resposta `GET /api/weather` ≤ 1,5s (p95) |
| Zero chamadas externas partindo do frontend | Nenhum `fetch` para domínios externos no DevTools Network |
| Cobertura de testes ≥ 80% nas camadas críticas | Relatório de coverage do Vitest |
| UI sem erros de TypeScript | `tsc --noEmit` retorna código 0 |
| Responsividade completa | Layout funcional em 375px, 768px e 1280px |

---

## 4. Arquitetura

```
Navegador (React 19 + Vite)
    └── /api/* proxy → Express (Node.js + TS, porta 3000)
            ├── GET /api/weather?city=<nome>
            └── GET /api/weather?lat=<lat>&lon=<lon>&city=<nome>&country=<país>
                    ├── geocoding-api.open-meteo.com  (cidade → coordenadas)
                    └── api.open-meteo.com            (coordenadas → clima)
```

> O frontend nunca chama APIs externas diretamente.

---

## 5. Correção Pré-requisito

**Proxy do Vite desatualizado** — `frontend/vite.config.ts` só proxeia `/health`. Adicionar antes de qualquer implementação:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:3000',
    '/health': 'http://localhost:3000',
  },
}
```

---

## 6. Backend

### 6.1 Tipos — `backend/src/types/weather.ts`

```ts
export interface GeoResult {
  name: string
  country: string
  latitude: number
  longitude: number
  admin1?: string
}

export interface WeatherData {
  city: string
  country: string
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  windDirection: number
  weatherCode: number
  description: string
  precipitation: number
  uvIndex: number
  isDay: boolean
}
```

### 6.2 Serviços

#### `backend/src/services/geocoding.ts`
- Função: `getCityCoordinates(city: string): Promise<GeoResult>`
- Endpoint: `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=pt`
- Lança `Error('CITY_NOT_FOUND')` quando `results` estiver vazio

#### `backend/src/services/weather.ts`
- Função: `getWeatherByCoords(lat, lon, city, country): Promise<WeatherData>`
- Endpoint: `https://api.open-meteo.com/v1/forecast` com parâmetros:
  ```
  current=temperature_2m,apparent_temperature,relative_humidity_2m,
          wind_speed_10m,wind_direction_10m,weather_code,precipitation,
          uv_index,is_day
  &hourly=temperature_2m,precipitation_probability
  &daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum
  &forecast_days=5&timezone=auto
  ```
- Mapear `weather_code` → `description` em português (WMO codes: 0=Céu limpo, 1-3=Parcialmente nublado, 45/48=Névoa, 51-67=Chuva, 71-77=Neve, 80-82=Pancadas, 95=Trovoada)

### 6.3 Rota — `backend/src/routes/weather.ts`

| Rota | Query params | Respostas |
|---|---|---|
| `GET /api/weather` | `city=<string>` | 200, 400, 404, 502 |
| `GET /api/weather` | `lat=<number>&lon=<number>&city=<string>&country=<string>` | 200, 400, 502 |

**Validações obrigatórias no handler:**
- Strip HTML tags e limite `city` a 100 caracteres
- Rejeitar `city` vazio após trim → 400
- Capturar `CITY_NOT_FOUND` → 404 `{ error: 'Cidade não encontrada' }`
- Capturar erros de rede/API externa → 502 `{ error: 'Serviço meteorológico indisponível' }`

Registrar em `backend/src/index.ts`:
```ts
import weatherRoutes from './routes/weather'
app.use('/api', weatherRoutes)
```

---

## 7. Frontend

### 7.1 Hook — `frontend/src/hooks/useWeather.ts`

```ts
type WeatherState = {
  data: WeatherData | null
  isLoading: boolean
  error: string | null
  fetchByCity: (city: string) => Promise<void>
  fetchByCoords: (lat: number, lon: number) => Promise<void>
}
```

- Chama `fetch('/api/weather?...')` — nunca APIs externas
- Gerencia os 3 estados: `isLoading`, `data`, `error`
- `fetchByCoords` monta query `?lat=&lon=&city=&country=`

### 7.2 Componentes

#### `SearchBar.tsx`
- Input de texto com debounce de 300ms
- Dispara busca ao pressionar `Enter` ou clicar no botão
- Exibe chips das **últimas 5 cidades** buscadas (persistido em `localStorage`)
- Clicar num chip repete a busca daquela cidade

#### `WeatherPanel.tsx`
Exibir todos os campos de `WeatherData`:
- Temperatura atual em destaque + sensação térmica
- Ícone/emoji animado baseado em `weatherCode`
- Umidade, velocidade e direção do vento
- Precipitação e índice UV
- Badge "☀️ Dia" / "🌙 Noite" baseado em `isDay`

#### `HourlyForecast.tsx`
- Carrossel horizontal com temperatura das próximas 12h
- Usa dados `hourly` retornados pela API

#### `DailyForecast.tsx`
- 5 cards com temperatura máxima/mínima e ícone do dia
- Usa dados `daily` retornados pela API

#### `WeatherSkeleton.tsx`
- Loading state com `animate-pulse` do Tailwind
- Simula o layout de `WeatherPanel` durante o fetch

### 7.3 Estados obrigatórios da UI

| Estado | O que renderizar |
|---|---|
| **Idle** | Tela de boas-vindas centralizada com `SearchBar` e instrução |
| **Loading** | `WeatherSkeleton` — 3 cards pulsantes |
| **Error** | Mensagem de erro inline com ícone — sem `alert()` ou modal nativo |
| **Success** | `WeatherPanel` + `HourlyForecast` + `DailyForecast` |

### 7.4 Geolocalização
- Ao montar o app, chamar `navigator.geolocation.getCurrentPosition`
- Se aprovado: chamar `fetchByCoords` automaticamente
- Se negado ou falhar: exibir estado **Idle** sem mensagem de erro

### 7.5 UX e Design *(acionar a skill `frontend-design`)*

- **Background dinâmico:** gradiente frio (azul → cinza escuro) para ≤ 15°C; gradiente quente (âmbar → laranja) para ≥ 28°C; neutro para temperaturas intermediárias
- **Tipografia:** fonte serif para o número da temperatura principal; sans-serif para labels e dados secundários
- **Transições:** `transition-all duration-500` ao trocar cidade ou estado
- **Responsividade:** 1 coluna em mobile (< 640px), 2 colunas em tablet, layout expandido em desktop
- **Tema:** respeitar variáveis CSS já configuradas (`bg-background`, `text-foreground`, `bg-card`)
- **shadcn/ui:** usar `Button`, `Input`, `Card`, `Badge` importados de `@/components/ui/`
- **Acessibilidade:** `aria-label` nos botões de ação, contraste WCAG AA

---

## 8. Features de Personalidade ("Camada LOL")

Implementar como componente `WeatherPersonality.tsx`, renderizado abaixo do painel principal:

| Feature | Lógica de ativação | Copy de exemplo |
|---|---|---|
| 🍖 **Churrascômetro** | Barra 0–100%: `temp > 22 && precipitation < 1 && uvIndex <= 8` | "Aptidão para churrasco: 87%" |
| 👗 **Roupa do Dia** | `< 10°C` → casaco; `10–20°C` → moletom; `20–28°C` → camiseta; `> 28°C` → short+chinelo | "Hoje: short e muito desânimo" |
| ☔ **Alerta do Almoço** | `precipitation > 0` && hora atual 11h–14h | "Vai chover na hora do almoço! ☔" |
| 😈 **Mood do Clima** | Mensagem sarcástica baseada em `weatherCode` + temperatura extrema | "33°C? Parabéns, você mora numa fritadeira" |
| 🌡️ **Queimômetro UV** | `Math.round(200 / (uvIndex * 3 + 1))` minutos para queimar | "Você queima em ~18 min sem protetor" |

---

## 9. Unidades Configuráveis

Toggle persistido em `localStorage`:
- **Temperatura:** °C / °F
- **Vento:** km/h / mph

Conversão feita no frontend após receber os dados (Open-Meteo retorna SI por padrão).

---

## 10. Testes Unitários

### 10.1 Setup Backend
Instalar: `vitest`, `supertest`, `@types/supertest`, `@vitest/coverage-v8`

Adicionar em `backend/package.json`:
```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

### 10.2 Casos de teste — Backend

**`backend/src/__tests__/weather.route.test.ts`**
- `GET /api/weather` sem `city` → 400
- `GET /api/weather?city=` (vazio) → 400
- `GET /api/weather?city=CidadeQueNaoExiste999` → 404
- `GET /api/weather?city=London` com mock de fetch → 200 + shape de `WeatherData`
- `GET /api/weather?city=London` com fetch mockado para lançar erro → 502

**`backend/src/__tests__/geocoding.service.test.ts`**
- `getCityCoordinates('Paris')` com fetch mockado → retorna `GeoResult` válido
- `getCityCoordinates('xxxinvalid')` com resposta vazia → lança `CITY_NOT_FOUND`

**`backend/src/__tests__/weather.service.test.ts`**
- Mapeia `weather_code: 0` → `"Céu limpo"`
- Mapeia `weather_code: 95` → `"Trovoada"`
- `getWeatherByCoords` com fetch mockado → retorna `WeatherData` completo

### 10.3 Setup Frontend
Instalar: `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `@vitest/coverage-v8`

Adicionar em `frontend/package.json`:
```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

Configurar em `frontend/vite.config.ts`:
```ts
test: {
  environment: 'jsdom',
  setupFiles: ['./src/__tests__/setup.ts'],
  globals: true,
}
```

### 10.4 Casos de teste — Frontend

**`frontend/src/__tests__/useWeather.test.ts`**
- Estado inicial: `{ data: null, isLoading: false, error: null }`
- `fetchByCity('London')`: `isLoading` vai a `true` → após resolve vai a `false` com `data` preenchido
- `fetchByCity('invalid')` com fetch retornando 404 → `error` preenchido, `data` permanece `null`

**`frontend/src/__tests__/WeatherPanel.test.tsx`**
- Renderiza temperatura da cidade mockada no DOM
- Renderiza badge "Dia" quando `isDay: true`
- Renderiza badge "Noite" quando `isDay: false`
- Não renderiza quando `data` é `null`

**`frontend/src/__tests__/SearchBar.test.tsx`**
- `onSearch` é chamado ao pressionar `Enter`
- `onSearch` é chamado ao clicar no botão de busca
- Input vazio: `onSearch` não é chamado

---

## 11. Segurança

- `city` no backend: strip de HTML tags, limite 100 chars, trim, rejeitar vazio
- Nenhum secret ou API key exposto — Open-Meteo é pública e sem autenticação
- `Access-Control-Allow-Origin: *` apenas em desenvolvimento; restringir em produção via variável de ambiente
- Não logar cidades buscadas em produção (dados pessoais indiretos por LGPD)

---

## 12. Estrutura de Arquivos Final

```
backend/src/
  index.ts                          ← registrar /api routes aqui
  routes/
    weather.ts                      ← GET /api/weather
  services/
    geocoding.ts
    weather.ts
  types/
    weather.ts
  __tests__/
    weather.route.test.ts
    geocoding.service.test.ts
    weather.service.test.ts

frontend/src/
  hooks/
    useWeather.ts
  components/
    WeatherPanel.tsx
    WeatherSkeleton.tsx
    SearchBar.tsx
    HourlyForecast.tsx
    DailyForecast.tsx
    WeatherPersonality.tsx
    ui/                             ← shadcn/ui: Button, Input, Card, Badge
  __tests__/
    setup.ts
    useWeather.test.ts
    WeatherPanel.test.tsx
    SearchBar.test.tsx
  App.tsx                           ← orquestra estados idle/loading/error/success
```

---

## 13. Ordem de Implementação

| # | Tarefa | Depende de |
|---|---|---|
| 1 | Corrigir proxy `/api` em `vite.config.ts` | — |
| 2 | Criar tipos em `backend/src/types/weather.ts` | — |
| 3 | Implementar `geocoding.ts` e `weather.ts` services | 2 |
| 4 | Implementar rota `GET /api/weather` e registrar | 2, 3 |
| 5 | Implementar `useWeather.ts` hook | 2 |
| 6 | Implementar `SearchBar.tsx` | — |
| 7 | Implementar `WeatherPanel`, `Skeleton`, `Hourly`, `Daily` | 2 |
| 8 | Implementar `WeatherPersonality.tsx` | 7 |
| 9 | Montar `App.tsx` com gestão de estados | 5, 6, 7, 8 |
| 10 | Configurar e escrever testes (back + front em paralelo) | 4, 9 |
| 11 | Validação final: `tsc --noEmit`, `npm test`, review visual | 10 |

---

## 14. Critérios de Aceite

- [ ] `GET /api/weather?city=Porto+Alegre` retorna JSON com todos os campos de `WeatherData`
- [ ] Frontend exibe temperatura, sensação térmica, umidade, vento, precipitação e UV
- [ ] Skeleton aparece durante o loading; nenhum layout shift ao receber dados
- [ ] Geolocalização pré-preenche a busca sem erros no console
- [ ] Histórico de 5 cidades persiste após refresh da página
- [ ] Previsão de 5 dias e próximas 12h são exibidas
- [ ] Background muda com a temperatura
- [ ] `npm test` passa sem falhas em backend e frontend
- [ ] `tsc --noEmit` retorna código 0 em ambas as camadas
- [ ] Layout funciona em 375px (iPhone SE) e 1280px (desktop)
