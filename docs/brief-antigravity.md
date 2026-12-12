# Encargo para Antigravity: precios de la competencia y proveedores principales

> Copia este texto completo en Antigravity. Es autocontenido: no necesitas ver ninguna conversación anterior.

## 1. Quiénes somos y para qué sirve esto
**Distribuidora Barak** es una distribuidora de barrio en Chile con local físico y tienda online («Precio de distribuidora, cariño de barrio»). Vendemos higiene personal, cuidado personal, aseo del hogar y accesorios de limpieza a hogares del barrio, condominios y oficinas, almacenes y gente de todo Chile que llega por redes sociales.

Con tu investigación vamos a:
1. Saber si nuestros precios son competitivos de verdad.
2. Diseñar ofertas semanales («Relámpagos») que sean llamativas y rentables.
3. Encontrar a quién comprarle al por mayor: fabricantes, importadores y distribuidores oficiales, **no revendedores**.

## 2. Reglas que no se rompen
- **No se inventa nada.** Cada precio lleva la URL exacta donde lo viste y la fecha de consulta (AAAA-MM-DD). Si no encuentras un dato, deja la celda vacía y explícalo en `nota`. Lo que sea suposición se marca `[SUPUESTO]`.
- **Mismo producto:** misma marca, línea, variante y tamaño. Si solo encuentras otro tamaño, regístralo igual, con `mismo_formato = no` y el formato que encontraste.
- **Precio de venta al público en Chile, en pesos con IVA incluido** (el que paga el cliente final). Si la tienda muestra precio de oferta y precio normal, anota los dos.
- **Solo fuentes públicas:** no crees cuentas, no inicies sesión, no completes formularios ni contactes a nadie.
- **No escribas ni modifiques nada fuera de la carpeta de resultados** indicada abajo.
- **Estándar de calidad (regla del dueño para todos los agentes):** lo que entregues tiene que servir para quedar mejor que las tiendas de referencia del rubro (por ejemplo laoferta.cl). Usa todas las herramientas que tengas y revisa tu entrega completa antes de darla por terminada.

## 3. Tarea A: precios de la competencia (los productos de la sección 6)
Para cada producto, busca su precio en **al menos 3 competidores chilenos** distintos. Prioriza este orden:
1. Supermercados: Lider, Jumbo, Santa Isabel, Unimarc, Tottus.
2. Farmacias, para higiene personal: Cruz Verde, Salcobrand, Ahumada.
3. Distribuidoras y mayoristas online: por ejemplo, Outlet de Aseo, Dipisa, Central Mayorista, Alvi.
4. Mercado Libre, solo vendedores con tienda oficial o reputación alta.

Escribe `precios.csv` con estas columnas exactas, separadas por `;`, en UTF-8 y una fila por precio encontrado:

```
sku;producto;competidor;tipo_competidor;url;precio_clp;precio_normal_clp;es_oferta;incluye_envio;formato_encontrado;mismo_formato;fecha_consulta;nota
```

| Columna | Qué va |
|---|---|
| `sku` | Copia exacta del SKU de la lista |
| `tipo_competidor` | `supermercado`, `farmacia`, `distribuidora`, `mayorista`, `marketplace` o `tienda_marca` |
| `precio_clp` | Precio que paga el cliente hoy, entero y sin puntos (`2990`) |
| `precio_normal_clp` | Precio normal si el de hoy es una oferta; si no, vacío |
| `es_oferta` | `si` o `no` |
| `incluye_envio` | `si`, `no` o `retiro`. Si el sitio dice desde qué monto despacha gratis, anótalo en `nota` |
| `formato_encontrado` | El tamaño que viste (`750 ml`, `pack 3 x 90 g`) |
| `mismo_formato` | `si` o `no` |

## 4. Tarea B: proveedores principales
Para las marcas de la lista, averigua **quién fabrica, importa o distribuye oficialmente en Chile** y cómo le compra un negocio chico (almacén o distribuidora de barrio). Queremos la fuente principal (fabricante, importador o distribuidor oficial), no otra tienda que revende.

Escribe `proveedores.csv`, con columnas separadas por `;`:

```
marca;categoria;proveedor;tipo;sitio_web;como_comprar;pedido_minimo;precio_mayorista_publico;zona_despacho;fuente_url;fecha_consulta;nota
```

