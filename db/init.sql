CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS parqueos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NOT NULL,
    latitud NUMERIC(9,6) NOT NULL,
    longitud NUMERIC(9,6) NOT NULL,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('publico', 'privado', 'techado', 'abierto')),
    tarifa_por_hora NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    horario VARCHAR(100),
    estado VARCHAR(20) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible', 'lleno')),
    geom GEOGRAPHY(Point, 4326) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_parqueos_geom ON parqueos USING GIST (geom);

INSERT INTO parqueos (nombre, descripcion, latitud, longitud, tipo, tarifa_por_hora, horario, estado, geom)
VALUES
(
    'Parqueo Central Zona 1',
    'Parqueo público cercano a oficinas y comercios del centro.',
    14.634915,
    -90.513284,
    'publico',
    10.00,
    'Lunes a domingo 6:00-22:00',
    'disponible',
    ST_SetSRID(ST_MakePoint(-90.513284, 14.634915), 4326)::geography
),
(
    'Parqueo Plaza Reforma',
    'Parqueo techado con acceso rápido a avenida principal.',
    14.603421,
    -90.515842,
    'techado',
    15.00,
    'Lunes a sábado 7:00-21:00',
    'disponible',
    ST_SetSRID(ST_MakePoint(-90.515842, 14.603421), 4326)::geography
),
(
    'Parqueo Express Zona 10',
    'Parqueo privado ideal para visitas cortas en zona comercial.',
    14.596801,
    -90.509447,
    'privado',
    20.00,
    'Lunes a domingo 24 horas',
    'lleno',
    ST_SetSRID(ST_MakePoint(-90.509447, 14.596801), 4326)::geography
),
(
    'Parqueo Abierto Terminal',
    'Espacio abierto con tarifa económica cerca de la terminal.',
    14.624950,
    -90.529880,
    'abierto',
    8.00,
    'Lunes a domingo 5:00-23:00',
    'disponible',
    ST_SetSRID(ST_MakePoint(-90.529880, 14.624950), 4326)::geography
),
(
    'Parqueo Norte Empresarial',
    'Parqueo techado cercano a edificios corporativos.',
    14.617200,
    -90.522600,
    'techado',
    18.00,
    'Lunes a viernes 6:30-20:30',
    'disponible',
    ST_SetSRID(ST_MakePoint(-90.522600, 14.617200), 4326)::geography
);
