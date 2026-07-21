/**
 * Presentación geográfica de los resultados mediante Leaflet.
 */
let mapa = null;
let marcadorUsuario = null;
const marcadores = new Map();

/** Crea el contenido del globo sin insertar HTML procedente de los datos. */
function crearContenidoEmergente(restaurante) {
    const contenedor = document.createElement('div');
    const nombre = document.createElement('strong');
    const detalle = document.createElement('p');

    nombre.textContent = restaurante.nombre;
    detalle.textContent = `${restaurante.valoracion} ★ · ${restaurante.distrito}`;
    detalle.style.margin = '5px 0 0';
    contenedor.append(nombre, detalle);
    return contenedor;
}

function agregarMarcadores(restaurantes) {
    const limites = [];

    restaurantes.forEach((restaurante) => {
        if (!Number.isFinite(restaurante.latitud) || !Number.isFinite(restaurante.longitud)) return;

        const posicion = [restaurante.latitud, restaurante.longitud];
        const marcador = L.marker(posicion).addTo(mapa);
        marcador.bindPopup(crearContenidoEmergente(restaurante));
        marcadores.set(restaurante.id, marcador);
        limites.push(posicion);
    });

    // Ajusta el mapa a todos los resultados sin alejarse demasiado.
    if (limites.length > 1) mapa.fitBounds(limites, { padding: [35, 35], maxZoom: 14 });
}

function iniciarMapa() {
    const contenedor = document.getElementById('mapa-principal');
    if (!contenedor || typeof L === 'undefined') return;

    mapa = L.map(contenedor).setView(window.DATOS_SMART_RESTO.coordenadasCentro, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; colaboradores de OpenStreetMap',
        maxZoom: 19,
    }).addTo(mapa);
    agregarMarcadores(window.DATOS_SMART_RESTO.restaurantes);
}

function resaltarMarcador(identificador) {
    marcadores.get(identificador)?.openPopup();
}

function restablecerMarcador(identificador) {
    marcadores.get(identificador)?.closePopup();
}

function mostrarUbicacionUsuario(latitud, longitud, precision) {
    if (!mapa) return;
    if (marcadorUsuario) mapa.removeLayer(marcadorUsuario);

    marcadorUsuario = L.circleMarker([latitud, longitud], {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1,
    }).addTo(mapa).bindPopup(`Tu ubicación (precisión aproximada: ${Math.round(precision)} m)`);
    mapa.setView([latitud, longitud], 15);
    marcadorUsuario.openPopup();
}

document.addEventListener('DOMContentLoaded', iniciarMapa);

// API mínima que utiliza el módulo de controles.
window.mapaSmartResto = {
    acercar: () => mapa?.zoomIn(),
    alejar: () => mapa?.zoomOut(),
    mostrarUbicacionUsuario,
};
window.resaltarMarcador = resaltarMarcador;
window.restablecerMarcador = restablecerMarcador;
