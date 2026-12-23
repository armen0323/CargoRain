import { redirect } from "next/navigation";

// Mobile opens the map picker as a screen; here it is a dialog on the location field (LocationSelect allowPickOnMap)
export default async function FreightPickLocationPage({ params }: PageProps<"/[lang]/freight/pick-location">) {
  const { lang } = await params;
  redirect(`/${lang}/freight/add-freight`);
}
