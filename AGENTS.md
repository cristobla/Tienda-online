# Distribuidora Barak — guía común para todos los agentes

Este archivo lo leen TODOS los que trabajan en el proyecto: Claude Code (jefe planificador), ChatGPT/Codex, Antigravity (Gemini) y cualquier subagente. Si un encargo contradice este archivo, gana este archivo y se avisa a Claude. Las decisiones y su porqué están en `docs/BITACORA.md`.

## 1. Misión
**Distribuidora Barak** es una distribuidora de barrio en Chile con local físico y tienda online («Precio de distribuidora, cariño de barrio»). La tienda online está en etapa de demostración: todavía no está publicada en un servidor propio ni cobra en línea.

Todo lo que se haga debe servir a este propósito:
1. **Corto plazo:** un catálogo impecable y ofertas rentables que generen un flujo de ventas.
2. **Mediano plazo:** construir la marca y hacer contenido en redes sociales que empuje la venta.
3. **Largo plazo:** traer productos novedosos y virales y comprar al por mayor. La identidad de la marca nace de tres cosas: **precio, volumen y viralidad**.

**Qué vendemos hoy:**
- higiene y cuidado personal;
- aseo del hogar;
- accesorios: cepillos, esponjas, paños, guantes, cuidado del calzado y del auto, y tabaquería;
- desde el 2026-12-10, por decisión del dueño: **botiquín y bienestar**, es decir, primeros auxilios, insumos médicos, salud sexual, suplementos y línea natural (proveedor: Droguería Gava).

**Qué NO vendemos:** medicamentos (tampoco los de venta libre ni las cremas medicadas) ni alimentos o bebidas, salvo la línea natural aprobada el 2026-12-10 (endulzantes e hierbas en bolsitas). Los artículos de bazar (pilas, globos, hilos, guateros, aromatizantes) quedan en borrador hasta que el dueño decida si se crea una categoría para ellos.

**Tabaquería:** se vende, pero **nunca** se publicita. No entra en ofertas, afiches, publicidad flotante, redes ni correos, porque la Ley del Tabaco prohíbe su publicidad. Es solo para mayores de 18 años.

## 2. Público (los cuatro, en este orden de cercanía)
| Segmento | Qué busca | Qué le ofrecemos |
|---|---|---|
| Hogares del barrio | Compra chica y frecuente, buen precio, rapidez | Retiro en el local, despacho cercano, Relámpagos semanales |
| Condominios, oficinas y pymes | Compra por volumen y repetida, factura | Formatos grandes, packs, cotización, precio por cantidad |
| Almacenes y minimarkets | Reventa | Cajas y displays cerrados, precio por mayor |
| Todo Chile por redes | Precio llamativo y productos novedosos | Contenido, productos virales, despacho a regiones |

## 3. Tono y marca
- **Identidad aprobada: «Destello Barak»** (dueño, 2026-12-09; se mantiene, decisión 2026-12-10). Logo «Barak» con destello menta; colores agua y tinta; ofertas = **Relámpagos**. Detalle visual en `CLAUDE.md` («Identidad Destello Barak») y tokens en `src/app/globals.css`.
- **Voz:** cercana, clara y honesta. Tuteo, español de Chile neutro, frases cortas, números concretos («$1.200, 750 ml»). Primero el beneficio y después la especificación.
- **Prohibido:** superlativos vacíos («el mejor del mundo»), urgencia falsa, promesas que el envase no hace (salud, «elimina el 100 %», «hipoalergénico» si el envase no lo dice) y modismos forzados.

