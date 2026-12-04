import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";
import { business } from "@/config/site";

// Only the homepage may claim the root URL as its canonical. The /for/* routes
// point theirs here too.
export const metadata: Metadata = { alternates: { canonical: business.url } };

/**
 * Static, regenerated at most every 10 minutes. The page prints live prices
 * from the products table; saving a price in Admin also revalidates the paths
 * listed for that product in config/products.ts.
 */
export const revalidate = 600;

export default function Home() {
  return <HomePage initialVariant="any" canonical />;
}
