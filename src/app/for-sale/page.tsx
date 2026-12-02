import type { Metadata } from "next";
import { getBuilds } from "@/lib/builds";
import { BuildGrid } from "@/components/BuildGrid";
import { NoTrucksForSale } from "@/components/NoTrucksForSale";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Trucks For Sale",
  description:
    "Turn-key restored crew cab trucks for sale from Classic Crew Cabs.",
};

export default async function ForSalePage() {
  // Hidden trucks are already excluded here.
  const forSale = await getBuilds("for_sale");

  if (forSale.length === 0) {
    return <NoTrucksForSale />;
  }

  return <BuildGrid builds={forSale} emptyMessage="" />;
}
