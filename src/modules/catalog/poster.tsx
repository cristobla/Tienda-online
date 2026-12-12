import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { LOGO_FULL_VIEWBOX, LOGO_SPARK, LOGO_TAG, LOGO_TAG_Y, LOGO_WORD } from "@/components/store/logo-paths";
import { env } from "@/lib/env";
import { formatCLP } from "@/modules/chile";
import { contentLabel, unitPriceLabel } from "./pricing";
import type { getPosterProduct } from "./queries";

// Afiche para redes (1080×1350, 4:5) con la foto REAL del producto y su precio vigente; nunca un «antes» que no existió.
// Fondos de Codex en src/assets/afiches/fondo-<tema>.png (sin productos ni texto); sin archivo, color liso.
const THEMES = {
  relampago: { bg: "#102a33", ink: "#ffffff", soft: "#dcf4eb", shelf: "#1b3f4b" },
  hogar: { bg: "#f3f8f6", ink: "#102a33", soft: "#055a73", shelf: "#102a33" },
  botiquin: { bg: "#dcf4eb", ink: "#102a33", soft: "#055a73", shelf: "#102a33" },
  cuidado: { bg: "#097a99", ink: "#ffffff", soft: "#dcf4eb", shelf: "#102a33" },
} as const;
type Theme = keyof typeof THEMES;
// Borde superior de la repisa dibujada en cada fondo de Codex (medido en 1080 × 1350); sin fondo, la repisa propia va en 990.
const SHELF_Y: Record<Theme, number> = { relampago: 891, hogar: 932, botiquin: 949, cuidado: 967 };
const BY_AISLE: Record<string, Theme> = { "botiquin-y-bienestar": "botiquin", "aseo-del-hogar": "hogar", "higiene-personal": "cuidado" };
const asset = (...p: string[]) => join(process.cwd(), "src/assets", ...p);
const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/** PNG del afiche. `fondo` elige el tema; sin él, Relámpago si es oferta real o el del pasillo. */
export async function posterImage(p: NonNullable<Awaited<ReturnType<typeof getPosterProduct>>>, fondo?: string | null) {
  const offer = p.compareAtPrice != null && p.compareAtPrice > p.price;
  const theme: Theme = (fondo ?? "") in THEMES ? (fondo as Theme) : offer ? "relampago" : (BY_AISLE[p.aisle ?? ""] ?? "hogar");
  const t = THEMES[theme];
  const bgFile = asset("afiches", `fondo-${theme}.png`);
  const [rotulo, texto, bg, photo] = await Promise.all([
    readFile(asset("fuentes", "archivo-rotulo.ttf")),
    readFile(asset("fuentes", "archivo-texto.ttf")),
    existsSync(bgFile) ? sharp(bgFile).resize(1080, 1350, { fit: "cover" }).png().toBuffer() : null,
    p.imageUrl?.startsWith("/media/")
      ? sharp(join(env.UPLOAD_DIR, basename(decodeURIComponent(p.imageUrl)))).resize(900, 900, { fit: "inside" }).png().toBuffer().catch(() => null)
      : null,
  ]);
  const size = contentLabel(p);
  const unit = unitPriceLabel(p);
  const nameSize = p.name.length > 48 ? 58 : p.name.length > 30 ? 68 : 82;
  const shelf = bg ? SHELF_Y[theme] : 990;
  const card = shelf - 470;

  return new ImageResponse(
    <div style={{ width: 1080, height: 1350, display: "flex", flexDirection: "column", position: "relative", background: t.bg, color: t.ink, fontFamily: "Texto" }}>
      {bg && <img src={dataUrl(bg)} width={1080} height={1350} style={{ position: "absolute", top: 0, left: 0 }} alt="" />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "56px 64px 0" }}>
        <svg width="250" height="146" viewBox={LOGO_FULL_VIEWBOX}>
          <path d={LOGO_WORD} fill={t.ink} />
          <path d={LOGO_SPARK} fill="#4fe0a8" />
          <path d={LOGO_TAG} transform={`translate(0 ${LOGO_TAG_Y})`} fill={t.soft} />
        </svg>
        {offer && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#4fe0a8", color: "#102a33", borderRadius: 999, padding: "12px 26px", fontFamily: "Rotulo", fontSize: 40, letterSpacing: 1 }}>
            <svg width="30" height="30" viewBox="0 0 40 40">
              <path fill="#102a33" d="M20 0Q23.4 16.6 36 20Q23.4 23.4 20 40Q16.6 23.4 4 20Q16.6 16.6 20 0Z" />
            </svg>
            RELÁMPAGO
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", padding: "22px 64px 0", maxWidth: 1000 }}>
        {p.brandName && <div style={{ fontSize: 30, color: t.soft, letterSpacing: 3, textTransform: "uppercase" }}>{p.brandName}</div>}
        <div style={{ marginTop: 6, fontFamily: "Rotulo", fontSize: nameSize, lineHeight: 1.02 }}>{p.name}</div>
      </div>
      {/* Tarjeta blanca: la foto del proveedor (fondo blanco) se ve intencional sobre cualquier fondo. */}
      <div style={{ position: "absolute", left: 250, top: 470, width: 580, height: card, display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff", borderRadius: 32, boxShadow: "0 24px 48px -24px rgba(16,42,51,0.45)" }}>
        {photo ? (
          <img src={dataUrl(photo)} style={{ maxWidth: 500, maxHeight: card - 60, objectFit: "contain" }} alt="" />
        ) : (
          <div style={{ fontSize: 34, color: "#055a73" }}>Foto pendiente</div>
        )}
      </div>
      {!bg && <div style={{ position: "absolute", left: 0, top: 990, width: 1080, height: 30, background: t.shelf }} />}
      <div style={{ position: "absolute", left: 64, top: shelf + 30, display: "flex", flexDirection: "column", background: "#ffe14d", color: "#102a33", padding: "16px 30px 20px", borderRadius: 4, boxShadow: "0 4px 0 rgba(16,42,51,0.18)" }}>
        {offer && <div style={{ fontSize: 30, textDecoration: "line-through", opacity: 0.75 }}>Antes {formatCLP(p.compareAtPrice!)}</div>}
        <div style={{ fontFamily: "Rotulo", fontSize: 128, lineHeight: 1 }}>{formatCLP(p.price)}</div>
        {(size || unit) && <div style={{ marginTop: 6, fontSize: 28 }}>{[size, unit].filter(Boolean).join(" · ")}</div>}
      </div>
      <div style={{ position: "absolute", right: 64, bottom: 64, width: 380, display: "flex", flexDirection: "column", alignItems: "flex-end", fontSize: 30, lineHeight: 1.25, textAlign: "right" }}>
        <div style={{ fontFamily: "Rotulo", fontSize: 40 }}>Precio de distribuidora,</div>
        <div style={{ fontFamily: "Rotulo", fontSize: 40, color: theme === "hogar" || theme === "botiquin" ? "#055a73" : "#4fe0a8" }}>cariño de barrio</div>
      </div>
    </div>,
    {
      width: 1080,
      height: 1350,
      fonts: [
        { name: "Rotulo", data: rotulo, weight: 800 },
        { name: "Texto", data: texto, weight: 600 },
      ],
    },
  );
}
