# Aero Navigator — Smart Flight Tracking & Weather-Aware Route Planning

Aero Navigator is a full-stack **MERN** (**MongoDB, Express.js, React.js, Node.js**) web application for exploring global airport information, tracking flights, monitoring live aviation weather, and visualizing weather-aware great-circle flight routes.

---

## Key Features

1. **Operations Dashboard** — Summarizes tracked flights, active flight feed mode (`Live API` vs `Sample Mode`), airport directory coverage, and live weather risk snapshots across major global hubs.
2. **Flight Search & Tracking** — Search flights by flight number, origin IATA, or destination IATA, and save or remove tracked flights in MongoDB.
3. **Interactive Weather-Aware Route Map** — Zero-dependency SVG world map rendering great-circle flight arcs (3D spherical linear interpolation), weather-risk color-coded segments (`Low`, `Moderate`, `High`), zoom controls, and clickable checkpoint weather inspection.
4. **Live Weather Monitoring** — Fetches real-time observations (temperature, wind speed, wind gusts, visibility, precipitation, cloud cover, WMO conditions) from the free **Open-Meteo** API.
5. **Weather Risk Alerts** — Transparent threshold-based risk engine flagging thunderstorms, freezing/heavy precipitation, fog, high winds/gusts, and low visibility.
6. **Airport Information Directory** — Searchable directory of 24 major global airports with IATA/ICAO codes, coordinates, elevation (ft/m), and timezones.
7. **Honest Data Source Labeling** — Live API data (`Open-Meteo`, optional `AviationStack`), MongoDB storage, local reference data, and demo sample flight data are always clearly badged in the UI.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, standard CSS with CSS custom properties
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas (with graceful fallback notices when `MONGODB_URI` is not yet configured)
- **External APIs:**
  - **Open-Meteo** (live weather, free & no API key required)
  - **AviationStack** (optional live flight feed when `FLIGHT_API_KEY` is provided; otherwise uses clearly labeled sample flights)

---

## Folder Structure

```text
aero-navigator/
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js                  # Server entry point
│       ├── app.js                    # Express app & route registration
│       ├── config/db.js              # MongoDB connection helper
│       ├── models/                   # Airport & TrackedFlight Mongoose schemas
│       ├── data/                     # Seed airports & clearly labeled sample flights
│       ├── scripts/seedAirports.js   # Idempotent airport database seeder
│       ├── services/                 # Airport, Weather, Flight, and Route business logic
│       ├── controllers/              # Request validation & JSON responses
│       ├── routes/                   # REST route definitions
│       └── middleware/errorHandler.js
└── client/
    ├── package.json
    ├── vite.config.js                # Proxies /api to http://localhost:5000
    └── src/
        ├── App.jsx                   # Tabbed layout & cross-page navigation
        ├── api/apiClient.js          # Fetch wrapper with consistent error handling
        ├── components/               # Reusable UI components (common, airports, weather, flights, map, dashboard)
        └── pages/                    # Dashboard, Flights, Route Map, Weather, Airports
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 18+ (tested on v24)
- **MongoDB Atlas** free cluster connection string (optional for initial local exploration, required for persistent MongoDB storage)

### 2. Configure the Backend (`server/`)
```bash
cd server
npm install
```
Copy `.env.example` to `.env` (or update `server/.env`) and add your MongoDB Atlas URI:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/aero-navigator?retryWrites=true&w=majority
FLIGHT_API_KEY=
```
Seed the airport reference collection into MongoDB Atlas:
```bash
npm run seed:airports
```
Start the Express API:
```bash
npm run dev
```

### 3. Configure & Run the Frontend (`client/`)
In a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifies Express API and MongoDB connection status |
| `GET` | `/api/dashboard` | Returns aggregated tracked flights, airport stats, and live hub weather |
| `GET` | `/api/airports?q=...` | Searches airports by IATA, ICAO, city, name, or country |
| `GET` | `/api/airports/:code` | Fetches details for a single IATA/ICAO airport |
| `GET` | `/api/weather?code=JFK` | Fetches live Open-Meteo weather & risk alerts for an airport or `lat`/`lon` |
| `GET` | `/api/flights/search` | Searches flights (`?flight=`, `?origin=`, `?destination=`) |
| `GET` | `/api/flights/tracked` | Lists user-tracked flights |
| `POST` | `/api/flights/tracked` | Saves a flight to the tracked watchlist |
| `DELETE` | `/api/flights/tracked/:flightNumber` | Removes a tracked flight |
| `GET` | `/api/routes/analyze?origin=JFK&destination=LHR` | Computes great-circle waypoints, distance, and live checkpoint weather risk |

---

## Data Transparency Policy

- **Weather & Route Checkpoints:** Always fetched live from Open-Meteo (`source: "live"`). If the external weather service is unreachable, the API reports an error rather than fabricating conditions.
- **Flight Schedules:** When `FLIGHT_API_KEY` is omitted, Aero Navigator serves a curated sample dataset explicitly tagged `source: "sample"` with a visible **Sample Data** badge in the UI.
