# Cigarspot

A cigar inventory management app with humidor visualization. Track your collection, log smokes, and organize cigars by humidor location.

## Tech Stack

**Backend:**
- **FastAPI** - Python web framework
- **SQLite** - Embedded database (auto-initialized)
- **Pydantic** - Data validation

**Frontend:**
- **React** - UI framework
- **Zustand** - State management
- **Vite** - Build tool

## Quick Start (Docker)

```bash
# Build and run
docker compose up -d

# Access at http://localhost:8420
```

Data persists in the `cigarspot-data` Docker volume.

## API Endpoints

### Cigars
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cigars` | List all cigars |
| POST | `/api/cigars` | Add a new cigar |
| GET | `/api/cigars/{id}` | Get cigar details |
| PUT | `/api/cigars/{id}` | Update a cigar |
| DELETE | `/api/cigars/{id}` | Remove a cigar |
| POST | `/api/cigars/{id}/smoke` | Log smoking a cigar |

### Humidors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/humidors` | List all humidors |
| POST | `/api/humidors` | Create a humidor |
| DELETE | `/api/humidors/{id}` | Delete a humidor |

### Smoke Log
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/smoke-log` | Get smoke history |

## Development

**Backend:**
```bash
cd api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd ui
npm install
npm run dev
```

## Project Structure

```
cigarspot/
├── api/
│   ├── main.py          # FastAPI application
│   └── requirements.txt # Python dependencies
├── ui/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/  # React components
│   │   └── store/       # Zustand store
│   └── package.json
├── Dockerfile           # Multi-stage build
└── docker-compose.yml   # Standalone deployment
```

## Data Model

**Cigar fields:**
- brand, name, vitola, origin, wrapper, strength
- quantity, notes, location
- humidor_id, row, col (for grid positioning)
- purchase_date, price

**Humidor fields:**
- name, type (cabinet/shoebox/travel)
- rows, cols (grid dimensions)
- description

## Production Deployment

This app is deployed via the [public-gateway](https://github.com/ajk-kja/public-gateway) stack:

- **URL:** https://cigarspot.ilgailu.com
- **Stack:** `~/public-gateway` on VPS
- **Routing:** Cloudflare → Caddy → nginx → cigarspot container

The `docker-compose.yml` in this repo is for standalone/development use. For production, the app runs through the public-gateway stack with persistent data in a Docker volume.

## License

MIT
