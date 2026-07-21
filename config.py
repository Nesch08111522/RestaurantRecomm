"""Configuración central de SmartResto.

Este módulo reúne los valores que pueden cambiar entre entornos. Así, las
vistas y los modelos no necesitan conocer rutas físicas ni valores secretos.
"""

import os
from pathlib import Path


class Configuracion:
    """Valores compartidos por toda la aplicación Flask."""

    NOMBRE_APLICACION = "SmartResto"
    CIUDAD = "Trujillo"
    COORDENADAS_CENTRO = (-8.1118, -79.0287)
    DISTRITOS = ("Trujillo", "La Esperanza", "Huanchaco", "Victor Larco")

    # En producción SECRET_KEY debe definirse como variable de entorno.
    SECRET_KEY = os.environ.get("SECRET_KEY", "clave-solo-para-desarrollo")

    DIRECTORIO_BASE = Path(__file__).resolve().parent
    DIRECTORIO_DATOS = DIRECTORIO_BASE / "data"
    ARCHIVO_RESTAURANTES = DIRECTORIO_DATOS / "restaurants.json"
    ARCHIVO_CATEGORIAS = DIRECTORIO_DATOS / "categories.json"

    @classmethod
    def asegurar_directorio_datos(cls) -> None:
        """Crea el directorio de datos cuando aún no existe."""

        cls.DIRECTORIO_DATOS.mkdir(parents=True, exist_ok=True)
