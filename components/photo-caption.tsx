import settings from "@/data/settings.json";
import type { Photo } from "@/lib/photos";

type CaptionSettings = {
  visible: boolean;
  showTitle: boolean;
  showDate: boolean;
};

export function PhotoCaption({ photo, options = settings.gallery.captions }: {
  photo: Pick<Photo, "title" | "date">;
  options?: CaptionSettings;
}) {
  const title = options.showTitle ? photo.title || "Untitled" : null;
  const date = options.showDate ? photo.date : null;

  if (!options.visible || (!title && !date)) return null;

  return <figcaption>
    {title && <span>{title}</span>}
    {date && <span className="photo-caption-date">{date}</span>}
  </figcaption>;
}