| Columna | Qué va |
|---|---|
| `tipo` | `fabricante`, `importador`, `distribuidor_oficial` o `mayorista` |
| `como_comprar` | Lo que el sitio dice: formulario B2B, vendedor en terreno, sala de ventas, tienda mayorista online |
| `pedido_minimo` y `precio_mayorista_publico` | Solo si están publicados; si no, vacío |
| `zona_despacho` | Por ejemplo, «Región Metropolitana» o «todo Chile» |

Agrega también, en `proveedores.csv`, los mayoristas generales de aseo e higiene que encuentres para Santiago (con `marca` = `varias`), con las mismas reglas.

## 5. Entrega
- Guarda todo en `C:/Users/csoto/Documents/Barak-investigacion/resultados/precios/` con estos archivos:
  - `precios.csv`;
  - `proveedores.csv`;
  - `informe.md`, con:
    - qué productos no encontraste y por qué;
    - qué tiendas bloquearon la consulta;
    - 5 observaciones útiles para armar ofertas (por ejemplo, «Lider tiene Quix 750 ml a $1.990 todas las semanas»), cada una con su fuente.
- Si no alcanzas a cubrir todo, entrega lo que tengas con las filas completas; no rellenes con estimaciones.

## 6. Productos (sku · producto · categoría · nuestro precio con IVA)

