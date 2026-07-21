"""Pruebas unitarias del motor lógico y de las funciones puras."""

import json
import unittest

from config import Configuracion
from logic.recommender import aplicar_reglas_logicas
from utils.functional import (
    agregar_datos_recomendacion,
    asegurar_minimo_recomendaciones,
    esta_abierto_en_hora,
    filtrar_por_preferencias,
    ordenar_restaurantes,
)


class PruebaRecomendaciones(unittest.TestCase):
    def test_regla_logica_descarta_un_registro_sin_origen(self):
        validos = aplicar_reglas_logicas(
            (
                {
                    "id": 1,
                    "id_lugar_google": "ChIJ-ejemplo",
                    "latitud": -8.1,
                    "longitud": -79.0,
                    "distrito": "Trujillo",
                },
                {
                    "id": 2,
                    "id_lugar_google": None,
                    "latitud": -8.1,
                    "longitud": -79.0,
                    "distrito": "Trujillo",
                },
            )
        )

        self.assertEqual([restaurante["id"] for restaurante in validos], [1])

    def test_restriccion_alimentaria_es_una_regla_obligatoria(self):
        base = {
            "id_lugar_google": "ChIJ-ejemplo",
            "latitud": -8.1,
            "longitud": -79.0,
            "distrito": "Trujillo",
        }
        restaurantes = (
            {
                **base,
                "id": 1,
                "restricciones_alimentarias_referenciales": ["vegetariano"],
            },
            {**base, "id": 2, "restricciones_alimentarias_referenciales": []},
        )

        resultado = aplicar_reglas_logicas(
            restaurantes, {"restricciones": ("vegetariano",)}
        )

        self.assertEqual([restaurante["id"] for restaurante in resultado], [1])

    def test_filtro_funcional_no_modifica_la_entrada(self):
        restaurantes = (
            {"id": 1, "distrito": "Huanchaco", "id_categoria": 2, "valoracion": 4.7},
            {"id": 2, "distrito": "Trujillo", "id_categoria": 2, "valoracion": 4.8},
        )

        resultado = filtrar_por_preferencias(
            restaurantes,
            {"distrito": "Huanchaco", "id_categoria": 2, "valoracion_minima": 4.5},
        )

        self.assertEqual([restaurante["id"] for restaurante in resultado], [1])
        self.assertEqual(restaurantes[1]["distrito"], "Trujillo")

    def test_filtro_combina_todos_los_criterios_practicos(self):
        restaurantes = (
            {
                "id": 1,
                "id_categoria": 3,
                "distrito": "Trujillo",
                "ambientes": ["familiar"],
                "precio_promedio_referencial": 30,
                "metodos_pago_referenciales": ["Yape"],
                "servicios": ["Delivery"],
                "valoracion": 4.6,
                "acceso_inclusivo": True,
                "acepta_mascotas": True,
            },
            {
                "id": 2,
                "id_categoria": 3,
                "distrito": "Trujillo",
                "ambientes": ["familiar"],
                "precio_promedio_referencial": 70,
                "metodos_pago_referenciales": ["Efectivo"],
                "servicios": ["Atención en salón"],
                "valoracion": 4.0,
                "acceso_inclusivo": False,
                "acepta_mascotas": False,
            },
        )
        preferencias = {
            "id_categoria": 3,
            "distrito": "Trujillo",
            "ambiente": "familiar",
            "presupuesto_maximo": 50,
            "metodo_pago": "Yape",
            "servicio": "Delivery",
            "valoracion_minima": 4.5,
            "acceso_inclusivo": True,
            "acepta_mascotas": True,
        }

        resultado = filtrar_por_preferencias(restaurantes, preferencias)

        self.assertEqual([restaurante["id"] for restaurante in resultado], [1])

    def test_ranking_prioriza_puntaje_calculado(self):
        restaurantes = (
            {"id": 1, "valoracion": 4.0, "cantidad_resenas": 10},
            {"id": 2, "valoracion": 4.8, "cantidad_resenas": 100},
        )

        ordenados = ordenar_restaurantes(agregar_datos_recomendacion(restaurantes))

        self.assertEqual([restaurante["id"] for restaurante in ordenados], [2, 1])

    def test_horario_nocturno_cruza_la_medianoche(self):
        restaurante = {
            "hora_apertura_referencial": "17:00",
            "hora_cierre_referencial": "02:00",
        }

        self.assertTrue(esta_abierto_en_hora(restaurante, "23:30"))
        self.assertTrue(esta_abierto_en_hora(restaurante, "01:30"))
        self.assertFalse(esta_abierto_en_hora(restaurante, "10:00"))

    def test_consulta_sin_exactos_recibe_dos_alternativas_explicadas(self):
        restaurantes = (
            {
                "id": 1,
                "distrito": "Trujillo",
                "ambientes": ["familiar"],
                "valoracion": 4.8,
                "cantidad_resenas": 100,
            },
            {
                "id": 2,
                "distrito": "Huanchaco",
                "ambientes": ["vista al mar"],
                "valoracion": 4.7,
                "cantidad_resenas": 80,
            },
            {
                "id": 3,
                "distrito": "Victor Larco",
                "ambientes": ["premium"],
                "valoracion": 4.5,
                "cantidad_resenas": 60,
            },
        )
        preferencias = {"distrito": "Trujillo", "ambiente": "vista al mar"}

        resultado = asegurar_minimo_recomendaciones(
            restaurantes, (), preferencias
        )

        self.assertEqual(len(resultado), 2)
        self.assertTrue(all(not item["coincidencia_exacta"] for item in resultado))
        self.assertTrue(all(item["criterios_no_cumplidos"] for item in resultado))

    def test_datos_solo_contienen_los_distritos_solicitados(self):
        with Configuracion.ARCHIVO_RESTAURANTES.open(encoding="utf-8") as archivo:
            restaurantes = json.load(archivo)

        distritos = {restaurante["distrito"] for restaurante in restaurantes}
        identificadores_google = {
            restaurante["id_lugar_google"] for restaurante in restaurantes
        }
        campos_filtro = {
            "ambientes",
            "precio_promedio_referencial",
            "metodos_pago_referenciales",
            "servicios",
            "restricciones_alimentarias_referenciales",
            "hora_apertura_referencial",
            "hora_cierre_referencial",
            "acceso_inclusivo",
            "acepta_mascotas",
        }

        self.assertEqual(distritos, set(Configuracion.DISTRITOS))
        self.assertEqual(len(identificadores_google), len(restaurantes))
        self.assertGreaterEqual(len(restaurantes), 300)
        self.assertTrue(all(campos_filtro <= restaurante.keys() for restaurante in restaurantes))


if __name__ == "__main__":
    unittest.main()
