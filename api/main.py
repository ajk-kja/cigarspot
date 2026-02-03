"""Cigarspot API - FastAPI backend for cigar inventory management."""

import sqlite3
from pathlib import Path
from contextlib import contextmanager
from typing import Optional
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

# Database path - use volume mount in Docker
DB_PATH = Path("/data/cigars.db") if Path("/data").exists() else Path("./data/cigars.db")
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Cigarspot API", version="1.0.0")


# Pydantic models
class CigarBase(BaseModel):
    brand: str
    name: str
    vitola: Optional[str] = None
    origin: Optional[str] = None
    wrapper: Optional[str] = None
    strength: Optional[str] = None  # mild, medium, full
    quantity: int = 1
    notes: Optional[str] = None
    location: Optional[str] = None  # humidor name/position
    humidor_id: Optional[int] = None
    row: Optional[int] = None
    col: Optional[int] = None
    purchase_date: Optional[str] = None
    price: Optional[float] = None


class CigarCreate(CigarBase):
    pass


class CigarUpdate(BaseModel):
    brand: Optional[str] = None
    name: Optional[str] = None
    vitola: Optional[str] = None
    origin: Optional[str] = None
    wrapper: Optional[str] = None
    strength: Optional[str] = None
    quantity: Optional[int] = None
    notes: Optional[str] = None
    location: Optional[str] = None
    humidor_id: Optional[int] = None
    row: Optional[int] = None
    col: Optional[int] = None
    purchase_date: Optional[str] = None
    price: Optional[float] = None


class Cigar(CigarBase):
    id: int
    created_at: str
    updated_at: str


class HumidorBase(BaseModel):
    name: str
    type: str = "cabinet"  # cabinet, shoebox, travel
    rows: int = 5
    cols: int = 10
    description: Optional[str] = None


class HumidorCreate(HumidorBase):
    pass


class Humidor(HumidorBase):
    id: int
    created_at: str


class SmokeLog(BaseModel):
    id: int
    cigar_id: int
    cigar_brand: str
    cigar_name: str
    smoked_at: str
    rating: Optional[int] = None
    notes: Optional[str] = None


class SmokeLogCreate(BaseModel):
    cigar_id: int
    rating: Optional[int] = None
    notes: Optional[str] = None


@contextmanager
def get_db():
    """Context manager for database connections."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    """Initialize database tables."""
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS cigars (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                brand TEXT NOT NULL,
                name TEXT NOT NULL,
                vitola TEXT,
                origin TEXT,
                wrapper TEXT,
                strength TEXT,
                quantity INTEGER DEFAULT 1,
                notes TEXT,
                location TEXT,
                humidor_id INTEGER,
                row INTEGER,
                col INTEGER,
                purchase_date TEXT,
                price REAL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (humidor_id) REFERENCES humidors(id)
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS humidors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                type TEXT DEFAULT 'cabinet',
                rows INTEGER DEFAULT 5,
                cols INTEGER DEFAULT 10,
                description TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS smoke_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cigar_id INTEGER,
                cigar_brand TEXT NOT NULL,
                cigar_name TEXT NOT NULL,
                smoked_at TEXT DEFAULT CURRENT_TIMESTAMP,
                rating INTEGER,
                notes TEXT
            )
        """)


# Initialize database on startup
init_db()


# API Routes - Cigars
@app.get("/api/cigars", response_model=list[Cigar])
def list_cigars():
    """List all cigars in inventory."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM cigars ORDER BY brand, name").fetchall()
        return [dict(row) for row in rows]


@app.post("/api/cigars", response_model=Cigar)
def create_cigar(cigar: CigarCreate):
    """Add a new cigar to inventory."""
    with get_db() as conn:
        now = datetime.utcnow().isoformat()
        cursor = conn.execute(
            """
            INSERT INTO cigars (brand, name, vitola, origin, wrapper, strength,
                               quantity, notes, location, humidor_id, row, col,
                               purchase_date, price, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                cigar.brand, cigar.name, cigar.vitola, cigar.origin, cigar.wrapper,
                cigar.strength, cigar.quantity, cigar.notes, cigar.location,
                cigar.humidor_id, cigar.row, cigar.col, cigar.purchase_date,
                cigar.price, now, now
            )
        )
        cigar_id = cursor.lastrowid
        row = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        return dict(row)


