import express, { Express, NextFunction, Request, Response } from 'express';

const app: Express = express();
const PORT = process.env.PORT || 3000;

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// ── Weather endpoint ──────────────────────────────────────────────
interface GeoResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface WeatherResponse {
  location: { name: string; country: string; region?: string; latitude: number; longitude: number };
  current: {
    temperature: number;
    windspeed: number;
    humidity: number;
    weathercode: number;
    is_day: number;
  };
}

const weatherDescriptions: Record<number, string> = {
  0: 'Céu limpo',
  1: 'Predominantemente limpo',
  2: 'Parcialmente nublado',
  3: 'Nublado',
  45: 'Nevoeiro',
  48: 'Nevoeiro com geada',
  51: 'Garoa leve',
  53: 'Garoa moderada',
  55: 'Garoa intensa',
  61: 'Chuva leve',
  63: 'Chuva moderada',
  65: 'Chuva forte',
  71: 'Neve leve',
  73: 'Neve moderada',
  75: 'Neve forte',
  80: 'Pancadas leves',
  81: 'Pancadas moderadas',
  82: 'Pancadas fortes',
  95: 'Tempestade',
  96: 'Tempestade com granizo leve',
  99: 'Tempestade com granizo forte',
};

app.get('/api/weather', async (req: Request, res: Response) => {
  try {
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const latParam = typeof req.query.lat === 'string' ? req.query.lat : '';
    const lonParam = typeof req.query.lon === 'string' ? req.query.lon : '';

    let latitude: number;
    let longitude: number;
    let locationName: string;
    let country: string;
    let region: string | undefined;

    if (latParam && lonParam) {
      latitude = parseFloat(latParam);
      longitude = parseFloat(lonParam);
      if (isNaN(latitude) || isNaN(longitude)) {
        res.status(400).json({ error: 'Coordenadas inválidas' });
        return;
      }
      // Reverse geocoding: use coordinates to get a location name
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=_&latitude=${latitude}&longitude=${longitude}&count=1&language=pt`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json() as { results?: GeoResult[] };
      locationName = geoData.results?.[0]?.name ?? `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      country = geoData.results?.[0]?.country ?? '';
      region = geoData.results?.[0]?.admin1;
    } else if (city) {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json() as { results?: GeoResult[] };

      if (!geoData.results || geoData.results.length === 0) {
        res.status(404).json({ error: 'Cidade não encontrada' });
        return;
      }

      const geo = geoData.results[0];
      latitude = geo.latitude;
      longitude = geo.longitude;
      locationName = geo.name;
      country = geo.country;
      region = geo.admin1;
    } else {
      res.status(400).json({ error: 'Informe o parâmetro "city" ou "lat" e "lon"' });
      return;
    }

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json() as {
      current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        weather_code: number;
        wind_speed_10m: number;
        is_day: number;
      };
    };

    const current = weatherData.current;

    const result: WeatherResponse = {
      location: { name: locationName, country, region, latitude, longitude },
      current: {
        temperature: current.temperature_2m,
        windspeed: current.wind_speed_10m,
        humidity: current.relative_humidity_2m,
        weathercode: current.weather_code,
        is_day: current.is_day,
      },
    };

    res.json(result);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar dados do clima' });
  }
});

app.get('/api/weather/describe', (_req: Request, res: Response) => {
  res.json(weatherDescriptions);
});

// Start server
app.listen(PORT, () => {
  console.log(`⚡️[server]: Server is running at http://localhost:${PORT}`);
});