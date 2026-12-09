# Prompts para ChatGPT: un afiche por producto

Adjunta en ChatGPT la foto real del envase (y el logo `public/catalogo/assets/logo.png`).
Reemplaza lo que está entre [corchetes] con lo que dice la etiqueta del producto.

## Prompt base (el estándar)
```
Crea un afiche publicitario vertical en formato 3:4 (1800×2400 px) para un suplemento deportivo.
Estilo: un gorila musculoso y elegante de pie junto al producto sobre un podio de roca, fondo oscuro
con detalles dorados, iluminación dramática de estudio.
Producto: [NOMBRE Y MARCA], [PRESENTACIÓN], idéntico al envase de la foto adjunta (no cambies
la etiqueta ni el texto del envase).
Logo "Makako Fit" (el adjunto) arriba a la izquierda.
Debajo del producto, 4 recuadros hexagonales con características reales del producto:
[CARACTERÍSTICA 1], [CARACTERÍSTICA 2], [CARACTERÍSTICA 3], [CARACTERÍSTICA 4].
Reglas: NO incluyas precios, NO prometas efectos de salud ni resultados, NO inventes datos que
no estén en la etiqueta. Texto en español, bien escrito y legible.
```

## Productos con stock sin afiche

> 09-12-2026: todos estos afiches y los de las 5 ofertas ya están en el catálogo. Queda rehacer **Gel GO! Energy**: el afiche actual no muestra el producto (solo una roca con un rayo).

| Producto | Archivo | Qué poner en [corchetes] |
|---|---|---|
| Creatina 4Active 1kg | `creatina-4active-1kg-makako.webp` | 4Active Creatine, 1 kg. Características de la etiqueta (monohidrato, porciones, sabor si tiene). |
| Creatina ProSupps 1kg | `creatina-prosupps-1kg-makako.webp` | ProSupps Creatine, 1 kg. Características de la etiqueta. |
| Creatina Dragon Pharma 300g | `creatina-dragon-300g-makako.webp` | Dragon Pharma Creatine, 300 g. |
| Creatina RAW 500gr | `creatina-raw-500g-makako.webp` | RAW Creatine, 500 g (hoy usa foto de estante). |
| Crema de arroz | `crema-de-arroz-makako.webp` | Marca y sabor de la etiqueta, carbohidratos por porción. |
| Pre Hyde | `pre-hyde-makako.webp` | Pre entreno Hyde, sabor y contenido por porción. |
| Pre CBUM | `pre-cbum-makako.webp` | Pre entreno CBUM, sabor y contenido por porción. |
| Omega 3 (90 cápsulas, no el Grizzly) | `omega3-90-makako.webp` | Omega 3, 90 cápsulas, EPA/DHA de la etiqueta. |
| Gel GO! Energy (caja 10) | `gel-go-energy-makako.webp` | Gel energético GO!, caja de 10, carbohidratos por gel. |
| JetFuel SuperBurn | `jetfuel-superburn-makako.webp` | JetFuel SuperBurn, presentación de la etiqueta. |
| Colágeno | `colageno-makako.webp` | Hoy usa foto de estante. |
| Dragón pharma | `dragon-pharma-makako.webp` | Hoy usa foto de estante. |
| Psychotic GOLD watermelon | `psychotic-gold-watermelon-makako.webp` | Hoy usa foto de estante. |

Lipo 6 Intense y Lipo 6 Black ya tienen afiche; aparecerán al abrir Macaco OS.

## Las 5 ofertas con Creatina Inner
Usa el mismo prompt base, pero con dos o tres envases juntos sobre el podio, tomando las fotos de
cada envase. Sin precios en la imagen (el precio lo pone el catálogo).

| Oferta | Envases | Archivo |
|---|---|---|
| Dúo Inner | 2 × Creatina Inner | `oferta-duo-inner.webp` |
| Fuerza y Músculo | Creatina Inner + Proteína Grizzly | `oferta-fuerza-musculo.webp` |
| Energía para entrenar | Creatina Inner + Pre Hyde | `oferta-energia-entrenar.webp` |
| Volumen | Creatina Inner + Crema de arroz | `oferta-volumen.webp` |
| Bienestar completo | Creatina Inner + Glicinato de magnesio + Omega 3 (90 cáps.) | `oferta-bienestar-completo.webp` |

## Nota
El documento PRODUCTOS-Y-OFERTAS.md todavía no llegó; cuando lo envíes, se guarda en `docs/`
y se ajustan estas características con su texto.
