import { redirect } from "next/navigation";

// Mobile opens the map picker as a screen; here it is a dialog on the location field (LocationSelect allowPickOnMap)
export default function FreightPickLocationPage() {
  redirect("/freight/add-freight");
}
