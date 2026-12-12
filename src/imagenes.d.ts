// Tipos de las imágenes importadas (`import foto from "./x.webp"`). Next los declara en next-env.d.ts, que no está en git
// y solo existe después de compilar: sin esta línea, la revisión de tipos del CI (antes del build) falla.
/// <reference types="next/image-types/global" />
