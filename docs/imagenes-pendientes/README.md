# Imágenes pendientes del catálogo Makako Fit

Carpeta de trabajo para generar los afiches con ChatGPT. Mientras un producto no tenga
afiche, el catálogo lo muestra con el logo (si tiene stock). Los productos con stock cero
no se muestran.

## Cómo trabajar
1. Abre `PROMPTS.md`: cada producto tiene su prompt listo para pegar en ChatGPT.
2. Genera la imagen en formato vertical 3:4 (900×1200 o 1800×2400). Guárdala como `.webp` o `.png`.
3. Ponle el nombre indicado en la tabla (columna "Archivo") y déjala en `public/catalogo/assets/`.
4. Avísale a Claude: él agrega el producto a `imagenes` en `public/catalogo/catalogo.json`
   (o a `productImage` en `packs.json` para las ofertas) y publica con tu OK.

Alternativa: subir la foto en Macaco OS (ficha del producto). Un afiche puesto en
`imagenes` siempre gana sobre la foto de Macaco OS.

## Formato estándar
Vertical 3:4, estilo gorila con podio de roca, logo Makako Fit arriba a la izquierda,
4 recuadros hexagonales con características, sin precios y sin promesas de salud.
