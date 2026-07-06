# RestaurantRecomm

Aplicacion Flask para recomendar restaurantes, administrar locales y gestionar menus.

## Estructura

- `app.py`: crea la aplicacion Flask, registra blueprints y configura manejadores de error.
- `config.py`: centraliza ciudad, moneda, rutas de datos JSON y parametros generales.
- `views/`: contiene las rutas por modulo:
  - `main.py`: inicio, detalle de restaurante, busqueda y APIs publicas.
  - `auth.py`: login, registro, perfil y favoritos.
  - `admin.py`: panel administrativo, restaurantes, usuarios, moderacion y analiticas.
  - `owner.py`: panel del empresario y gestion de menus/platos.
- `models/`: acceso a datos JSON por entidad. Mantiene las operaciones CRUD fuera de las vistas.
- `logic/`: motor de recomendacion y reglas de compatibilidad.
- `utils/`: funciones transversales como filtros, geolocalizacion y validacion de contenido.
- `templates/`: HTML/Jinja organizado por vistas y parciales reutilizables.
- `static/css/`: estilos globales, componentes y estilos extraidos de plantillas.
- `static/js/`: comportamiento de la interfaz separado por responsabilidad.
- `data/`: archivos JSON usados como almacenamiento local del prototipo.

## Frontend

El HTML se mantiene como estructura y datos renderizados. Los estilos viven en `static/css` y el JavaScript en `static/js`.

- `bootstrap.js` lee datos `data-*` generados por Jinja y los expone a los modulos existentes.
- `actions.js` conecta controles con `data-action` para evitar JavaScript incrustado en plantillas.
- `admin-analytics.js` maneja graficos y exportacion CSV de analiticas.
- `owner-menu.js` contiene las interacciones del modulo de menu del empresario.

## Verificacion

```bash
.venv/bin/python -m py_compile app.py config.py context_processors.py views/*.py models/*.py utils/*.py logic/*.py
.venv/bin/python test_routes.py
.venv/bin/python test/smoke_test.py
node --check static/js/*.js
```
