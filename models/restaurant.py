"""Modelo especializado en la colección de restaurantes."""

from config import Configuracion
from models.base import ModeloJSON


class ModeloRestaurante(ModeloJSON):
    """Ofrece consultas de restaurantes a las vistas."""

    ruta_archivo = Configuracion.ARCHIVO_RESTAURANTES

    @classmethod
    def obtener_registrados_en_google(cls) -> list[dict]:
        """Retorna solo lugares que proceden de la consulta de Google Maps."""

        return [
            restaurante
            for restaurante in cls.obtener_todos()
            if restaurante.get("registrado_en_google_maps") is True
        ]
