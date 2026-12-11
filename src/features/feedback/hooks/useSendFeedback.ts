import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useToast } from "@/components/ui";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { feedbackService } from "@/services/feedback.service";

// POST /tickets. The thank-you (201) and the daily-limit text (429) come from the server in the app language
export const useSendFeedback = () => {
  const { toast } = useToast();
  const { t } = useTranslation();
  return useMutation<string, ApiError, FeedbackPayload>({
    mutationFn: (payload) => feedbackService.send(payload),
    onSuccess: (message) => toast.show({ variant: "success", label: message || t("feedback.sent") }),
    onError: (error) => toast.show({ variant: "danger", label: t("feedback.sendFailed"), description: getApiErrorMessage(error, t) }),
  });
};
