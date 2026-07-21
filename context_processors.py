"""Variables disponibles en todas las plantillas Jinja."""

from config import Configuracion


def inyectar_variables_globales() -> dict[str, object]:
    """Evita repetir configuración visual en cada controlador."""

    return {
        "NOMBRE_APLICACION": Configuracion.NOMBRE_APLICACION,
        "CIUDAD": Configuracion.CIUDAD,
        "COORDENADAS_CENTRO": Configuracion.COORDENADAS_CENTRO,
        "DISTRITOS": Configuracion.DISTRITOS,
    }
