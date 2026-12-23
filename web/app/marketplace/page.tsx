import { redirect } from "next/navigation";

/** Legacy route: the marketplace now lives at /explore. */
export default function MarketplacePage() {
  redirect("/explore");
}
