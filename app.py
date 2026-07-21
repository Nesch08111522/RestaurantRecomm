"""Punto de entrada de SmartResto.

La función fábrica facilita las pruebas: cada prueba puede construir una
aplicación limpia sin iniciar un servidor real.
"""

from flask import Flask, render_template

from config import Configuracion
from context_processors import inyectar_variables_globales
from views.main import principal


def crear_aplicacion(configuracion: type[Configuracion] = Configuracion) -> Flask:
    """Construye y configura una instancia de la aplicación Flask."""

    aplicacion = Flask(__name__)
    aplicacion.config.from_object(configuracion)
    configuracion.asegurar_directorio_datos()
    aplicacion.register_blueprint(principal)
    aplicacion.context_processor(inyectar_variables_globales)

    # =========================================================================
    # Manejo de errores personalizados
    # =========================================================================
    
    @aplicacion.errorhandler(400)
    def bad_request(error):
        """Maneja errores 400 - Solicitud incorrecta."""
        return render_template("404.html"), 400

    @aplicacion.errorhandler(403)
    def forbidden(error):
        """Maneja errores 403 - Acceso prohibido."""
        return render_template("403.html"), 403

    @aplicacion.errorhandler(404)
    def page_not_found(error):
        """Maneja errores 404 - Página no encontrada."""
        return render_template("404.html"), 404

    @aplicacion.errorhandler(405)
    def method_not_allowed(error):
        """Maneja errores 405 - Método no permitido."""
        return render_template("405.html"), 405

    @aplicacion.errorhandler(413)
    def payload_too_large(error):
        """Maneja errores 413 - Payload demasiado grande."""
        return render_template("413.html"), 413

    @aplicacion.errorhandler(429)
    def too_many_requests(error):
        """Maneja errores 429 - Demasiadas solicitudes."""
        return render_template("429.html"), 429

    @aplicacion.errorhandler(500)
    def internal_server_error(error):
        """Maneja errores 500 - Error interno del servidor."""
        return render_template("500.html"), 500

    @aplicacion.errorhandler(Exception)
    def handle_exception(error):
        """Maneja cualquier excepción no capturada."""
        # En producción, registrar el error
        # aplicacion.logger.error(f"Error no controlado: {error}")
        return render_template("500.html"), 500

    return aplicacion


if __name__ == "__main__":
    crear_aplicacion().run(host="0.0.0.0", port=5001, debug=True)