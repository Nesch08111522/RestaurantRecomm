"""Pruebas de integración de las rutas públicas."""

import unittest

from app import crear_aplicacion


class PruebaHumo(unittest.TestCase):
    """Comprueba que un usuario complete el flujo principal sin errores."""

    def setUp(self):
        self.aplicacion = crear_aplicacion()
        self.aplicacion.config["TESTING"] = True
        self.cliente = self.aplicacion.test_client()

    def test_pagina_inicial_responde(self):
        respuesta = self.cliente.get("/")

        self.assertEqual(respuesta.status_code, 200)
        self.assertIn("La Esperanza".encode(), respuesta.data)
        self.assertIn("Huanchaco".encode(), respuesta.data)
        for titulo in (
            "Preferencias principales",
            "Presupuesto, pago y servicio",
            "Restricciones alimentarias",
            "Necesidades adicionales",
        ):
            self.assertIn(titulo.encode(), respuesta.data)

    def test_formulario_genera_recomendaciones(self):
        respuesta = self.cliente.post(
            "/recomendaciones",
            data={"distrito": "Huanchaco", "valoracion_minima": "4.5"},
        )

        self.assertEqual(respuesta.status_code, 200)
        self.assertIn("Restaurantes que cumplen".encode(), respuesta.data)
        self.assertIn(b"Google Maps", respuesta.data)

    def test_lista_extensa_incluye_paginacion(self):
        respuesta = self.cliente.post("/recomendaciones", data={})

        self.assertEqual(respuesta.status_code, 200)
        self.assertGreater(respuesta.data.count(b'class="tarjeta-restaurante"'), 6)
        self.assertIn(b'id="paginacion-restaurantes"', respuesta.data)
        self.assertIn(b'data-elementos-por-pagina="6"', respuesta.data)

    def test_varios_criterios_se_aplican_en_la_misma_busqueda(self):
        respuesta = self.cliente.post(
            "/recomendaciones",
            data={
                "distrito": "Huanchaco",
                "ambiente": "vista al mar",
                "metodo_pago": "Yape",
                "valoracion_minima": "4",
            },
        )

        self.assertEqual(respuesta.status_code, 200)
        cantidad_tarjetas = respuesta.data.count(b'class="tarjeta-restaurante"')
        self.assertGreater(cantidad_tarjetas, 0)
        self.assertLess(cantidad_tarjetas, 346)
        self.assertIn(b"Vista Al Mar", respuesta.data)

    def test_consulta_extrema_muestra_dos_coincidencias_cercanas(self):
        respuesta = self.cliente.post(
            "/recomendaciones",
            data={
                "id_categoria": "9",
                "distrito": "La Esperanza",
                "ambiente": "vista al mar",
                "presupuesto_maximo": "15",
                "metodo_pago": "Visa",
                "servicio": "Wi-Fi",
                "valoracion_minima": "4.5",
                "restricciones": ["vegano", "sin_gluten", "bajo_sodio"],
                "acceso_inclusivo": "1",
                "acepta_mascotas": "1",
            },
        )

        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data.count(b'class="tarjeta-restaurante"'), 2)
        self.assertIn("Resultados cercanos".encode(), respuesta.data)
        self.assertIn(b"No coincide en:", respuesta.data)
        self.assertNotIn(b'id="paginacion-restaurantes"', respuesta.data)
        posicion_panel = respuesta.data.index(b'class="panel-resultados"')
        posicion_aviso = respuesta.data.index(b'class="aviso-coincidencias"')
        posicion_mapa = respuesta.data.index(b'class="panel-mapa"')
        self.assertLess(posicion_panel, posicion_aviso)
        self.assertLess(posicion_aviso, posicion_mapa)

    def test_get_recomendaciones_regresa_al_formulario(self):
        respuesta = self.cliente.get("/recomendaciones")

        self.assertEqual(respuesta.status_code, 302)
        self.assertTrue(respuesta.location.endswith("/"))

    def test_pagina_inexistente_usa_error_personalizado(self):
        respuesta = self.cliente.get("/ruta-inexistente")

        self.assertEqual(respuesta.status_code, 404)
        self.assertIn(b"404", respuesta.data)


if __name__ == "__main__":
    unittest.main()
