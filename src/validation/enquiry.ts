import { z } from "zod";
import { optionalTextSchema, phoneSchema, requiredText } from "./common";

/** Public Contact Us form on the shop. */
export const enquiryFormSchema = z.object({
  name: requiredText("Name", 80),
  phone: phoneSchema,
  email: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.email({ error: "Enter a valid email" }).max(120).optional(),
  ),
  message: requiredText("Message", 1000),
  area: optionalTextSchema,
});
export type EnquiryFormInput = z.input<typeof enquiryFormSchema>;
