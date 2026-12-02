"use client";

// Web version of the mobile hook: opens a tel:, mailto:, WhatsApp or Viber link.
// TODO: show a toast when the browser can't handle the scheme (mobile used heroui-native's toast)
const useOpenContact = () => {
  return (url: string) => {
    if (url.startsWith("http")) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = url;
    }
  };
};

export default useOpenContact;
