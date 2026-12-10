import { ImageResponse } from "next/og";
import { LOGO_FULL_VIEWBOX, LOGO_SPARK, LOGO_TAG, LOGO_TAG_Y, LOGO_WORD } from "@/components/store/logo-paths";
import { getSettings } from "@/modules/settings";

// Imagen al compartir la tienda en redes y mensajería. Los productos con foto usan la suya (ver su generateMetadata).
// Identidad «Destello Barak» (globals.css): franja agua, logo en negativo con el destello menta y el amarillo del fleje.
export const alt = "Imagen de la tienda";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Con los datos vigentes de la tienda (la compilación no tiene base de datos).
export const dynamic = "force-dynamic";

export default async function OpengraphImage() {
  const st = await getSettings();
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#097a99", color: "white" }}>
      <svg width="560" height="315" viewBox={LOGO_FULL_VIEWBOX}>
        <path d={LOGO_WORD} fill="#ffffff" />
        <path d={LOGO_SPARK} fill="#4fe0a8" />
        <path d={LOGO_TAG} transform={`translate(0 ${LOGO_TAG_Y})`} fill="#dcf4eb" />
      </svg>
      <div style={{ marginTop: 20, fontSize: 38, maxWidth: 980, opacity: 0.95 }}>{st.description}</div>
      <div style={{ marginTop: 48, fontSize: 30, background: "#ffe14d", color: "#102a33", padding: "10px 24px", borderRadius: 4, alignSelf: "flex-start" }}>
        Despacho a todo Chile · Precios con IVA incluido
      </div>
    </div>,
    size,
  );
}