## 4. Reglas fijas (para ti y para cualquier agente)
1. **No se inventa nada.** Cada precio, costo, proveedor o dato de mercado lleva su fuente (URL) y la fecha de consulta (AAAA-MM-DD). Lo que sea suposición se marca **[SUPUESTO]**. Si un texto necesita un dato del negocio que no tienes (dirección, RUT, plazos, políticas), deja `[COMPLETAR: …]`.
2. **Nada falso para vender:** ni reseñas, testimonios, stock, cantidad de «vendidos», cuentas regresivas sin fecha de término real, ni precios «antes» que nunca existieron. Una oferta es real: el precio anterior es el que el producto tuvo de verdad.
3. **Fotos:** deben mostrar el producto exacto que se vende (marca, variante y tamaño). Fuentes permitidas, en este orden:
   1. fotos oficiales de la marca o del fabricante (sitio oficial o tienda oficial de la marca), con la fuente registrada (decisión del dueño 2026-12-10);
   2. fotos propias del local;
   3. bancos con licencia comercial libre (Unsplash, Pexels) **solo** para banners o ambiente, **nunca** como foto principal de un producto.

   4. fotos de tiendas chilenas (supermercados o farmacias) del producto exacto. Se permiten desde el 2026-12-10 por decisión del dueño, que asume el riesgo de un reclamo por derechos de autor: si alguien reclama, se retiran. Nunca fotos de usuarios de marketplaces, miniaturas de buscadores ni imágenes con marca de agua.

   El origen de cada imagen queda en `docs/FOTOS.md`; lo que no tiene foto válida va a `docs/FOTOS_PENDIENTES.md`. Formato: cuadrada 1:1, mínimo 1200 px, WebP, fondo limpio y texto alternativo descriptivo.
4. **Margen mínimo: 20 %** (dueño, 2026-12-10). Se calcula sobre el precio sin IVA:
   `margen = (precio ÷ 1,19 − costo neto − comisión del medio de pago − despacho que absorbe la tienda − publicidad asignada) ÷ (precio ÷ 1,19)`.
   Ninguna oferta queda bajo el 20 %. Los costos reales están en la exportación de la caja (carpeta `/datos/`, fuera de git) y **nunca** se publican ni se suben al repositorio.
5. **Ante la duda:** si equivocarse sale caro o es difícil de deshacer, se pregunta al dueño antes. Si es menor, se decide y se anota en `docs/BITACORA.md`.
6. **Pasos chicos y comprobados:** nada está «terminado» sin revisarlo (abrir la página, mirarla en el celular y correr las pruebas y el build si hubo código).
7. **Estándar de calidad** (dueño, 2026-12-11): todo lo que se entregue tiene que verse y funcionar mejor que las tiendas de referencia del rubro (por ejemplo laoferta.cl). Se usan todas las herramientas disponibles, también otras nuevas si suman, y nada se da por bueno sin mirarlo terminado en pantalla. Vale para Claude, Codex y Antigravity.

## 5. Taxonomía
**Categorías** (las únicas válidas; un producto publicado siempre tiene una):
- Higiene personal › Afeitado · Bebé · Cuidado capilar · Cuidado corporal · Cuidado dental · Cuidado facial · Desodorantes · Fragancias · Higiene femenina · Protección solar
- Aseo del hogar › Bolsas de basura · Cocina (› Lavalozas) · Desinfectantes y cloro · Insecticidas · Lavado de ropa · Limpiadores · Papeles
- Accesorios › Cepillos y peines · Cuidado del auto · Cuidado del calzado · Esponjas y paños · Guantes

Una categoría nueva solo se crea con el visto bueno de Claude y se anota aquí.

- Botiquín y bienestar › Primeros auxilios · Insumos médicos · Salud sexual · Suplementos y vitaminas · Línea natural y endulzantes (creada 2026-12-10)
- Accesorios › Tabaquería (creada 2026-12-10; sin publicidad)

**Etiquetas comerciales** (se combinan con la categoría; definidas 2026-12-10):
| Etiqueta | Cuándo se usa |
|---|---|
| `relampago` | Oferta vigente con precio anterior real |
| `pack` | Varias unidades o productos que se venden juntos |
| `por-mayor` | Caja, display o embalaje cerrado para reventa |
| `formato-familiar` | 1 L o más, 1 kg o más, o 3 unidades o más |
| `nuevo` | Lleva 30 días o menos en el catálogo |
| `viral` | Tendencia comprobada (fuente con URL y fecha) |
| `exclusivo-seguidores` | Oferta solo con el código publicado en redes |

