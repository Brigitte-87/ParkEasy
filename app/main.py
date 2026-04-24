from typing import Optional, Literal

from fastapi import FastAPI, Request, Query, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from database import fetch_all, fetch_one, execute_and_return_one

app = FastAPI(title="ParkEasy")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


class ParqueoCreate(BaseModel):
    nombre: str = Field(..., min_length=3, max_length=120)
    descripcion: str = Field(..., min_length=5)
    latitud: float
    longitud: float
    tipo: Literal["publico", "privado", "techado", "abierto"]
    tarifa_por_hora: float = Field(..., ge=0)
    horario: Optional[str] = ""
    estado: Literal["disponible", "lleno"] = "disponible"


BASE_SELECT = """
SELECT
    id,
    nombre,
    descripcion,
    latitud::float8 AS latitud,
    longitud::float8 AS longitud,
    tipo,
    tarifa_por_hora::float8 AS tarifa_por_hora,
    COALESCE(horario, '') AS horario,
    estado
FROM parqueos
"""


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/parqueos")
def listar_parqueos(
    q: Optional[str] = Query(default=None),
    tipo: Optional[str] = Query(default=None),
    estado: Optional[str] = Query(default=None),
):
    condiciones = []
    params = []

    if q:
        condiciones.append("(LOWER(nombre) LIKE LOWER(%s) OR LOWER(descripcion) LIKE LOWER(%s))")
        params.extend([f"%{q}%", f"%{q}%"])

    if tipo:
        condiciones.append("tipo = %s")
        params.append(tipo)

    if estado:
        condiciones.append("estado = %s")
        params.append(estado)

    query = BASE_SELECT
    if condiciones:
        query += " WHERE " + " AND ".join(condiciones)
    query += " ORDER BY id ASC;"

    return fetch_all(query, tuple(params))


@app.get("/api/parqueos/{parqueo_id}")
def obtener_parqueo(parqueo_id: int):
    query = BASE_SELECT + " WHERE id = %s;"
    parqueo = fetch_one(query, (parqueo_id,))
    if not parqueo:
        raise HTTPException(status_code=404, detail="Parqueo no encontrado")
    return parqueo


@app.get("/api/parqueos/cercanos")
def parqueos_cercanos(
    lat: float = Query(...),
    lng: float = Query(...),
    radio: float = Query(..., gt=0, le=20000),
):
    query = """
    SELECT
        id,
        nombre,
        descripcion,
        latitud::float8 AS latitud,
        longitud::float8 AS longitud,
        tipo,
        tarifa_por_hora::float8 AS tarifa_por_hora,
        COALESCE(horario, '') AS horario,
        estado,
        ROUND(
            ST_Distance(
                geom,
                ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography
            )
        )::int AS distancia_metros
    FROM parqueos
    WHERE ST_DWithin(
        geom,
        ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography,
        %s
    )
    ORDER BY ST_Distance(
        geom,
        ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography
    );
    """
    params = (lng, lat, lng, lat, radio, lng, lat)
    return fetch_all(query, params)


@app.post("/api/parqueos")
def crear_parqueo(data: ParqueoCreate):
    query = """
    INSERT INTO parqueos (
        nombre,
        descripcion,
        latitud,
        longitud,
        tipo,
        tarifa_por_hora,
        horario,
        estado,
        geom
    )
    VALUES (
        %s, %s, %s, %s, %s, %s, %s, %s,
        ST_SetSRID(ST_MakePoint(%s, %s), 4326)::geography
    )
    RETURNING
        id,
        nombre,
        descripcion,
        latitud::float8 AS latitud,
        longitud::float8 AS longitud,
        tipo,
        tarifa_por_hora::float8 AS tarifa_por_hora,
        COALESCE(horario, '') AS horario,
        estado;
    """

    params = (
        data.nombre,
        data.descripcion,
        data.latitud,
        data.longitud,
        data.tipo,
        data.tarifa_por_hora,
        data.horario,
        data.estado,
        data.longitud,
        data.latitud,
    )

    return execute_and_return_one(query, params)
