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

    # Flask encuentra automáticamente las carpetas convencionales templates/
    # y static/, por eso no es necesario configurarlas de manera explícita.
    aplicacion = Flask(__name__)
    aplicacion.config.from_object(configuracion)
    configuracion.asegurar_directorio_datos()
    aplicacion.register_blueprint(principal)
    aplicacion.context_processor(inyectar_variables_globales)

    @aplicacion.errorhandler(404)
    def pagina_no_encontrada(_error):
        return render_template("404.html"), 404

    @aplicacion.errorhandler(500)
    def error_interno(_error):
        return render_template("500.html"), 500

    return aplicacion


if __name__ == "__main__":
    crear_aplicacion().run(host="0.0.0.0", port=5001, debug=True)
