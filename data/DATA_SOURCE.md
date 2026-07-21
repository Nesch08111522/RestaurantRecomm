# Origen de la colección de restaurantes

## Consulta

Fecha: **12 de julio de 2026**. Se revisaron hasta 100 resultados públicos de
Google Maps para cada búsqueda:

- [Restaurantes en Trujillo](https://www.google.com/maps/search/restaurantes+en+Trujillo+Peru)
- [Restaurantes en La Esperanza](https://www.google.com/maps/search/restaurantes+en+La+Esperanza+Trujillo+Peru)
- [Restaurantes en Huanchaco](https://www.google.com/maps/search/restaurantes+en+Huanchaco+Peru)
- [Restaurantes en Victor Larco](https://www.google.com/maps/search/restaurantes+en+Victor+Larco+Herrera+Trujillo+Peru)

Se unificaron las fichas por `id_lugar_google`, se normalizó el nombre del
distrito y se excluyeron resultados cuya categoría no describía un negocio de
comida. El resultado contiene **346 restaurantes**:

| Distrito | Registros |
|---|---:|
| Trujillo | 136 |
| La Esperanza | 37 |
| Huanchaco | 94 |
| Victor Larco | 79 |

## Campos observados

Solo se guardaron datos observables en la respuesta de Maps: nombre, dirección,
coordenadas, valoración, cantidad de reseñas, categorías, teléfono, sitio web,
fotografía disponible, `place_id` y URL de la ficha. El proyecto no deduce
una restricción alimentaria observada si el nombre o las categorías no la declaran;
esas observaciones se conservan en `restricciones_alimentarias_observadas`.

La accesibilidad y la aceptación de mascotas se marcaron únicamente cuando la
respuesta pública contenía el atributo.

## Campos referenciales del prototipo

Google no entregó presupuesto, métodos de pago, horarios, servicios, ambientes ni
restricciones de forma uniforme. Para demostrar todos los filtros se distribuyeron
perfiles referenciales de manera estable a partir del `place_id`; se identifican en
cada registro mediante `campos_referenciales`. No deben presentarse como información
comercial o médica confirmada. Las restricciones deben verificarse directamente con
el restaurante antes de consumir.

La segmentación busca cobertura académica: cada ambiente, servicio y restricción
tiene suficientes representantes. “Vista al mar” se limita a Huanchaco para mantener
coherencia geográfica.

## Alcance

Google explica que los resultados locales dependen principalmente de relevancia,
distancia y popularidad. Por ello esta colección es una instantánea amplia, no un
censo oficial ni una garantía de que el negocio siga abierto. Cada tarjeta enlaza
la ficha original para comprobar la información más reciente.

Para una aplicación en producción se debe actualizar la colección con la API
oficial de Places, una clave autorizada y una tarea periódica que respete las
condiciones de Google Maps Platform.
