import type { Metadata } from "next";
import { getBuilds } from "@/lib/builds";
import { SplashChoice } from "@/components/SplashChoice";
import { NoTrucksForSale } from "@/components/NoTrucksForSale";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Trucks For Sale",
  description:
    "Current inventory of restored crew cab trucks for sale from Classic Crew Cabs.",
};

export default async function ForSaleSplashPage() {
  // Hidden trucks are already excluded here.
  const forSale = await getBuilds("for_sale");

  if (forSale.length === 0) {
    return <NoTrucksForSale />;
  }

  return (
    <SplashChoice
      eyebrow="Trucks For Sale"
      options={[
        {
          href: "/for-sale/turn-key",
          label: "Turn-Key",
          sublabel: "Ready to Drive",
        },
        {
          href: "/for-sale/project",
          label: "Projects",
          sublabel: "Total Project Trucks",
        },
      ]}
    />
  );
}
