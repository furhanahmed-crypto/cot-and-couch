"use server";

import { actionOk, toActionError, validationError } from "@/lib/action-result";
import { createGuestEnquiry } from "@/services/leads/mutations";
import type { ActionResult } from "@/types/action";
import { enquiryFormSchema, type EnquiryFormInput } from "@/validation/enquiry";

export async function submitEnquiryAction(input: EnquiryFormInput): Promise<ActionResult> {
  const parsed = enquiryFormSchema.safeParse(input);
  if (!parsed.success) return validationError(parsed.error);
  try {
    await createGuestEnquiry({
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
      email: parsed.data.email,
      area: parsed.data.area,
    });
  } catch (error) {
    return toActionError(error, "Could not send your message. Please try again or WhatsApp us.");
  }
  return actionOk();
}
