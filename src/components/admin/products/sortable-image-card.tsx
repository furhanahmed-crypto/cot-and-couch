"use client";

import { useRef } from "react";
import Image from "next/image";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, RefreshCw, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRODUCT_IMAGE_TYPES } from "@/constants/products";
import { cn } from "@/lib/utils";
import type { ProductImageAdmin } from "@/types/admin-products";

type SortableImageCardProps = {
  image: ProductImageAdmin;
  /** 1 = shown first. */
  sortPriority: number;
  isDisabled: boolean;
  onMakePrimary: () => void;
  onReplace: (file: File) => void;
  onRemove: () => void;
};

/** One photo in the Images tab: drag by the handle, make primary, replace or remove. */
export function SortableImageCard({ image, sortPriority, isDisabled, onMakePrimary, onReplace, onRemove }: SortableImageCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id, disabled: isDisabled });
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("overflow-hidden rounded-xl bg-card ring-1 ring-border/70", isDragging && "relative z-10 shadow-lg ring-primary")}
    >
      <div className="relative aspect-[4/3] bg-muted">
        <Image src={image.url} alt={`Photo ${sortPriority}`} fill className="object-cover" sizes="(max-width:640px) 50vw, 220px" />
        <span className="absolute top-2 left-2 rounded-md bg-background/90 px-1.5 py-0.5 text-xs font-medium tabular-nums">{sortPriority}</span>
        {image.isPrimary ? <Badge className="absolute top-2 right-2">Primary</Badge> : null}
      </div>
      <div className="flex items-center gap-1 p-2">
        <button
          type="button"
          className="flex size-8 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={`Drag to move photo ${sortPriority}`}
          disabled={isDisabled}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <span className="flex-1" />
        {image.isPrimary ? null : (
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`Make photo ${sortPriority} primary`} title="Make primary" disabled={isDisabled} onClick={onMakePrimary}>
            <Star className="size-4" />
          </Button>
        )}
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Replace photo ${sortPriority}`} title="Replace" disabled={isDisabled} onClick={() => fileInput.current?.click()}>
          <RefreshCw className="size-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove photo ${sortPriority}`} title="Remove" disabled={isDisabled} onClick={onRemove}>
          <Trash2 className="size-4 text-destructive" />
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept={PRODUCT_IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Clear the input so choosing the same file again still fires onChange.
            event.target.value = "";
            if (file) onReplace(file);
          }}
        />
      </div>
    </li>
  );
}