- 4005900392602 · Crema de afeitar Nivea Men con aloe vera · Afeitado · $3.990
- 7804902001133 · Crema de afeitar Williams roja · Afeitado · $2.690
- 7804902001140 · Crema de afeitar Williams verde · Afeitado · $2.690
- 7502214739620 · Máquina de afeitar Schick 4 hojas · Afeitado · $1.000
- 43985674785643856348 · Máquina de afeitar Schick Quattro Men 1 unidad · Afeitado · $699
- 09578659875698756987000 · Máquina de afeitar Schick Quattro Men display · Afeitado · $6.990
- 98989875757565360 · Máquina de afeitar Schick Quattro Women 1 unidad · Afeitado · $699
- 67567567567523423423423 · Máquina de afeitar Schick Quattro Women display · Afeitado · $6.990
- 7804995100591 · Set Bambino niña 12 piezas · Bebé · $6.990
- 7804995100607 · Set Bambino niño 12 piezas · Bebé · $6.990
- 7804995103356 · Set de pañales tutos Bambino 3 unidades · Bebé · $3.990
- 7891055626924 · Pack de cepillo y peineta Condor · Cepillos y peines · $2.000
- 7891150103825 · Acondicionador Dove Hidratación 650 ml · Cuidado capilar · $5.500
- 7500435158664 · Acondicionador Herbal Essences manzanilla 865 ml · Cuidado capilar · $7.500
- 7500435215749 · Acondicionador Herbal Essences Rose Hips 865 ml · Cuidado capilar · $7.500
- 7500435145510 · Shampoo Herbal Essences 865 ml · Cuidado capilar · $7.500
- 7500435158015 · Shampoo Herbal Essences Chamomile 865 ml · Cuidado capilar · $7.500
- 7506306252868 · Crema corporal Dove 400 ml · Cuidado corporal · $7.500
- 8410190585997 · Crema Lacto Urea reparadora 500 ml · Cuidado corporal · $5.990
- 8411135006423 · Crema Lactourea piel seca 400 ml · Cuidado corporal · $5.990
- 8411135008137 · Jabón líquido Lactovit óleo piel extra seca 700 ml · Cuidado corporal · $5.990
- 8411135008113 · Jabón líquido Lactovit reparador 700 ml · Cuidado corporal · $5.990
- 7805050582734 · Cera en aerosol Kit 339 g · Cuidado del auto · $1.790
- 7794640171758 · Adhesivo dental Corega sin sabor 70 g · Cuidado dental · $10.000
- 7794640171703 · Adhesivo dental Corega Ultra sabor menta 40 g · Cuidado dental · $3.500
- 5675675675675623423423123 · Cepillos dentales Colgate Super Flexi Black 12 unidades · Cuidado dental · $3.290
- 12356 · Corega · Cuidado dental · $10.000
- 454524515 · Corega 70 g · Cuidado dental · $8.490
- 7702035432506 · Enjuague bucal Listerine Cool Mint Frescura Intensiva 1 L · Cuidado dental · $4.200
- 657878979764564563213216879879874654654654 · Enjuague bucal Oral Fresh Zero sin alcohol 250 ml · Cuidado dental · $820
- 987978654654921321654354687 · Oral Fresh Kids 250 ml · Cuidado dental · $820
- 77788778 · Producto Aquafresh · Cuidado dental · $790
- 7702003006265 · Agua micelar Nivea 400 ml · Cuidado facial · $4.200
- 650240051630 · Agua micelar Tetrical Detox 600 ml · Cuidado facial · $3.200
- 4005900806161 · Hidratante facial Nivea Rose Care 150 ml · Cuidado facial · $3.250
- 7806519000493 · Toallitas desmaquillantes Faceclin 25 unidades · Cuidado facial · $1.000
- 7805080100021 · Cloro Clorinda 1 kg · Desinfectantes y cloro · $1.500
- 7791293025780 · Axe Apollo · Desodorantes · $2.990
- 7791293043807 · Axe Musk · Desodorantes · $2.990
- 90909090909099008 · Desodorante Nivea Black & White 72 horas · Desodorantes · $1.590
- 34534534567876867867 · Desodorante Nivea Men Active Dry Silver 72 horas · Desodorantes · $1.590
- 4005900376459 · Desodorante Nivea Men Black & White · Desodorantes · $3.000
- 425234523532523532532 · Desodorante Nivea Men Deep Dark Wood 72 horas · Desodorantes · $1.590
- 4005900919557 · Desodorante Nivea Men Deep Darkwood en barra · Desodorantes · $2.000
- 777777734343443242432432 · Desodorante Nivea Protect & Care 0% alcohol 72 horas · Desodorantes · $1.590
- 4006000067247 · Desodorante Nivea Tono Natural en barra · Desodorantes · $2.000
- 7500435156882 · Desodorante Old Spice Sudor Defense spray 150 ml · Desodorantes · $2.000
- 6058678967867587 · Desodorante Rexona Aloe Vera en barra 72 horas · Desodorantes · $1.620
- 8656867986789658624 · Desodorante Rexona Cotton Dry 72 horas · Desodorantes · $1.620
- 98675486549679675487 · Desodorante Rexona Invisible blanco 72 horas · Desodorantes · $1.620
- 21321321323213212 · Desodorante Rexona Invisible negro 72 horas · Desodorantes · $1.620
- 7791293041773 · Desodorante Rexona Power Dry 150 ml · Desodorantes · $2.000
- 7509546061542 · Desodorante Speed Stick Clinical Complete 50 g · Desodorantes · $3.990
- 7804900000039 · Pack de desodorante Etiquet 50 g · Desodorantes · $3.200
- 7804877082526 · Esponjas multiuso Brisol 4 unidades · Esponjas y paños · $1.000
- 7805000045722 · Loción Denim Musk 75 ml · Fragancias · $3.200
- 7804902007128 · Loción Pino Colbert 120 ml · Fragancias · $4.200
- 7804902034780 · Pack de colonia y crema Ego Black · Fragancias · $3.990
- 7809536100733 · Apósitos multiuso Para Ti talla única 20 unidades · Higiene femenina · $2.500
- 7809536100542 · Apósitos Para Ti talla XG 20 unidades · Higiene femenina · $5.000
- 7804918452059 · Copa menstrual Bentley talla XS · Higiene femenina · $2.690
- 888888777776666655552 · Alcohol gel Pielarmina · Higiene personal · $890
- 7809536100788 · Pañales de adulto Ptoactive talla XG 8 unidades · Higiene personal · $3.990
- 7805040005274 · Insecticida Killer Casa y Jardín 240 g · Insecticidas · $2.200
- 7805040005304 · Insecticida Killer mata arañas y cucarachas 240 g · Insecticidas · $2.200
- 7805040005281 · Insecticida Killer mata moscas, mosquitos y zancudos 233 g · Insecticidas · $2.200
- 7500435160544 · Detergente Ariel 1,8 L · Lavado de ropa · $6.000
- 7791290792890 · Detergente Drive Evolution 2,7 L · Lavado de ropa · $5.000
- 7891150067707 · Detergente Omo 3 L · Lavado de ropa · $3.990
- 7790990003664 · Lavalozas Magistral 500 ml · Lavalozas · $2.500
- 7804609730459 · Crema multiusos Wyn 750 g · Limpiadores · $1.690
- 7751851024006 · Limpiador de inodoro Sapolio WC · Limpiadores · $2.500
- 7790520020802 · Purificador Pato con aplicador · Limpiadores · $2.000
- 5266 · Papel Nova industrial · Papeles · $2.000
- 7804945065307 · Pantalla solar corporal Simond's Dermo Cream 200 ml · Protección solar · $2.690
- 7800004005185 · Protector solar Leblon Antiox · Protección solar · $2.580
- 7800004005192 · Protector solar Leblon Pronalen Sport · Protección solar · $2.690

Total: 77 productos.
