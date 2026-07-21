"""Motor lógico que valida la integridad de los restaurantes.

Una regla representa el enunciado «si el restaurante se recomienda, entonces
debe cumplir este predicado». Las reglas se evalúan antes de los filtros que
elige el usuario.
"""

from dataclasses import dataclass
from typing import Callable, Iterable

Restaurante = dict[str, object]
Preferencias = dict[str, object]
Predicado = Callable[[Restaurante], bool]


@dataclass(frozen=True)
class Regla:
    """Relaciona el nombre de una condición con la función que la comprueba."""

    nombre: str
    mensaje: str
    predicado: Predicado


REGLAS_INTEGRIDAD = (
    Regla(
        "origen_google_maps",
        "El local posee un identificador de Google Maps.",
        lambda restaurante: bool(restaurante.get("id_lugar_google")),
    ),
    Regla(
        "ubicacion",
        "El local posee coordenadas válidas para el mapa.",
        lambda restaurante: isinstance(restaurante.get("latitud"), (int, float))
        and isinstance(restaurante.get("longitud"), (int, float)),
    ),
    Regla(
        "distrito_permitido",
        "El local pertenece a uno de los cuatro distritos del proyecto.",
        lambda restaurante: restaurante.get("distrito")
        in {"Trujillo", "La Esperanza", "Huanchaco", "Victor Larco"},
    ),
)


# Cada restricción marcada por el usuario se convierte en una regla obligatoria.
# En este prototipo académico se consulta el perfil referencial documentado.
REGLAS_ALIMENTARIAS = {
    clave: Regla(
        clave,
        f"El local declara compatibilidad con {etiqueta}.",
        lambda restaurante, valor=clave: valor
        in restaurante.get("restricciones_alimentarias_referenciales", []),
    )
    for clave, etiqueta in {
        "vegano": "alimentación vegana",
        "vegetariano": "alimentación vegetariana",
        "celiaco": "personas celíacas",
        "sin_gluten": "alimentación sin gluten",
        "sin_lactosa": "alimentación sin lactosa",
        "sin_frutos_secos": "alimentación sin frutos secos",
        "bajo_sodio": "alimentación baja en sodio",
    }.items()
}


def construir_reglas(preferencias: Preferencias) -> tuple[Regla, ...]:
    """Une las reglas fijas con las restricciones elegidas por el usuario."""

    restricciones = preferencias.get("restricciones", ())
    reglas_alimentarias = tuple(
        REGLAS_ALIMENTARIAS[clave]
        for clave in restricciones
        if clave in REGLAS_ALIMENTARIAS
    )
    return REGLAS_INTEGRIDAD + reglas_alimentarias


def evaluar_restaurante(
    restaurante: Restaurante, reglas: Iterable[Regla] = REGLAS_INTEGRIDAD
) -> tuple[bool, tuple[str, ...]]:
    """Devuelve si el restaurante cumple todas las reglas y sus motivos."""

    reglas_evaluadas = tuple(reglas)
    incumplidas = tuple(
        regla for regla in reglas_evaluadas if not regla.predicado(restaurante)
    )
    if incumplidas:
        return False, tuple(f"No cumple: {regla.nombre}." for regla in incumplidas)
    return True, tuple(regla.mensaje for regla in reglas_evaluadas)


def aplicar_reglas_logicas(
    restaurantes: Iterable[Restaurante], preferencias: Preferencias | None = None
) -> tuple[Restaurante, ...]:
    """Conserva únicamente registros íntegros sin modificar los originales."""

    reglas = construir_reglas(preferencias or {})
    evaluados = (
        (restaurante, evaluar_restaurante(restaurante, reglas))
        for restaurante in restaurantes
    )
    return tuple(
        {**restaurante, "motivos_logicos": list(resultado[1])}
        for restaurante, resultado in evaluados
        if resultado[0]
    )
