"use client";

import { useState } from "react";
import { submitEnquiryAction } from "@/app/(shop)/contact/actions";
import { FormField } from "@/components/admin/common/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActionToast } from "@/hooks/use-action-toast";

const EMPTY = { name: "", phone: "", email: "", area: "", message: "" };

export function EnquiryForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const { run, isPending } = useActionToast();

  function update(field: keyof typeof EMPTY, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    run(
      () => submitEnquiryAction(form),
      {
        loading: "Sending message…",
        success: "Message sent. We will get back to you soon.",
        error: "Could not send your message",
      },
      () => {
        setErrors({});
        setForm(EMPTY);
        setSent(true);
      },
      setErrors,
    );
  }

  if (sent) {
    return (
      <div className="space-y-3 rounded-xl border border-border bg-card p-6" role="status">
        <p className="font-heading text-xl text-foreground">Thank you</p>
        <p className="text-sm text-muted-foreground">
          We have your message. Our team will call or WhatsApp you on the number you gave.
        </p>
        <Button type="button" variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormField id="enquiry-name" label="Name" error={errors.name}>
        <Input
          id="enquiry-name"
          name="name"
          autoComplete="name"
          value={form.name}
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => update("name", event.target.value)}
        />
      </FormField>
      <FormField id="enquiry-phone" label="Mobile" help="10-digit Indian mobile." error={errors.phone}>
        <Input
          id="enquiry-phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={form.phone}
          aria-invalid={Boolean(errors.phone)}
          onChange={(event) => update("phone", event.target.value)}
        />
      </FormField>
      <FormField id="enquiry-email" label="Email (optional)" error={errors.email}>
        <Input
          id="enquiry-email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          aria-invalid={Boolean(errors.email)}
          onChange={(event) => update("email", event.target.value)}
        />
      </FormField>
      <FormField id="enquiry-area" label="Area (optional)" error={errors.area}>
        <Input
          id="enquiry-area"
          name="area"
          value={form.area}
          placeholder="e.g. Lingampally"
          aria-invalid={Boolean(errors.area)}
          onChange={(event) => update("area", event.target.value)}
        />
      </FormField>
      <FormField id="enquiry-message" label="Message" error={errors.message}>
        <Textarea
          id="enquiry-message"
          name="message"
          rows={5}
          value={form.message}
          aria-invalid={Boolean(errors.message)}
          onChange={(event) => update("message", event.target.value)}
        />
      </FormField>
      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
