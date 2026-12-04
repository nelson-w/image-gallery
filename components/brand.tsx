export function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand ${light ? "brand-light" : ""}`} href="./" aria-label="Still, home">STILL<span>.</span></a>;
}
