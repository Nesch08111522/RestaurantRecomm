# SmartResto

SmartResto es un prototipo académico en Flask que recomienda restaurantes de
Trujillo, La Esperanza, Huanchaco y Victor Larco. La colección contiene 346
lugares encontrados en Google Maps y consultados el 12 de julio de 2026.

El proyecto está intencionalmente reducido al caso de uso que sí funciona:
seleccionar preferencias, validar los datos, filtrar restaurantes, calcular un
ranking y mostrarlos en tarjetas y en un mapa.

## Puesta en marcha

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Abrir `http://127.0.0.1:5000` en el navegador.

## Estructura

```text
SmartResto_refactorizado/
├── app.py                      # Fábrica y punto de entrada de Flask
├── config.py                   # Constantes y rutas de datos
├── context_processors.py       # Variables globales de Jinja
├── data/
│   ├── categories.json
│   ├── restaurants.json
│   └── DATA_SOURCE.md
├── logic/recommender.py        # Reglas obligatorias de integridad
├── models/
│   ├── base.py                 # Lectura genérica de JSON
│   └── restaurant.py           # Consulta especializada
├── utils/functional.py         # Filtros, transformación, ranking y resumen
├── views/main.py               # Controladores de las dos rutas públicas
├── templates/                  # HTML/Jinja y parciales reutilizables
├── static/
│   ├── css/main.css            # Única hoja de estilos del proyecto
│   └── js/                     # Datos iniciales, mapa e interacción
└── tests/                      # Pruebas de integración y unitarias
```

## Flujo que conviene explicar en la exposición

1. `crear_aplicacion()` construye Flask y registra el blueprint `principal`.
2. La ruta `/` presenta preferencias, condiciones prácticas, restricciones
   alimentarias y necesidades adicionales.
3. La ruta `/recomendaciones` convierte el formulario a tipos seguros.
4. `ModeloRestaurante` carga `data/restaurants.json`.
5. El motor lógico valida la integridad y las restricciones alimentarias.
6. Las funciones puras combinan los demás filtros y calculan el puntaje.
7. Si hay menos de dos exactos, se eligen las alternativas con mayor afinidad y
   se indican expresamente los criterios pendientes.
8. Jinja construye las tarjetas y entrega el JSON necesario al mapa.
9. Leaflet representa los mismos resultados sobre OpenStreetMap.

La explicación completa de responsabilidades y paradigmas está en
[`ARCHITECTURE.md`](ARCHITECTURE.md).

## Fórmula de ranking

```text
puntaje = valoración × 20 + mínimo(raíz_cuadrada(reseñas), 30)
```

La valoración tiene el mayor peso. La raíz cuadrada reconoce la participación
de usuarios, pero evita que un local antiguo gane únicamente por acumular miles
de reseñas. Los campos operativos referenciales están documentados en
[`data/DATA_SOURCE.md`](data/DATA_SOURCE.md).

## Verificación

```bash
python -m unittest discover -s tests -p 'test_*.py' -v
python -m compileall -q app.py config.py context_processors.py \
  logic models utils views
node --check static/js/bootstrap.js
node --check static/js/map.js
node --check static/js/recommendations.js
```

Las pruebas comprueban las rutas, el error 404, todos los filtros combinados, las
reglas alimentarias, la inmutabilidad, el ranking, los identificadores de Google
y que incluso una consulta extrema produzca dos alternativas explicadas.

## Límites del prototipo

- JSON es apropiado para una demostración local, no para escritura concurrente.
- Las fichas de Google Maps cambian; se conserva la fecha de consulta por registro.
- “346 restaurantes” describe la instantánea obtenida, no un censo oficial.
- Las fotografías son enlaces de Google y requieren conexión a Internet.
- Para producción corresponde usar Places API con una clave y sus condiciones de uso.
