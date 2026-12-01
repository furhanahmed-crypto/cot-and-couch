"use client";

import { useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { recordCtaAction } from "@/app/(shop)/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useActionToast } from "@/hooks/use-action-toast";
import { BRAND } from "@/constants/brand";
import type { StoreInfo } from "@/types/shop";
import { PDP_CTA_BUTTON_CLASS } from "./pdp-cta-styles";

type PdpContactDialogProps = { productId: string; productName: string; productUrl: string; storeInfo: StoreInfo };

/** "Contact": call, WhatsApp with the product link, or ask for a callback. */
export function PdpContactDialog({ productId, productName, productUrl, storeInfo }: PdpContactDialogProps) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const { run, isPending } = useActionToast();

  function openWhatsApp() {
    void recordCtaAction({ action: "whatsapp", productId });
    const text = `Hi ${BRAND.name}, I'm interested in ${productName}.\n${window.location.origin}${productUrl}`;
    window.open(`https://wa.me/${storeInfo.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  function submitCallback() {
    run(
      () => recordCtaAction({ action: "callback", productId, note }),
      { loading: "Sending your request…", success: "Request sent. We'll call you back soon.", error: "We couldn't send your request. Please try again." },
      () => {
        setNote("");
        setOpen(false);
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="lg" className={PDP_CTA_BUTTON_CLASS}>
            <Phone className="size-4" /> Contact
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ask about this product</DialogTitle>
          <DialogDescription>{productName}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          {storeInfo.phone ? (
            <Button
              variant="secondary"
              nativeButton={false}
              render={<a href={`tel:${storeInfo.phone.replace(/\s/g, "")}`} onClick={() => void recordCtaAction({ action: "call", productId })} />}
            >
              <Phone className="size-4" /> Call {storeInfo.phone}
            </Button>
          ) : null}
          {storeInfo.whatsapp ? (
            <Button variant="secondary" onClick={openWhatsApp}>
              <MessageCircle className="size-4" /> Chat on WhatsApp
            </Button>
          ) : null}
          <div className="space-y-2 pt-2">
            <Label htmlFor="callback">Or ask us to call you</Label>
            <Textarea id="callback" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Best time to call, or what you'd like to know" rows={3} maxLength={500} />
            <Button onClick={submitCallback} className="w-full" disabled={isPending}>
              {isPending ? "Sending…" : "Request a call back"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
