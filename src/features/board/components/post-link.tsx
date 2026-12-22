"use client";

import { useState, type ComponentProps } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { PostingLockedDialog } from "@/features/account/components/verification-notice";
import { getAccountLock } from "@/helpers/utils/account-status";
import { useAuthStore } from "@/store/auth.store";

interface PostLinkProps {
  kind: "load" | "truck";
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
  children: ComponentProps<typeof Button>["children"];
}

export const POST_HREFS = { load: "/freight/add-freight", truck: "/truck/add-truck" } as const;

// To the add load / add truck form; until the company is verified it says why posting is closed
export function PostLink({ kind, size, variant, children }: PostLinkProps) {
  const isLocked = useAuthStore((s) => !!getAccountLock(s.user));
  const [isOpen, setIsOpen] = useState(false);
  if (!isLocked) {
    return (
      <ButtonLink href={POST_HREFS[kind]} size={size} variant={variant}>
        {children}
      </ButtonLink>
    );
  }
  return (
    <>
      <Button size={size} variant={variant} onClick={() => setIsOpen(true)}>
        {children}
      </Button>
      <PostingLockedDialog isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
