"use client";

import { useTranslation } from "react-i18next";
import { ButtonLink, EmptyState } from "@/components/ui";

// Our own 404, in the app's theme. Next's built-in one injects
// `body { background: #000 }` for dark-mode systems, which stays in the page
// after you navigate away and blacks out the next screen.
export default function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center px-4">
      <EmptyState
        title={t("web.notFoundTitle")}
        description={t("web.notFoundDesc")}
        action={
          <ButtonLink href="/board" variant="primary">
            {t("web.notFoundAction")}
          </ButtonLink>
        }
      />
    </main>
  );
}
