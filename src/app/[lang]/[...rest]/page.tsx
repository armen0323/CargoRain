import { notFound } from "next/navigation";

// An unknown address: our own 404 in the language of the URL (../not-found.tsx)
export default function UnknownPage() {
  notFound();
}
