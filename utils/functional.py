"""Transformaciones puras del flujo de recomendación.

Ninguna función modifica la lista recibida. Cada etapa devuelve una nueva
tupla, lo que hace predecible el flujo y simplifica sus pruebas unitarias.
"""

from datetime import datetime
from functools import reduce
from typing import Callable, Iterable

Restaurante = dict[str, object]
Preferencias = dict[str, object]
PredicadoRestaurante = Callable[[Restaurante], bool]
Criterio = tuple[str, PredicadoRestaurante]


def esta_abierto_en_hora(restaurante: Restaurante, hora_consulta: str) -> bool:
    """Evalúa un horario dado e incluye cierres después de medianoche."""

    try:
        hora_actual = datetime.strptime(hora_consulta, "%H:%M").time()
        apertura = datetime.strptime(
            str(restaurante["hora_apertura_referencial"]), "%H:%M"
        ).time()
        cierre = datetime.strptime(
            str(restaurante["hora_cierre_referencial"]), "%H:%M"
        ).time()
    except (KeyError, TypeError, ValueError):
        return False
    return (
        apertura <= hora_actual <= cierre
        if apertura <= cierre
        else hora_actual >= apertura or hora_actual <= cierre
    )


def construir_criterios(
    preferencias: Preferencias,
) -> tuple[Criterio, ...]:
    """Convierte cada preferencia en un predicado con nombre explicable."""

    criterios: list[Criterio] = []
    id_categoria = preferencias.get("id_categoria")
    distrito = str(preferencias.get("distrito", "")).strip()
    ambiente = str(preferencias.get("ambiente", "")).strip()
    metodo_pago = str(preferencias.get("metodo_pago", "")).strip()
    servicio = str(preferencias.get("servicio", "")).strip()
    presupuesto_maximo = preferencias.get("presupuesto_maximo")
    valoracion_minima = preferencias.get("valoracion_minima")

    if id_categoria is not None:
        criterios.append(
            (
                "tipo de comida",
                lambda restaurante, valor=id_categoria: restaurante.get(
                    "id_categoria"
                )
                == valor,
            )
        )
    if distrito:
        criterios.append(
            (
                "distrito",
                lambda restaurante, valor=distrito: restaurante.get("distrito")
                == valor,
            )
        )
    if ambiente:
        criterios.append(
            (
                "ambiente",
                lambda restaurante, valor=ambiente: valor
                in restaurante.get("ambientes", []),
            )
        )
    if metodo_pago:
        criterios.append(
            (
                "método de pago",
                lambda restaurante, valor=metodo_pago: valor
                in restaurante.get("metodos_pago_referenciales", []),
            )
        )
    if servicio:
        criterios.append(
            (
                "servicio",
                lambda restaurante, valor=servicio: valor
                in restaurante.get("servicios", []),
            )
        )
    if presupuesto_maximo is not None:
        criterios.append(
            (
                "presupuesto",
                lambda restaurante, valor=presupuesto_maximo: float(
                    restaurante.get("precio_promedio_referencial") or float("inf")
                )
                <= valor,
            )
        )
    if valoracion_minima is not None:
        criterios.append(
            (
                "valoración mínima",
                lambda restaurante, valor=valoracion_minima: float(
                    restaurante.get("valoracion") or 0
                )
                >= valor,
            )
        )
    if preferencias.get("abierto_ahora"):
        criterios.append(
            (
                "abierto ahora",
                lambda restaurante, hora=str(
                    preferencias.get("hora_consulta", "")
                ): esta_abierto_en_hora(restaurante, hora),
            )
        )
    if preferencias.get("acceso_inclusivo"):
        criterios.append(
            (
                "acceso inclusivo",
                lambda restaurante: restaurante.get("acceso_inclusivo") is True,
            )
        )
    if preferencias.get("acepta_mascotas"):
        criterios.append(
            (
                "pet friendly",
                lambda restaurante: restaurante.get("acepta_mascotas") is True,
            )
        )
    etiquetas_restricciones = {
        "vegano": "opción vegana",
        "vegetariano": "opción vegetariana",
        "celiaco": "opción para celíacos",
        "sin_gluten": "opción sin gluten",
        "sin_lactosa": "opción sin lactosa",
        "sin_frutos_secos": "opción sin frutos secos",
        "bajo_sodio": "opción baja en sodio",
    }
    for restriccion in preferencias.get("restricciones", ()):
        if restriccion not in etiquetas_restricciones:
            continue
        criterios.append(
            (
                etiquetas_restricciones[restriccion],
                lambda restaurante, valor=restriccion: valor
                in restaurante.get("restricciones_alimentarias_referenciales", []),
            )
        )
    return tuple(criterios)


def construir_predicados(
    preferencias: Preferencias,
) -> tuple[PredicadoRestaurante, ...]:
    """Expone únicamente las funciones para el encadenamiento funcional."""

    return tuple(predicado for _nombre, predicado in construir_criterios(preferencias))


