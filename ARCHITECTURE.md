# Arquitectura del Sistema — SmartResto

## 1. Objetivo y alcance

El sistema resuelve un único caso de uso: recomendar restaurantes ubicados en
Trujillo, La Esperanza, Huanchaco o Victor Larco a partir de preferencias
opcionales. No incluye autenticación, administración, reservas ni edición de
restaurantes porque esas funcionalidades no tenían rutas activas.

Esta reducción aplica el principio de responsabilidad única: cada archivo que
permanece participa en el flujo principal o en su verificación.

## 2. Capas

| Capa | Archivo principal | Responsabilidad |
|---|---|---|
| Configuración | `config.py` | Centraliza constantes y rutas físicas. |
| Presentación | `templates/` y `static/` | Renderiza el formulario, tarjetas y mapa. |
| Controlador | `views/main.py` | Recibe HTTP y coordina el caso de uso. |
| Modelo | `models/restaurant.py` | Oculta la lectura del archivo JSON. |
| Lógica | `logic/recommender.py` | Exige reglas de integridad a cada registro. |
| Utilidades | `utils/functional.py` | Filtra, enriquece, ordena y resume. |
| Datos | `data/restaurants.json` | Conserva la instantánea consultada. |

La dependencia apunta hacia los datos y la lógica, no hacia la interfaz. Por
ejemplo, el modelo no importa Flask y las funciones de ranking no importan Jinja.

## 3. Secuencia de una recomendación

```text
Navegador
   │ POST /recomendaciones
   ▼
Vista principal ── interpreta y valida el formulario (imperativo)
   │
   ▼
ModeloRestaurante ── lee la colección JSON (orientado a objetos)
   │
   ▼
Reglas lógicas ── integridad ∧ restricciones alimentarias elegidas
   │
   ▼
Filtro → enriquecimiento → orden → estadísticas (funcional)
   │
   ├── menos de 2 exactos → afinidad → alternativas explicadas
   │
   ▼
Jinja genera HTML + datos JSON ──► Leaflet dibuja marcadores
```

## 4. Paradigmas que se pueden defender

### Programación imperativa

`interpretar_preferencias()` ejecuta pasos en orden: lee cadenas, convierte la
categoría, limita la valoración al intervalo 0–5 y construye el diccionario.
Es apropiado porque procesar un formulario es una secuencia de decisiones.

### Programación orientada a objetos

`ModeloRestaurante` hereda de `ModeloJSON`. La clase base sabe abrir JSON; la
subclase decide qué archivo representa y agrega la consulta específica. Así, el
controlador no conoce `open()`, rutas ni manejo de errores de decodificación.

### Programación lógica

Cada `Regla` une un predicado con su significado. Para recomendar un registro se
evalúa la conjunción:

```text
tiene_id_google(restaurante)
∧ tiene_coordenadas(restaurante)
∧ pertenece_a_distrito_permitido(restaurante)
∧ cumple_cada_restriccion_solicitada(restaurante)
```

Si cualquier predicado es falso, el registro se excluye. Las restricciones
alimentarias seleccionadas se convierten dinámicamente en reglas adicionales;
no están dispersas en condicionales del controlador.

### Programación funcional

`filtrar_por_preferencias()` usa `filter` y `reduce`; el enriquecimiento usa
`map`; el ranking usa `sorted`. Las entradas no se modifican: cada etapa retorna
una tupla o un diccionario nuevo. Esto evita efectos laterales entre etapas.

`asegurar_minimo_recomendaciones()` evalúa los mismos predicados con nombre. Si
faltan resultados exactos, calcula el porcentaje de criterios cumplidos y agrega
solo las alternativas necesarias hasta llegar a dos. La interfaz muestra el
porcentaje y la lista de criterios pendientes; no los presenta como exactos.

## 5. Decisiones sobre los datos

- La clave `id` pertenece a la instantánea local y simplifica el mapa.
- `id_lugar_google` identifica y deduplica la ficha externa.
- `id_categoria` guarda la clasificación pedagógica del proyecto.
- `categorias_google` conserva las etiquetas observadas sin reemplazarlas.
- `fecha_consulta` advierte que la información es temporal.
- Los distritos se guardan de forma canónica; la interfaz muestra “Víctor Larco”.
- Los campos comerciales desconocidos usan `null`. Los campos creados para
  demostrar filtros se identifican explícitamente en `campos_referenciales`.
- Los perfiles referenciales se distribuyen con una huella estable del `place_id`;
  esto mantiene los mismos resultados entre ejecuciones.

## 6. Seguridad y robustez

- Los valores del formulario se convierten y limitan antes del filtrado.
- Jinja escapa el HTML de forma predeterminada.
- El mapa construye el globo con `textContent`, no con HTML de los restaurantes.
- Los enlaces externos usan `rel="noopener noreferrer"`.
- La clave secreta se puede proporcionar mediante la variable `SECRET_KEY`.
- Un JSON ausente o inválido produce una lista vacía controlada.

## 7. Complejidad

Para `n` restaurantes y `p` preferencias:

- validación lógica: `O(n × r)`, donde `r` incluye integridad y restricciones;
- filtrado: `O(n × p)`, donde `p` es la cantidad de preferencias activas;
- afinidad de respaldo: `O(n × p)` y solo se ejecuta si hay menos de dos exactos;
- ordenamiento: `O(n log n)`;
- memoria adicional: `O(n)` por las nuevas tuplas y copias enriquecidas.

Con 346 registros, JSON y el ordenamiento en memoria son suficientes para una
demostración. Una versión multiusuario debería migrar a una base de datos con
índices por distrito, categoría y valoración.

## 8. Posibles preguntas del docente

**¿Por qué no se usa Google Maps para dibujar el mapa?**  Los datos se obtuvieron
de fichas de Google, pero Leaflet y OpenStreetMap permiten mostrar coordenadas sin
exponer una clave del Maps JavaScript API.

**¿El ranking es inteligencia artificial?**  No. Es un sistema de recomendación
explicable basado en reglas y una fórmula determinista. Llamarlo IA predictiva
sería impreciso.

**¿Por qué no se conservó el CRUD heredado?**  Ninguna ruta activa lo utilizaba.
Mantenerlo habría aumentado deuda técnica y superficie de errores sin aportar al
caso de uso demostrable.

**¿Los 346 restaurantes son todos los que existen?**  Son todos los resultados
únicos y gastronómicos recuperados en la instantánea documentada, limitados a 100
resultados de búsqueda por zona. Google ordena por relevancia, distancia y
popularidad, por lo que no constituye un censo exhaustivo.
