import settings from "@/data/settings.json";
import type { Photo } from "@/lib/photos";

export function LightboxCaption({ photo, index, total, options = settings.gallery.captions }: {
  photo: Pick<Photo, "title" | "description" | "date">;
  index: number;
  total: number;
  options?: typeof settings.gallery.captions;
}) {
  const title = options.visible && options.showTitle ? photo.title : undefined;
  const description = options.visible ? photo.description : undefined;
  const date = options.visible && options.showDate ? photo.date : undefined;

  return <div className="lightbox-bottom" aria-live="polite">
    {(title || description) && <div>
      {title && <h2>{title}</h2>}
      {description && <p>{description}</p>}
    </div>}
    <div className="lightbox-position">
      <span>{String(index + 1).padStart(2, "0")} <i>/ {String(total).padStart(2, "0")}</i></span>
      {date && <small>{date}</small>}
    </div>
  </div>;
}
