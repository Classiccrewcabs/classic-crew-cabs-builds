import { permanentRedirect } from "next/navigation";

// Project trucks are no longer sold; keep old links working.
export default function ProjectTrucksPage() {
  permanentRedirect("/for-sale");
}
