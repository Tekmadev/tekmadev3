import Image from "next/image";
import { business } from "@/config/site";
import { fill, founders, homeA11y } from "@/config/home";
import { ProfileMark } from "@/components/home/ui/ProfileMark";

/**
 * The founder, as a face, his caption and the profiles that prove the person
 * is real: the author box under every guide. The portrait and the caption come
 * from config/home.ts `founders.people[0]`, the same entry the homepage and
 * /about founders card read, so the founder is described one way everywhere.
 * The portrait goes through next/image at its drawn size, never the original
 * file.
 *
 * The links carry rel="me", the convention search engines read as "this
 * profile is the same person", and the same URLs are listed as sameAs in the
 * Person schema. Each is a 44px target named for screen readers as
 * "Shajeed I. on LinkedIn (opens in a new tab)".
 */
export function FounderCard({ size = "sm" }: { size?: "sm" | "lg" }) {
  const founder = business.privacyOfficer;
  const person = founders.people[0];
  const photo = person?.photo ?? null;
  const px = size === "lg" ? 112 : 72;

  return (
    <div className="flex items-center gap-4 sm:gap-5">
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          width={px}
          height={px}
          sizes={`${px}px`}
          className={`shrink-0 rounded-full object-cover ${size === "lg" ? "h-28 w-28" : "h-[72px] w-[72px]"}`}
        />
      ) : null}
      <div className="min-w-0">
        <p className="text-[16px] font-medium leading-[1.35] text-ink text-balance">{person?.caption ?? founder.name}</p>
        <ul role="list" className="mt-2 flex items-center gap-2">
          {founder.profiles.map((p) => (
            <li key={p.network}>
              <a
                href={p.url}
                target="_blank"
                rel="me noopener noreferrer"
                aria-label={`${fill(founders.profileLabel, { name: founder.name, network: p.label })} ${homeA11y.externalSuffix}`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink-3 transition-colors duration-150 hover:border-ink/40 hover:text-ink"
              >
                <ProfileMark network={p.network} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
