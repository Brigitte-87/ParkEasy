const map = L.map("map").setView([14.6207, -90.5300], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const markersLayer = L.layerGroup().addTo(map);

const resultCount = document.getElementById("resultCount");
const resultsList = document.getElementById("resultsList");
const detailCard = document.getElementById("detailCard");

const statTotal = document.getElementById("statTotal");
const statDisponibles = document.getElementById("statDisponibles");
const statLlenos = document.getElementById("statLlenos");
const statMostrados = document.getElementById("statMostrados");

const detailNombre = document.getElementById("detailNombre");
const detailDescripcion = document.getElementById("detailDescripcion");
const detailTipo = document.getElementById("detailTipo");
const detailEstado = document.getElementById("detailEstado");
const detailTarifa = document.getElementById("detailTarifa");
const detailHorario = document.getElementById("detailHorario");
const detailLat = document.getElementById("detailLat");
const detailLng = document.getElementById("detailLng");
const detailDistancia = document.getElementById("detailDistancia");

const searchInput = document.getElementById("searchInput");
const tipoFilter = document.getElementById("tipoFilter");
const estadoFilter = document.getElementById("estadoFilter");

const cercaniaLat = document.getElementById("cercaniaLat");
const cercaniaLng = document.getElementById("cercaniaLng");
const cercaniaRadio = document.getElementById("cercaniaRadio");

const formParqueo = document.getElementById("formParqueo");
const nombre = document.getElementById("nombre");
const descripcion = document.getElementById("descripcion");
const tipo = document.getElementById("tipo");
const tarifa = document.getElementById("tarifa");
const horario = document.getElementById("horario");
const estado = document.getElementById("estado");
const latitud = document.getElementById("latitud");
const longitud = document.getElementById("longitud");

let ultimoListadoCompleto = [];

document.getElementById("btnFiltrar").addEventListener("click", aplicarFiltros);
document.getElementById("btnTodos").addEventListener("click", cargarTodos);
document.getElementById("btnCercanos").addEventListener("click", buscarCercanos);
document.getElementById("closeDetail").addEventListener("click", () => {
  detailCard.classList.add("hidden");
});

map.on("click", (e) => {
  latitud.value = e.latlng.lat.toFixed(6);
  longitud.value = e.latlng.lng.toFixed(6);
  cercaniaLat.value = e.latlng.lat.toFixed(6);
  cercaniaLng.value = e.latlng.lng.toFixed(6);
});

formParqueo.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    nombre: nombre.value.trim(),
    descripcion: descripcion.value.trim(),
    tipo: tipo.value,
    tarifa_por_hora: parseFloat(tarifa.value),
    horario: horario.value.trim(),
    estado: estado.value,
    latitud: parseFloat(latitud.value),
    longitud: parseFloat(longitud.value)
  };

  const response = await fetch("/api/parqueos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    alert("No se pudo guardar el parqueo.");
    return;
  }

  formParqueo.reset();
  await cargarTodos();
  alert("Parqueo guardado correctamente.");
});

function tipoBonito(valor) {
  const mapa = {
    publico: "Público",
    privado: "Privado",
    techado: "Techado",
    abierto: "Abierto"
  };
  return mapa[valor] || valor;
}

function estadoBonito(valor) {
  return valor === "lleno" ? "Lleno" : "Disponible";
}

function actualizarResumen(mostrados) {
  statMostrados.textContent = mostrados.length;
  statTotal.textContent = ultimoListadoCompleto.length;
  statDisponibles.textContent = ultimoListadoCompleto.filter(p => p.estado === "disponible").length;
  statLlenos.textContent = ultimoListadoCompleto.filter(p => p.estado === "lleno").length;
}

function abrirDetalle(parqueo) {
  detailNombre.textContent = parqueo.nombre;
  detailDescripcion.textContent = parqueo.descripcion;
  detailTipo.textContent = tipoBonito(parqueo.tipo);
  detailEstado.textContent = estadoBonito(parqueo.estado);
  detailTarifa.textContent = `Q ${Number(parqueo.tarifa_por_hora).toFixed(2)}/hora`;
  detailHorario.textContent = parqueo.horario || "No especificado";
  detailLat.textContent = parqueo.latitud;
  detailLng.textContent = parqueo.longitud;
  detailDistancia.textContent = parqueo.distancia_metros ? `${parqueo.distancia_metros} m` : "—";
  detailCard.classList.remove("hidden");
}

function pintarResultados(parqueos) {
  markersLayer.clearLayers();
  resultsList.innerHTML = "";
  resultCount.textContent = parqueos.length;
  actualizarResumen(parqueos);

  if (!parqueos.length) {
    resultsList.innerHTML = '<div class="result-item"><h4>Sin resultados</h4><p>No se encontraron parqueos.</p></div>';
    return;
  }

  const bounds = [];

  parqueos.forEach((parqueo) => {
    const marker = L.marker([parqueo.latitud, parqueo.longitud]).addTo(markersLayer);
    marker.on("click", () => abrirDetalle(parqueo));
    bounds.push([parqueo.latitud, parqueo.longitud]);

    const item = document.createElement("div");
    item.className = "result-item";
    item.innerHTML = `
      <h4>${parqueo.nombre}</h4>
      <span class="tag">${tipoBonito(parqueo.tipo)}</span>
      <span class="tag">${estadoBonito(parqueo.estado)}</span>
      <p>${parqueo.descripcion}</p>
      <small>Q ${Number(parqueo.tarifa_por_hora).toFixed(2)}/hora</small>
      ${parqueo.distancia_metros ? `<br><small>Distancia: ${parqueo.distancia_metros} m</small>` : ""}
    `;

    item.addEventListener("click", () => {
      map.setView([parqueo.latitud, parqueo.longitud], 16);
      abrirDetalle(parqueo);
    });

    resultsList.appendChild(item);
  });

  if (bounds.length) {
    map.fitBounds(bounds, { padding: [40, 40] });
  }
}

async function cargarTodos() {
  detailCard.classList.add("hidden");
  const response = await fetch("/api/parqueos");
  const data = await response.json();
  ultimoListadoCompleto = data;
  pintarResultados(data);
}

async function aplicarFiltros() {
  detailCard.classList.add("hidden");

  const params = new URLSearchParams();

  if (searchInput.value.trim()) params.append("q", searchInput.value.trim());
  if (tipoFilter.value) params.append("tipo", tipoFilter.value);
  if (estadoFilter.value) params.append("estado", estadoFilter.value);

  const response = await fetch(`/api/parqueos?${params.toString()}`);
  const data = await response.json();
  pintarResultados(data);
}

async function buscarCercanos() {
  detailCard.classList.add("hidden");

  if (!cercaniaLat.value || !cercaniaLng.value || !cercaniaRadio.value) {
    alert("Completa latitud, longitud y radio.");
    return;
  }

  const params = new URLSearchParams({
    lat: cercaniaLat.value,
    lng: cercaniaLng.value,
    radio: cercaniaRadio.value
  });

  const response = await fetch(`/api/parqueos/cercanos?${params.toString()}`);
  const data = await response.json();
  pintarResultados(data);
}

cargarTodos();
