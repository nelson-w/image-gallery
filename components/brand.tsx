import settings from "@/data/settings.json";

export function Brand({ light = false, visible = settings.gallery.branding.visible }: { light?: boolean; visible?: boolean }) {
  if (!visible) return null;

  return <a className={`brand ${light ? "brand-light" : ""}`} href="./" aria-label="Still, home">STILL<span>.</span></a>;
}