@app.get("/api/cigars/{cigar_id}", response_model=Cigar)
def get_cigar(cigar_id: int):
    """Get a specific cigar by ID."""
    with get_db() as conn:
        row = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Cigar not found")
        return dict(row)


@app.put("/api/cigars/{cigar_id}", response_model=Cigar)
def update_cigar(cigar_id: int, cigar: CigarUpdate):
    """Update a cigar's details."""
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Cigar not found")

        updates = cigar.model_dump(exclude_unset=True)
        if updates:
            updates["updated_at"] = datetime.utcnow().isoformat()
            set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
            values = list(updates.values()) + [cigar_id]
            conn.execute(f"UPDATE cigars SET {set_clause} WHERE id = ?", values)

        row = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        return dict(row)


@app.delete("/api/cigars/{cigar_id}")
def delete_cigar(cigar_id: int):
    """Remove a cigar from inventory."""
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Cigar not found")
        conn.execute("DELETE FROM cigars WHERE id = ?", (cigar_id,))
        return {"message": "Cigar deleted"}


@app.post("/api/cigars/{cigar_id}/smoke", response_model=SmokeLog)
def smoke_cigar(cigar_id: int, log: SmokeLogCreate):
    """Record smoking a cigar (decrements quantity, logs to history)."""
    with get_db() as conn:
        cigar = conn.execute("SELECT * FROM cigars WHERE id = ?", (cigar_id,)).fetchone()
        if not cigar:
            raise HTTPException(status_code=404, detail="Cigar not found")
        if cigar["quantity"] < 1:
            raise HTTPException(status_code=400, detail="No cigars left to smoke")

        # Decrement quantity
        new_qty = cigar["quantity"] - 1
        now = datetime.utcnow().isoformat()
        conn.execute(
            "UPDATE cigars SET quantity = ?, updated_at = ? WHERE id = ?",
            (new_qty, now, cigar_id)
        )

        # Log the smoke
        cursor = conn.execute(
            """
            INSERT INTO smoke_log (cigar_id, cigar_brand, cigar_name, smoked_at, rating, notes)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (cigar_id, cigar["brand"], cigar["name"], now, log.rating, log.notes)
        )

        row = conn.execute("SELECT * FROM smoke_log WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return dict(row)


# API Routes - Humidors
@app.get("/api/humidors", response_model=list[Humidor])
def list_humidors():
    """List all humidors."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM humidors ORDER BY name").fetchall()
        return [dict(row) for row in rows]


@app.post("/api/humidors", response_model=Humidor)
def create_humidor(humidor: HumidorCreate):
    """Create a new humidor."""
    with get_db() as conn:
        now = datetime.utcnow().isoformat()
        cursor = conn.execute(
            """
            INSERT INTO humidors (name, type, rows, cols, description, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (humidor.name, humidor.type, humidor.rows, humidor.cols, humidor.description, now)
        )
        row = conn.execute("SELECT * FROM humidors WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return dict(row)


@app.delete("/api/humidors/{humidor_id}")
def delete_humidor(humidor_id: int):
    """Delete a humidor."""
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM humidors WHERE id = ?", (humidor_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Humidor not found")
        # Clear humidor references from cigars
        conn.execute("UPDATE cigars SET humidor_id = NULL, row = NULL, col = NULL WHERE humidor_id = ?", (humidor_id,))
        conn.execute("DELETE FROM humidors WHERE id = ?", (humidor_id,))
        return {"message": "Humidor deleted"}


# API Routes - Smoke Log
@app.get("/api/smoke-log", response_model=list[SmokeLog])
def get_smoke_log():
    """Get smoke history."""
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM smoke_log ORDER BY smoked_at DESC").fetchall()
        return [dict(row) for row in rows]


# Serve static files (frontend)
static_path = Path(__file__).parent.parent / "ui" / "dist"
if static_path.exists():
    app.mount("/assets", StaticFiles(directory=static_path / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        """Serve the SPA for all non-API routes."""
        file_path = static_path / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(static_path / "index.html")
