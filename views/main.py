"""Rutas públicas del recomendador.

El controlador coordina el caso de uso; las reglas viven en ``logic`` y las
transformaciones de datos en ``utils``.
"""

import json
import logging
from datetime import datetime

from flask import Blueprint, abort, redirect, render_template, request, url_for

from config import Configuracion
from logic.recommender import aplicar_reglas_logicas
from models.restaurant import ModeloRestaurante
from utils.functional import (
    agregar_datos_recomendacion,
    asegurar_minimo_recomendaciones,
    calcular_estadisticas,
    filtrar_por_preferencias,
    ordenar_restaurantes,
    preparar_datos_mapa,
)

registro = logging.getLogger(__name__)
principal = Blueprint("principal", __name__)


def cargar_categorias() -> list[dict]:
    """Lee las categorías disponibles para construir el formulario."""

    try:
        with Configuracion.ARCHIVO_CATEGORIAS.open(encoding="utf-8") as archivo:
            categorias = json.load(archivo)
    except (OSError, json.JSONDecodeError) as error:
        registro.error("No se pudieron cargar las categorías: %s", error)
        return []
    return categorias if isinstance(categorias, list) else []


def interpretar_preferencias(formulario) -> dict[str, object]:
    """Valida el formulario y construye valores con tipos seguros.

    Este bloque es imperativo: las instrucciones se ejecutan en orden y van
    completando el estado de ``preferencias``.
    """

    categoria_cruda = formulario.get("id_categoria", "").strip()
    distrito_crudo = formulario.get("distrito", "").strip()
    presupuesto_crudo = formulario.get("presupuesto_maximo", "").strip()
    valoracion_cruda = formulario.get("valoracion_minima", "").strip()
    preferencias: dict[str, object] = {
        "id_categoria": int(categoria_cruda) if categoria_cruda.isdigit() else None,
        "distrito": (
            distrito_crudo if distrito_crudo in Configuracion.DISTRITOS else ""
        ),
        "ambiente": formulario.get("ambiente", "").strip(),
        "presupuesto_maximo": None,
        "metodo_pago": formulario.get("metodo_pago", "").strip(),
        "servicio": formulario.get("servicio", "").strip(),
        "valoracion_minima": None,
        "restricciones": tuple(formulario.getlist("restricciones")),
        "abierto_ahora": formulario.get("abierto_ahora") == "1",
        "acceso_inclusivo": formulario.get("acceso_inclusivo") == "1",
        "acepta_mascotas": formulario.get("acepta_mascotas") == "1",
        "hora_consulta": datetime.now().strftime("%H:%M"),
    }

    try:
        preferencias["presupuesto_maximo"] = (
            max(float(presupuesto_crudo), 0) if presupuesto_crudo else None
        )
    except ValueError:
        preferencias["presupuesto_maximo"] = None

    try:
        preferencias["valoracion_minima"] = (
            min(max(float(valoracion_cruda), 0), 5) if valoracion_cruda else None
        )
    except ValueError:
        preferencias["valoracion_minima"] = None
    return preferencias


@principal.get("/")
def mostrar_preferencias():
    """Muestra el formulario inicial."""
    return render_template("preferences.html", categorias=cargar_categorias())


@principal.route("/recomendaciones", methods=["GET", "POST"])
def mostrar_recomendaciones():
    """Ejecuta las cuatro etapas del recomendador y presenta el resultado."""

    if request.method == "GET":
        return redirect(url_for("principal.mostrar_preferencias"))

    preferencias = interpretar_preferencias(request.form)
    registrados = ModeloRestaurante.obtener_registrados_en_google()
    integros = aplicar_reglas_logicas(registrados)
    aptos_por_reglas = aplicar_reglas_logicas(integros, preferencias)
    coincidencias_exactas = filtrar_por_preferencias(
        aptos_por_reglas, preferencias
    )
    seleccionados = asegurar_minimo_recomendaciones(
        integros, coincidencias_exactas, preferencias
    )
    restaurantes = ordenar_restaurantes(agregar_datos_recomendacion(seleccionados))

    return render_template(
        "results.html",
        restaurantes=restaurantes,
        restaurantes_mapa=preparar_datos_mapa(restaurantes),
        categorias=cargar_categorias(),
        preferencias=preferencias,
        estadisticas=calcular_estadisticas(restaurantes),
        usa_coincidencias_cercanas=any(
            restaurante.get("coincidencia_exacta") is False
            for restaurante in restaurantes
        ),
    )


# =============================================================================
# RUTAS DE PRUEBA PARA VERIFICAR MANEJADORES DE ERROR
# =============================================================================

@principal.route("/test-400")
def test_400():
    """Prueba error 400 - Solicitud incorrecta."""
    abort(400)


@principal.route("/test-403")
def test_403():
    """Prueba error 403 - Acceso prohibido."""
    abort(403)


@principal.route("/test-404")
def test_404():
    """Prueba error 404 - Página no encontrada."""
    abort(404)


@principal.route("/test-405")
def test_405():
    """Prueba error 405 - Método no permitido."""
    abort(405)


@principal.route("/test-413")
def test_413():
    """Prueba error 413 - Archivo demasiado grande."""
    abort(413)


@principal.route("/test-429")
def test_429():
    """Prueba error 429 - Demasiadas solicitudes."""
    abort(429)


@principal.route("/test-500")
def test_500():
    """Prueba error 500 - Error interno del servidor."""
    abort(500)


@principal.route("/test-exception")
def test_exception():
    """Prueba error genérico - Excepción no controlada."""
    raise Exception("Este es un error de prueba para verificar el manejador genérico")