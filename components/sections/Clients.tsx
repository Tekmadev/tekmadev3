import { Section } from "@/components/Section";
import { ClientRail } from "@/components/ClientRail";
import { CLIENT_RAIL_MIN, clients } from "@/config/clients";
import { business, heroStat } from "@/config/site";

/**
 * The businesses rail under the hero (also on /grow). Renders nothing until
 * there are enough real, approved businesses in config/clients.ts to be worth
 * a row. Never titled "Our clients": Fixible is our own repair shop.
 *
 * The count comes from heroStats by key ("built", the only company number spec
 * section 6 allows), so it can never disagree with the hero. heroStat() throws
 * if the key goes missing, which fails the build instead of dropping the figure.
 */
export function Clients() {
  if (clients.length < CLIENT_RAIL_MIN) return null;
  const built = heroStat("built");
  const title = `A few of the ${built.value} websites and systems we have built since ${business.foundingYear}`;

  return (
    <Section id="clients" className="border-t border-line py-12 sm:py-16">
      <ClientRail clients={clients} title={title} />
    </Section>
  );
}