## 6. Dónde está cada cosa
- **Repositorio** (`Documents/Tienda-online`): la tienda (Next.js). La arquitectura está en `docs/ARQUITECTURA.md` y las fases en `CLAUDE.md`.
- **Documentos del plan** (`docs/`):
  - `BITACORA.md`: decisiones y tareas;
  - `AUDITORIA.md`: estado del catálogo y de la página;
  - `ESTRATEGIA_OFERTAS.md`;
  - `FOTOS.md` y `FOTOS_PENDIENTES.md`;
  - `PRODUCTOS_VIRALES.md`;
  - `IDEAS.md`: ideas grandes que esperan el OK del dueño;
  - `brief-antigravity.md`.
- **Fuera del repositorio** (en `C:/Users/csoto/Documents/`):
  - `Barak-investigacion/`: encargos y resultados de Antigravity y Codex;
  - `Barak-diseno/`: logo y gráficas;
  - `Tienda-fotos/`: fotos de productos.
- **Datos reales del negocio:** `/datos/` en el repositorio (ignorado por git). Ahí van los costos, las exportaciones de la caja y los programas de carga.

## 7. Cómo entrega cada agente
**Todo encargo debe ser autocontenido.** Los agentes no ven las conversaciones, así que cada encargo incluye:
- la misión resumida;
- las reglas de este archivo que apliquen;
- la tarea;
- el formato exacto de entrega;
- lo que NO debe hacer.

- **ChatGPT / Codex** (trabajo pesado: textos, clasificación, búsquedas largas):
  - corre con `codex exec` en modo solo lectura; en Windows no puede leer archivos, así que los datos van dentro del encargo;
  - entrega **solo** su mensaje final, en el formato pedido (JSON válido o Markdown), sin texto extra;
  - no edita el repositorio, no hace commits y no inventa datos.
- **Antigravity / Gemini** (investigación web: precios de competencia, proveedores principales, SEO y redes):
  - lee su encargo en `Barak-investigacion/` y escribe allí sus resultados, con las columnas exactas que pide el encargo;
  - cada dato lleva su URL y fecha;
  - no toca el repositorio.
- **Subagentes de Claude:** informan qué verificaron y qué no.
- **Claude Code:**
  - valida todo lo que entregan los demás (revisa una muestra de URLs y descarta valores absurdos o sin fuente);
  - aplica los cambios con los servicios del panel, que dejan auditoría;
  - anota las decisiones en `docs/BITACORA.md`.

## 8. Reglas de código (si te piden cambiar la tienda)
- Escribe en español de Chile (textos, comentarios, mensajes).
- Trabajas en tu propia rama o copia. **No hagas commit, push, merge ni cambies de rama**: deja los cambios en el directorio de trabajo; los revisa Claude y el dueño decide.
- Haz solo la tarea pedida; no reformatees ni «mejores» archivos que no la necesitan. Al terminar, resume qué archivos cambiaste y qué quedó pendiente o con duda.
- **Zonas que NO tocas** salvo pedido explícito:
  - `src/modules/payments`, `orders`, `inventory`, `auth` y `promotions`: dinero, stock y seguridad;
  - `src/db/schema` y `drizzle/` (migraciones);
  - `next.config.ts`, `Dockerfile` y `docker-compose*.yml`;
  - `.env*`, `/datos/` y `.claude/`.
- **Stack:** Next.js App Router · TypeScript estricto · PostgreSQL 16 · Drizzle · Zod · Tailwind CSS v4 · Vitest contra PostgreSQL real. La lógica de negocio va en `src/modules/<dominio>/`; las páginas y acciones son delgadas.
- **Stock:** todo cambio pasa por el servicio de inventario (`applyMovement`); nunca se edita `stock_on_hand` directamente.
- **Montos:** en CLP enteros, IVA incluido; los totales se recalculan siempre en el servidor.
- **Diseño:** usa los tokens de `src/app/globals.css`:
  - `menta` solo para comprar;
  - `fleje` solo para precios;
  - `oferta` solo para ofertas.

  Los íconos son propios (`src/components/icons.tsx`); no se usan librerías de componentes.
- **Antes de entregar código:** corre `npm run typecheck` y `npm test`.
