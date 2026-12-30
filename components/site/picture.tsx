import { pictureOf } from "@/lib/site/pictures"

/** One picture of the guide: the wide drawing, and on a phone its narrow twin, where the same words stay readable. */
export function Picture({ name, alt, first = false }: { name: string; alt: string; first?: boolean }) {
  const p = pictureOf(name)
  return (
    <picture>
      {p.phone && <source media="(max-width: 40rem)" srcSet={p.phone.src} width={p.phone.width} height={p.phone.height} />}
      <img
        src={p.src} alt={alt} width={p.width} height={p.height} decoding="async"
        loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"}
        className="block h-auto w-full rounded-xl border bg-card"
      />
    </picture>
  )
}
