"""Modelo base para leer colecciones almacenadas en JSON."""

import json
from pathlib import Path


class ModeloJSON:
    """Encapsula la persistencia para no mezclar archivos con controladores."""

    ruta_archivo: Path | None = None

    @classmethod
    def obtener_todos(cls) -> list[dict]:
        """Carga la colección; retorna una lista vacía si aún no existe."""

        if cls.ruta_archivo is None or not cls.ruta_archivo.exists():
            return []
        try:
            with cls.ruta_archivo.open(encoding="utf-8") as archivo:
                datos = json.load(archivo)
        except (OSError, json.JSONDecodeError):
            return []
        return datos if isinstance(datos, list) else []