def filtrar_por_preferencias(
    restaurantes: Iterable[Restaurante], preferencias: Preferencias
) -> tuple[Restaurante, ...]:
    """Aplica sucesivamente los predicados mediante ``reduce`` y ``filter``."""

    return reduce(
        lambda actuales, predicado: tuple(filter(predicado, actuales)),
        construir_predicados(preferencias),
        tuple(restaurantes),
    )


def asegurar_minimo_recomendaciones(
    restaurantes: Iterable[Restaurante],
    coincidencias_exactas: Iterable[Restaurante],
    preferencias: Preferencias,
    minimo: int = 2,
) -> tuple[Restaurante, ...]:
    """Completa resultados escasos con las alternativas de mayor afinidad."""

    exactas = tuple(
        {
            **restaurante,
            "coincidencia_exacta": True,
            "porcentaje_compatibilidad": 100,
            "criterios_no_cumplidos": [],
        }
        for restaurante in coincidencias_exactas
    )
    if len(exactas) >= minimo:
        return exactas

    criterios = construir_criterios(preferencias)
    if not criterios:
        return exactas

    ids_exactos = {restaurante.get("id") for restaurante in exactas}

    def medir_afinidad(restaurante: Restaurante) -> Restaurante:
        evaluaciones = tuple(
            (nombre, predicado(restaurante)) for nombre, predicado in criterios
        )
        incumplidos = [nombre for nombre, cumple in evaluaciones if not cumple]
        cumplidos = len(evaluaciones) - len(incumplidos)
        porcentaje = round(cumplidos / len(evaluaciones) * 100)
        return {
            **restaurante,
            "coincidencia_exacta": False,
            "porcentaje_compatibilidad": porcentaje,
            "criterios_no_cumplidos": incumplidos,
        }

    aproximadas = tuple(
        medir_afinidad(restaurante)
        for restaurante in restaurantes
        if restaurante.get("id") not in ids_exactos
    )
    ordenadas = sorted(
        aproximadas,
        key=lambda restaurante: (
            restaurante.get("porcentaje_compatibilidad", 0),
            restaurante.get("valoracion") or 0,
            restaurante.get("cantidad_resenas") or 0,
        ),
        reverse=True,
    )
    faltantes = max(minimo - len(exactas), 0)
    return exactas + tuple(ordenadas[:faltantes])


def agregar_datos_recomendacion(
    restaurantes: Iterable[Restaurante],
) -> tuple[Restaurante, ...]:
    """Calcula motivos y puntaje usando solo datos observados en Google Maps."""

    def enriquecer(restaurante: Restaurante) -> Restaurante:
        valoracion = float(restaurante.get("valoracion") or 0)
        resenas = int(restaurante.get("cantidad_resenas") or 0)
        motivos: list[str] = []
        if restaurante.get("coincidencia_exacta") is False:
            motivos.append(
                f"Coincidencia cercana al {restaurante['porcentaje_compatibilidad']}%."
            )
        if valoracion >= 4.5:
            motivos.append("Tiene una valoración destacada.")
        if resenas >= 500:
            motivos.append("Cuenta con amplia participación de usuarios.")
        if not motivos:
            motivos.append("Cumple los filtros seleccionados.")

        # La raíz limita la ventaja de locales con miles de reseñas.
        puntaje = valoracion * 20 + min(resenas**0.5, 30)
        return {
            **restaurante,
            "justificaciones": motivos,
            "puntaje_recomendacion": round(puntaje, 2),
        }

    return tuple(map(enriquecer, restaurantes))


def ordenar_restaurantes(
    restaurantes: Iterable[Restaurante],
) -> tuple[Restaurante, ...]:
    """Ordena por puntaje y usa la cantidad de reseñas como desempate."""

    return tuple(
        sorted(
            restaurantes,
            key=lambda restaurante: (
                restaurante.get("coincidencia_exacta", True),
                restaurante.get("porcentaje_compatibilidad", 100),
                restaurante.get("puntaje_recomendacion", 0),
                restaurante.get("cantidad_resenas", 0),
            ),
            reverse=True,
        )
    )


def preparar_datos_mapa(
    restaurantes: Iterable[Restaurante],
) -> tuple[Restaurante, ...]:
    """Reduce cada registro a los campos que el mapa realmente consume."""

    campos = (
        "id",
        "nombre",
        "distrito",
        "latitud",
        "longitud",
        "valoracion",
    )
    return tuple(
        {campo: restaurante.get(campo) for campo in campos}
        for restaurante in restaurantes
    )


def calcular_estadisticas(restaurantes: Iterable[Restaurante]) -> dict[str, object]:
    """Resume la colección para el encabezado de resultados."""

    elementos = tuple(restaurantes)
    total = len(elementos)
    valoraciones = tuple(
        float(item["valoracion"])
        for item in elementos
        if item.get("valoracion") is not None
    )
    return {
        "total": total,
        "valoracion_promedio": round(
            sum(valoraciones) / len(valoraciones),
            1,
        )
        if valoraciones
        else 0,
        "total_resenas": sum(
            int(item.get("cantidad_resenas") or 0) for item in elementos
        ),
        "precio_promedio": round(
            sum(
                float(item.get("precio_promedio_referencial") or 0)
                for item in elementos
            )
            / total,
            0,
        )
        if total
        else 0,
    }
