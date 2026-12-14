# Parametrización de los 9 códigos en Shopify

Guía para que el equipo cree cada descuento en **Shopify → Descuentos → Crear descuento**.
Claude no crea descuentos: este documento solo describe la configuración que debe quedar.

## Reglas para todos los códigos

- **Zona horaria de la tienda:** America/Bogota (Configuración → General). Las fechas de abajo dependen de esto.
- **Vigencia:** desde las 00:00 hasta las 23:59 del día indicado.
- **Método:** código de descuento (la clienta lo escribe en el checkout).
- **Combinaciones:** desmarcar las tres casillas (no se combina con otros descuentos de producto, de pedido ni de envío), salvo que el equipo decida lo contrario.
- **Canales:** tienda online. El día 24 también **Point of Sale** (tiendas físicas).
- **Prueba antes de publicar:** crear cada código con fecha de hoy en borrador o hacer un pedido de prueba, comprobar el resultado en el checkout y luego poner la fecha real.

## Día por día

| Día | Código | Tipo en Shopify | Aplica a | Requisito mínimo | Valor |
|---|---|---|---|---|---|
| 16 | AGUINALDO25 | Monto de descuento en productos | Colección de Shorts Push Up | Ninguno | 25% |
| 17 | CONFIANZA | Compra X, obtén Y | Compra: colección Cinturillas (cantidad mínima 1). Obtiene: Cubrepezones (cantidad 1) | 1 cinturilla | Gratis (100%) en el cubrepezones |
| 18 | BIENESTAR | Compra X, obtén Y | Compra: colección Bodys (cantidad 2). Obtiene: colección Bodys (cantidad 1) | 3 bodys en el carrito | Gratis (100%) en 1 body |
| 19 | FE | Compra X, obtén Y | Compra: Fajas Marilyn (cantidad 1). Obtiene: Fajas Marilyn (cantidad 1) | 2 Marilyn | 50% en 1 faja |
| 20 | CUIDADO | Monto de descuento en productos | Productos 022841 (faja Marilyn a la rodilla con broches) y 022140 (brasier de control tipo top), todas las variantes | Cantidad mínima de artículos: 2 | 25% |
| 21 | FORTALEZA | Monto de descuento en productos | Colecciones de fajas, cinturillas, shorts y brasieres (solo prendas principales) | Cantidad mínima de artículos: 2 | 20% |
| 22 | LIBERTAD | Monto de descuento en productos | Colección de Shorts Push Up | Cantidad mínima de artículos: 3 | 30% |
| 23 | ELEGANCIA | Monto de descuento en productos | Colección `productos-luxury` | Ninguno | 25% |
| 24 | AmoFajitex20 | Monto de descuento en productos | Todos los productos | Ninguno | 30%, tienda online y Point of Sale |

## Detalles importantes

**Día 18, bodys (paga los 2 de mayor valor, el de menor valor es gratis).**
En "Compra X, obtén Y", Shopify aplica el descuento automáticamente al artículo **de menor precio** entre los que califican. Así, la clienta paga los 2 bodys más costosos y el más económico le sale gratis.
- "Número máximo de usos por pedido": 1 si solo se regala un body por compra. Si se deja libre, con 6 bodys se regalan 2.
- La clienta debe tener los 3 bodys en el carrito; el código no agrega productos.

**Día 17, regalo.** El cubrepezones también debe estar en el carrito para que quede gratis. La página ya lo indica; conviene decirlo también por WhatsApp.

**Día 19, Marilyn.** Igual que el día 18, el 50% cae en la Marilyn de menor precio.

**Día 20, combo.** El requisito de "2 artículos" cuenta artículos de los dos productos elegidos. Shopify no exige por sí solo "1 faja + 1 brasier": 2 fajas también activarían el 25%. Si se necesita exigir exactamente una de cada una, hace falta una app de descuentos o una Shopify Function.

**Día 21, 2 prendas principales.** El mínimo de 2 artículos cuenta solo los productos de las colecciones elegidas: los accesorios no suman y no reciben descuento. Las 2 prendas pueden ser de categorías distintas (por ejemplo, una faja y un brasier).
- Revisar que las 4 colecciones no incluyan accesorios.

**Día 24.** El código se llama AmoFajitex20 pero da 30%. Se puede renombrar (por ejemplo, AmoFajitex30). Si se cambia, avisar para actualizarlo en la página.

## Cómo verificar cada código

1. Crear el código con fecha de prueba.
2. Armar en la tienda el carrito mínimo del día (por ejemplo, 3 bodys de precios distintos para el día 18).
3. Escribir el código en el checkout y revisar en el resumen que el descuento caiga donde debe.
4. Probar también un carrito que **no** cumple (por ejemplo, 1 sola prenda el día 21): el código debe rechazarse.
5. Poner la fecha real y guardar.
