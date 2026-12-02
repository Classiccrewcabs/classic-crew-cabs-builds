import { permanentRedirect } from "next/navigation";

// For Sale is now a single list; keep old links working.
export default function TurnKeyPage() {
  permanentRedirect("/for-sale");
}
