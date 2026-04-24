# ParkEasy

**ParkEasy** es una aplicación web geoespacial para registrar, consultar y ubicar parqueos públicos y privados en un mapa interactivo.

## Descripción del proyecto

La aplicación permite visualizar parqueos en un mapa, filtrarlos por tipo y estado, buscarlos por cercanía a una coordenada específica y registrar nuevos parqueos desde una interfaz web amigable.

## Características principales

- Registro de nuevos parqueos
- Visualización de parqueos en mapa interactivo
- Búsqueda por nombre
- Filtro por tipo de parqueo
- Filtro por estado
- Búsqueda por cercanía usando coordenadas y radio en metros
- Carga inicial de datos de ejemplo
- Persistencia de datos mediante volúmenes Docker
- Acceso desde navegador a través de un proxy reverso
## Tecnologías utilizadas

### Base de datos
- PostgreSQL
- PostGIS

### Backend
- Python
- FastAPI
- Psycopg

### Frontend
- HTML
- CSS
- JavaScript
- Leaflet

### Proxy web
- Nginx

### Contenerización y orquestación
- Docker
- Docker Compose

## Arquitectura del sistema

El sistema está compuesto por tres servicios principales:

1. **db**
   Contenedor de PostgreSQL con extensión PostGIS para almacenar la información geográfica de los parqueos.

2. **app**
   Contenedor del servidor de aplicaciones desarrollado con FastAPI. Expone la API y sirve la interfaz web.

3. **proxy**
   Contenedor de Nginx que actúa como proxy reverso y punto de entrada único al sistema.
   ## Estructura del proyecto

```text
ParkEasy/
├── docker-compose.yml
├── .env
├── .env.example
├── README.md
├── app/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── seed.py
│   ├── templates/
│   │   └── index.html
│   └── static/
│       ├── css/
│       │   └── styles.css
│       └── js/
│           └── app.js
├── nginx/
│   ├── Dockerfile
│   └── nginx.conf
└── db/
    └── init.sql

## Cómo detener el proyecto

```bash
docker compose down
## Red Docker utilizada

El sistema utiliza una red definida por el usuario:

- `parkeasy_net`

Esta red permite la comunicación interna entre los servicios `db`, `app` y `proxy`.

## Seeding inicial

Al levantar el sistema por primera vez, se ejecuta el script `db/init.sql`, el cual:

- crea la extensión `postgis`
- crea la tabla `parqueos`
- crea el índice geoespacial
- inserta al menos 5 registros de ejemplo

## Datos que maneja el sistema

Cada parqueo contiene la siguiente información:

- Nombre
- Descripción
- Latitud
- Longitud
- Tipo de parqueo
- Tarifa por hora
- Horario
- Estado
- Geometría geoespacial
## Funcionalidades del sistema

### 1. Explorar parqueos
Permite listar todos los parqueos registrados.

### 2. Buscar y filtrar
Permite filtrar por:
- nombre
- tipo
- estado

### 3. Búsqueda por cercanía
Permite encontrar parqueos cercanos a una coordenada dada, indicando:
- latitud
- longitud
- radio en metros

### 4. Registro de parqueos
Permite ingresar un nuevo parqueo desde la interfaz web.
## Endpoints principales

### Interfaz web
- `GET /`

### Salud del servicio
- `GET /api/health`

### Listar parqueos
- `GET /api/parqueos`

### Obtener parqueo por ID
- `GET /api/parqueos/{id}`

### Buscar parqueos cercanos
- `GET /api/parqueos/cercanos?lat=...&lng=...&radio=...`

### Registrar un nuevo parqueo
- `POST /api/parqueos`

## Puertos utilizados

- **8080** → acceso a la aplicación mediante Nginx
- **8000** → servicio interno de FastAPI
- **5432** → servicio interno de PostgreSQL
## Justificación de tecnologías

- **PostgreSQL + PostGIS:** permite almacenar y consultar información geográfica de manera eficiente.
- **FastAPI:** facilita la construcción rápida de una API REST moderna y ligera.
- **Nginx:** funciona como proxy reverso y punto de entrada único al sistema.
- **Docker Compose:** permite levantar y gestionar todos los servicios de forma centralizada.

## Pruebas realizadas

Durante el desarrollo se verificó lo siguiente:

- levantamiento exitoso de contenedores
- acceso a la aplicación desde `localhost:8080`
- carga inicial de registros
- funcionamiento de filtros
- búsqueda por cercanía
- registro de nuevos parqueos
- persistencia de datos mediante volumen Docker

## Posibles mejoras futuras

- edición y eliminación de parqueos
- autenticación de usuarios
- carga de imágenes por parqueo
- mapa totalmente local sin dependencias externas
- HTTPS con certificados autofirmados
- panel administrativo

## Autora

Proyecto desarrollado por **Nelly López** como práctica académica para el curso de **Sistemas Operativos / Docker**.

## Licencia

Uso académico.
