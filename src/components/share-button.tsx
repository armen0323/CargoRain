"use client";

import { Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Tooltip, useToast } from "@/components/ui";
import { shareService } from "@/services/share.service";

type ShareKind = "freight" | "truck" | "company";

// What the API calls each kind of page
const SHARE_TARGETS: Record<ShareKind, SharePayload["targetType"]> = { freight: "cargo", truck: "truck", company: "company" };

// Shares the link of a load, truck or company page: the phone's own share sheet, or a copied link on a
// computer. Counted for the owner's analytics, fire and forget (mobile: components/share-button.tsx)
export function ShareButton({ kind, id, title }: { kind: ShareKind; id: string; title: string }) {
  const { t } = useTranslation();
  const { toast } = useToast();

  const onShare = async () => {
    const url = `${window.location.origin}/${kind}/${encodeURIComponent(id)}`;
    const record = (channel?: SharePayload["channel"]) => shareService.recordShare({ targetType: SHARE_TARGETS[kind], targetId: id, channel }).catch(() => undefined);
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      record();
      // Dismissed or unavailable: nothing to tell
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      record("copy_link");
      toast.show({ variant: "success", label: t("web.share.linkCopied") });
    } catch {
      toast.show({ variant: "danger", label: t("web.share.copyFailed") });
    }
  };

  return (
    <Tooltip content={t("share.button")} side="bottom">
      <Button variant="surface" isIconOnly aria-label={t("share.button")} onClick={onShare}>
        <Share2 size={18} aria-hidden />
      </Button>
    </Tooltip>
  );
}
