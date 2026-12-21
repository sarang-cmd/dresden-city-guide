import { useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { art } from "./art";
import type { PhotoItem } from "./guide";

const plain = (s: string) =>
  s
    .replace(/(\d)[–—](?=\))/g, "$1-")
    .replace(/\s*[–—]\s*/g, " - ");

export function SmartImage({
  src,
  alt,
  icon,
  label,
  night = false,
  className = "",
  eager = false,
}: {
  src?: string;
  alt: string;
  icon: string;
  label?: string;
  night?: boolean;
  className?: string;
  eager?: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error",
  );
  useEffect(() => {
    setStatus(src ? "loading" : "error");
  }, [src]);
  return (
    <div className={`smart-photo ${className} ${status}`}>
      <div className="photo-placeholder" aria-hidden={status === "loaded"}>
        <img src={art(icon, night).src} alt="" />
        {label && <span>{label}</span>}
      </div>
      {src && status !== "error" && (
        <img
          className="photo-img"
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
      {status === "error" && (
        <span className="photo-note">Photo unavailable</span>
      )}
    </div>
  );
}

export function PhotoGallery({
  photos,
  name,
  night,
}: {
  photos: PhotoItem[];
  name: string;
  night: boolean;
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [name]);
  if (!photos.length) return null;
  const active = photos[Math.min(index, photos.length - 1)];
  return (
    <div className="gallery-card">
      <SmartImage
        key={active.url}
        src={active.url || active.thumb}
        alt={`${name}: ${plain(active.caption).slice(0, 100)}`}
        icon="view"
        label={name}
        night={night}
        className="card-main-photo"
      />
      <div className="photo-credit">
        <span>
          {plain(active.author)} · {active.license}
        </span>
        {active.page ? (
          <a href={active.page} target="_blank" rel="noreferrer">
            {plain(active.file)}
          </a>
        ) : (
          <span>{plain(active.file)}</span>
        )}
      </div>
      {photos.length > 1 && (
        <div className="photo-thumbs" aria-label={`More photos of ${name}`}>
          {photos.map((p, i) => (
            <button
              key={p.url + i}
              className={i === index ? "current" : ""}
              onClick={() => setIndex(i)}
              aria-label={`Photo ${i + 1} of ${photos.length}`}
              aria-pressed={i === index}
            >
              <SmartImage
                src={p.thumb || p.url}
                alt=""
                icon="view"
                night={night}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export type GalleryItem = {
  name: string;
  theme: string;
  photo: PhotoItem;
  icon: string;
};

export function GalleryLightbox({
  item,
  night,
  onClose,
  onShowPlace,
}: {
  item: GalleryItem | null;
  night: boolean;
  onClose: () => void;
  onShowPlace: (name: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!item) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      if (prev && document.contains(prev)) prev.focus();
    };
  }, [item]);
  if (!item) return null;
  const p = item.photo;
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name} photo`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="paper lightbox-inner">
        <button
          ref={closeRef}
          type="button"
          className="lightbox-close"
          onClick={onClose}
          title="Close photo"
          aria-label="Close photo"
        >
          <X size={18} />
        </button>
        <SmartImage
          src={p.url || p.thumb}
          alt={`${item.name}: ${plain(p.caption).slice(0, 120)}`}
          icon={item.icon}
          label={item.name}
          night={night}
          className="lightbox-photo"
          eager
        />
        <div className="lightbox-meta">
          <small>{item.theme}</small>
          <h2>{item.name}</h2>
          <p className="lightbox-caption">{plain(p.caption)}</p>
          <p className="lightbox-credit">
            Photo: {plain(p.author)} · {p.license} · {plain(p.file)}
          </p>
          <div className="lightbox-actions">
            <button className="primary" onClick={() => onShowPlace(item.name)}>
              Show place on the map
            </button>
            {p.page && (
              <a
                className="paper-link"
                href={p.page}
                target="_blank"
                rel="noreferrer"
              >
                File page <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
