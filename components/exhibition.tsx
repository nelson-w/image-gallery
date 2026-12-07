import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Grid2X2, Image as ImageIcon, ImageOff, LockKeyhole, LogOut, Maximize2, X } from "lucide-react";
import { resolvePhotoUrl, type Photo } from "@/lib/photos";
import { Brand } from "./brand";
import { PhotoCaption } from "./photo-caption";
import { LightboxCaption } from "./lightbox-caption";
import settings from "@/data/settings.json";

function Photograph({ photo, index, onOpen }: { photo: Photo; index: number; onOpen: (button: HTMLButtonElement) => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return <motion.figure className="photo-item" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "60px" }} transition={{ duration: 0.65, delay: (index % 3) * 0.07 }}>
    <button className={`photo-button ${loaded ? "is-loaded" : ""}`} onClick={event => onOpen(event.currentTarget)} aria-label={`View ${photo.title || `photograph ${index + 1}`}`} style={{ aspectRatio: loaded ? undefined : `${photo.width} / ${photo.height}` }}>
      {!loaded && !failed && <span className="image-skeleton" />}
      {failed ? <span className="image-error"><ImageOff size={23} strokeWidth={1} /><span>A moment out of reach</span><small>Open to try again</small></span> :
        <img src={photo.url} alt={photo.title || `Photograph ${index + 1}`} loading={index < 3 ? "eager" : "lazy"} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
      {!failed && <span className="photo-hover"><Maximize2 size={19} strokeWidth={1.3} /></span>}
    </button>
    <PhotoCaption photo={photo} />
  </motion.figure>;
}

function Lightbox({ photos, initial, onClose }: { photos: Photo[]; initial: number; onClose: () => void }) {
  const [index, setIndex] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const photo = photos[index];
  const navigate = useCallback((direction: number) => {
    setIndex(value => (value + direction + photos.length) % photos.length);
    setFailed(false);
    setLoaded(false);
  }, [photos.length]);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") navigate(1);
      if (event.key === "ArrowLeft") navigate(-1);
      if (event.key === "Tab") {
        const controls = dialog.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex='0']");
        if (!controls?.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    window.addEventListener("keydown", keydown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", keydown);
    };
  }, [navigate, onClose]);

  return <motion.div className="lightbox" ref={dialog} role="dialog" aria-modal="true" aria-label="Photograph viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.25 }}
    onTouchStart={event => { touch.current = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }; }}
    onTouchEnd={event => {
      if (!touch.current) return;
      const dx = event.changedTouches[0].clientX - touch.current.x;
      const dy = event.changedTouches[0].clientY - touch.current.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) navigate(dx > 0 ? -1 : 1);
      touch.current = null;
    }}>
    <div className="lightbox-top"><Brand light /><span className="eyebrow">A MOMENT, UNINTERRUPTED</span><button ref={closeButton} className="icon-button" onClick={onClose} aria-label="Close photo viewer"><X size={23} strokeWidth={1.3} /></button></div>
    <div className="lightbox-stage">
      <button className="icon-button lightbox-prev" onClick={() => navigate(-1)} aria-label="Previous photograph" disabled={photos.length < 2}><ChevronLeft size={30} strokeWidth={1} /></button>
      <div className="lightbox-image">
        {!loaded && !failed && <span className="lightbox-loading">Gathering the light…</span>}
        {failed ? <div className="image-error"><ImageOff size={30} strokeWidth={1} /><p>This photograph is temporarily unavailable.</p><button onClick={() => { setFailed(false); setLoaded(false); }}>Try again <ArrowRight size={14} /></button></div> :
          <motion.img key={photo.id} src={photo.url} alt={photo.title || "Untitled photograph"} initial={{ opacity: 0 }} animate={{ opacity: loaded ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.35 }} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
      </div>
      <button className="icon-button lightbox-next" onClick={() => navigate(1)} aria-label="Next photograph" disabled={photos.length < 2}><ChevronRight size={30} strokeWidth={1} /></button>
    </div>
    <LightboxCaption photo={photo} index={index} total={photos.length} />
    <span className="lightbox-hint">← &nbsp; → &nbsp; TO EXPLORE <span>·</span> ESC TO RETURN</span>
  </motion.div>;
}

function SiteTitleImage({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className="site-title-image" aria-hidden="true">
    {src && !failed ? <img className="site-title-image-source" src={src} alt="" onError={() => setFailed(true)} /> : <ImageIcon size={19} strokeWidth={1.3} />}
  </span>;
}

export function Exhibition({ photos, viewLabel, onLogout }: { photos: Photo[]; viewLabel: string; onLogout: () => void }) {
  const title = settings.gallery.title?.trim();
  const titleImage = settings.gallery.titleImage?.trim();
  const titleImageUrl = titleImage ? resolvePhotoUrl(titleImage) : undefined;
  const collectionEndText = settings.gallery.collectionEndText ?? "A FEW MOMENTS. AN INFINITE FEELING.";
  const [category, setCategory] = useState("All photographs");
  const [selected, setSelected] = useState<number | null>(null);
  const [compact, setCompact] = useState(false);
  const lastFocused = useRef<HTMLButtonElement | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const categories = ["All photographs", ...new Set(photos.map(photo => photo.category).filter((value): value is string => Boolean(value)))];
  const filtered = category === "All photographs" ? photos : photos.filter(photo => photo.category === category);

  return <>
    <div className="exhibition" inert={selected !== null}>
      <header className={`site-header ${settings.gallery.branding.visible ? "" : "without-brand"}${title ? " with-title" : ""}`}>
        <Brand />
        {title && <h1 className="site-title"><SiteTitleImage src={titleImageUrl} /><span className="site-title-text">{title}</span></h1>}
        <button className="logout" onClick={onLogout} aria-label={`Leave private collection: ${viewLabel}`}><LockKeyhole size={12} strokeWidth={1.5} /><span>{viewLabel}</span><LogOut size={14} strokeWidth={1.4} /></button>
      </header>
      <main>
        <section id="collection" className="collection" aria-label="Photo collection">
          <div className="collection-toolbar">
            <div className="filters" aria-label="Filter photographs">{categories.map(item => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}{category === item && <span>{String(filtered.length).padStart(2, "0")}</span>}</button>)}</div>
            <button className="view-toggle" aria-label={compact ? "Use spacious gallery layout" : "Use compact gallery layout"} aria-pressed={compact} onClick={() => setCompact(value => !value)}><Grid2X2 size={15} strokeWidth={1.3} /><span>{compact ? "Compact view" : "Gallery view"}</span></button>
          </div>
          <div className={`photo-grid ${compact ? "compact" : ""}`}>
            {filtered.map((photo, index) => <Photograph key={photo.id} photo={photo} index={index} onOpen={button => { lastFocused.current = button; setSelected(index); }} />)}
          </div>
          {!filtered.length && <p className="empty-collection">Something beautiful is on its way. Check back soon.</p>}
          <div className="collection-end"><span /><span className="eyebrow">{collectionEndText}</span><span /></div>
        </section>
      </main>
      <footer className="site-footer"><div><Brand /></div><a href="#top" onClick={event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>BACK TO THE TOP <ArrowLeft size={13} className="back-top-arrow" /></a></footer>
    </div>
    <AnimatePresence onExitComplete={() => lastFocused.current?.focus()}>{selected !== null && <Lightbox photos={filtered} initial={selected} onClose={close} />}</AnimatePresence>
  </>;
}
