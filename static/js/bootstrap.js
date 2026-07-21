/**
 * Lee el puente de datos generado por Jinja.
 *
 * Mantener el JSON en atributos data-* evita mezclar lógica JavaScript dentro
 * de la plantilla y permite que este archivo se valide de forma independiente.
 */
function leerJson(elemento, atributo, valorAlternativo) {
    if (!elemento || !elemento.dataset[atributo]) return valorAlternativo;

    try {
        return JSON.parse(elemento.dataset[atributo]);
    } catch (error) {
        console.error(`No se pudo interpretar data-${atributo}:`, error);
        return valorAlternativo;
    }
}

const contenedorDatos = document.getElementById('datos-aplicacion');

window.DATOS_SMART_RESTO = {
    coordenadasCentro: leerJson(contenedorDatos, 'coordenadas', [-8.1118, -79.0287]),
    restaurantes: leerJson(contenedorDatos, 'restaurantes', []),
};
