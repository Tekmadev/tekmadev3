import Image from "next/image";
import { fill, founders, homeA11y, type Founder } from "@/config/home";
import { business } from "@/config/site";
import { cn } from "@/lib/cn";
import { ProfileMark } from "@/components/home/ui/ProfileMark";

/**
 * The founders card beside "What we put in writing" (PHASE3_DESIGN.md 2.10,
 * 5.5): real faces and names next to the written terms. Today one portrait
 * (the founder's) with both captions stacked beside it, then the statement.
 * When a second person gets a photo in config/home.ts `founders`, the card
 * shows two captioned 4:5 portraits side by side instead, with no code change.
 *
 * Portraits always go through next/image at card size, never the original
 * file (the founder's is 2271x2314). `sizes` is the width the cropped image
 * is drawn at, which is wider than its frame: a 4:5 frame over a square photo
 * shows the photo about 1.23 times the frame's width.
 * - One portrait: a 112 or 128px frame, drawn at about 137 or 157px.
 * - Two portraits: half the card each, the pair capped at 520px below 1024
 *   (where the card spans the page), so the faces never outgrow the words.
 *
 * `profiles` (Phase 4, /about) adds the founder's public profiles after the
 * captions: 44px round outline links that open in a new tab, carry rel="me"
 * (the same URLs are sameAs in the Person schema) and are named for screen
 * readers as "Shajeed I. on LinkedIn (opens in a new tab)". Without it the
 * card renders exactly as before.
 */

const FRAME = "relative shrink-0 overflow-hidden rounded-[16px] border border-line bg-bg-3";
const SIZES_SINGLE = "160px";
const SIZES_PAIR = "(min-width: 1024px) 240px, (min-width: 640px) 310px, 45vw";

function Portrait({
  person,
  sizes,
  className,
}: {
  person: Founder & { photo: NonNullable<Founder["photo"]> };
  sizes: string;
  className?: string;
}) {
  return (
    <div className={cn(FRAME, className)}>
      <Image src={person.photo.src} alt={person.photo.alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

function hasPhoto(p: Founder): p is Founder & { photo: NonNullable<Founder["photo"]> } {
  return p.photo !== null;
}

/** The founder's profile links, one 44px round outline link per network. */
function Profiles({ className }: { className?: string }) {
  const founder = business.privacyOfficer;
  return (
    <ul role="list" className={cn("flex flex-wrap items-center gap-2", className)}>
      {founder.profiles.map((p) => (
        <li key={p.network}>
          <a
            href={p.url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={`${fill(founders.profileLabel, { name: founder.name, network: p.label })} ${homeA11y.externalSuffix}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink-3 transition-colors duration-150 hover:border-ink/40 hover:text-ink"
          >
            <ProfileMark network={p.network} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function FoundersCard({ profiles = false }: { profiles?: boolean }): React.JSX.Element {
  const people = founders.people;
  const withPhotos = people.filter(hasPhoto);
  const pair = withPhotos.length >= 2;
  // The pictured person's caption comes first and in ink, so the face and the name read together.
  const lead = withPhotos[0] ?? null;
  const captions = lead ? [lead, ...people.filter((p) => p !== lead)] : people;

  const captionList = (
    // Balanced, so a caption that wraps breaks after the name ("Shajeed I.," / "founder, Hamilton").
    <ul className={cn("min-w-0 space-y-1.5 text-[15px] leading-[1.35] text-balance", !profiles && "pb-0.5")}>
      {captions.map((p, i) => (
        <li key={p.caption} className={i === 0 ? "font-semibold text-ink" : "text-ink-2"}>
          {p.caption}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="rounded-[24px] border border-line-strong bg-surface p-6 lg:p-8">
      {pair ? (
        <>
          <ul className="grid grid-cols-2 gap-4 sm:max-w-[520px] lg:max-w-none">
            {people.map((p) => (
              <li key={p.caption}>
                {hasPhoto(p) ? <Portrait person={p} sizes={SIZES_PAIR} className="aspect-[4/5] w-full" /> : null}
                <p className="mt-3 text-[15px] leading-[1.35] text-ink-2 text-balance">{p.caption}</p>
              </li>
            ))}
          </ul>
          {profiles ? <Profiles className="mt-4" /> : null}
        </>
      ) : (
        <div className="flex items-end gap-5">
          {lead ? <Portrait person={lead} sizes={SIZES_SINGLE} className="h-[140px] w-[112px] lg:h-[160px] lg:w-[128px]" /> : null}
          {profiles ? (
            <div className="min-w-0">
              {captionList}
              <Profiles className="mt-3" />
            </div>
          ) : (
            captionList
          )}
        </div>
      )}
      <p className="mt-6 text-[18px] leading-[1.4] text-ink text-pretty lg:text-[20px]">{founders.statement}</p>
    </div>
  );
}
