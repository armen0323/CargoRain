import { legalService } from "@/services/legal.service";
import { useSettingsStore } from "@/store/settings.store";
import { useQuery } from "@tanstack/react-query";

// Locale is in the key: switching language must fetch the other translation
const useLegalDocument = (key: LegalKey) => {
  const locale = useSettingsStore((s) => s.locale);

  return useQuery<LegalDocument, ApiError>({
    queryKey: ["legal", key, locale],
    queryFn: () => legalService.getDocument(key),
    staleTime: 60 * 60 * 1000, // legal text rarely changes
  });
};

export default useLegalDocument;
