import { legalService } from "@/services/legal.service";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "@/i18next/locale-context";

// Locale is in the key: switching language must fetch the other translation
const useLegalDocument = (key: LegalKey) => {
  const locale = useLocale();

  return useQuery<LegalDocument, ApiError>({
    queryKey: ["legal", key, locale],
    queryFn: () => legalService.getDocument(key),
    staleTime: 60 * 60 * 1000, // legal text rarely changes
  });
};

export default useLegalDocument;
