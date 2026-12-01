"use client";

import { useRef, useState } from "react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { ImagePlus } from "lucide-react";
import {
  removeProductImageAction,
  reorderProductImagesAction,
  replaceProductImageAction,
  setPrimaryImageAction,
  uploadProductImageAction,
} from "@/app/admin/products/image-actions";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { MAX_IMAGE_MB, MAX_PRODUCT_IMAGES, PRODUCT_IMAGE_TYPES } from "@/constants/products";
import { useActionToast } from "@/hooks/use-action-toast";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/types/action";
import type { ProductImageAdmin } from "@/types/admin-products";
import { SortableImageCard } from "./sortable-image-card";

/** Same checks as the server, so a wrong file is reported before anything is uploaded. */
function findFileProblem(file: File): string | null {
  if (!PRODUCT_IMAGE_TYPES.includes(file.type)) return `${file.name}: use a JPG, PNG, WebP or AVIF photo`;
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `${file.name}: each photo must be ${MAX_IMAGE_MB} MB or smaller`;
  return null;
}

function toFormData(file: File): FormData {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
}

/**
 * Product photos, stored in R2. Drag to change the order (sort priority 1 shows first);
 * the primary photo is the one on product cards and first on the product page.
 */
export function ProductImagesTab({ productId, images: initialImages }: { productId: string; images: ProductImageAdmin[] }) {
  const [images, setImages] = useState(initialImages);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { run, isPending } = useActionToast();
  const sensors = useSensors(
    // A small move is needed before dragging starts, so clicks on the buttons still work.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const roomLeft = MAX_PRODUCT_IMAGES - images.length;

  function uploadFiles(files: File[]) {
    if (!files.length) return;
    const count = files.length === 1 ? "photo" : `${files.length} photos`;
    run(
      async (): Promise<ActionResult<ProductImageAdmin[]>> => {
        if (files.length > roomLeft) return { ok: false, error: `You can add ${roomLeft} more photo${roomLeft === 1 ? "" : "s"} (at most ${MAX_PRODUCT_IMAGES}).` };
        const problem = files.map(findFileProblem).find(Boolean);
        if (problem) return { ok: false, error: problem };
        // One request per photo keeps each upload small. Stops at the first failure; earlier photos stay saved.
        let result: ActionResult<ProductImageAdmin[]> = { ok: true, data: images };
        for (const file of files) {
          result = await uploadProductImageAction(productId, toFormData(file));
          if (!result.ok) return result;
          setImages(result.data);
        }
        return result;
      },
      { loading: `Uploading ${count}…`, success: `Uploaded ${count}`, error: "Could not upload the photos" },
      setImages,
    );
  }

  function replaceImage(imageId: string, file: File) {
    run(
      async () => {
        const problem = findFileProblem(file);
        if (problem) return { ok: false, error: problem };
        return replaceProductImageAction(imageId, toFormData(file));
      },
      { loading: "Replacing photo…", success: "Photo replaced", error: "Could not replace the photo" },
      setImages,
    );
  }

  function makePrimary(imageId: string) {
    run(() => setPrimaryImageAction(imageId), { loading: "Saving…", success: "Primary photo changed", error: "Could not change the primary photo" }, setImages);
  }

  function removeImage() {
    if (!removingId) return;
    run(
      () => removeProductImageAction(removingId),
      { loading: "Removing photo…", success: "Photo removed", error: "Could not remove the photo" },
      (next) => {
        setImages(next);
        setRemovingId(null);
      },
    );
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const previous = images;
    const from = images.findIndex((image) => image.id === active.id);
    const to = images.findIndex((image) => image.id === over.id);
    const next = arrayMove(images, from, to);
    setImages(next); // Show the new order straight away; put it back if saving fails.
    run(
      () => reorderProductImagesAction(productId, next.map((image) => image.id)),
      { loading: "Saving order…", success: "Order saved", error: "Could not save the new order" },
      setImages,
      () => setImages(previous),
    );
  }

  return (
    <div className="max-w-4xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Drag photos by the handle to change their order. The <strong className="font-medium text-foreground">primary</strong> photo shows on product cards and first on the product page.
        JPG, PNG, WebP or AVIF, up to {MAX_IMAGE_MB} MB each, {MAX_PRODUCT_IMAGES} photos at most.
      </p>

      <div
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-8 text-center transition-colors",
          isDraggingFiles && "border-primary bg-primary/5",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDraggingFiles(true);
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDraggingFiles(false);
          if (!isPending) uploadFiles([...event.dataTransfer.files]);
        }}
      >
        <ImagePlus className="size-6 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Drop photos here, or</p>
        <Button type="button" variant="outline" disabled={isPending || roomLeft <= 0} onClick={() => fileInput.current?.click()}>
          {roomLeft <= 0 ? "Photo limit reached" : "Choose photos"}
        </Button>
        <input
          ref={fileInput}
          type="file"
          multiple
          accept={PRODUCT_IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = ""; // Lets the same files be chosen again after an error.
            uploadFiles(files);
          }}
        />
      </div>

      {images.length ? (
        <DndContext id="product-images" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={images.map((image) => image.id)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image, index) => (
                <SortableImageCard
                  key={image.id}
                  image={image}
                  sortPriority={index + 1}
                  isDisabled={isPending}
                  onMakePrimary={() => makePrimary(image.id)}
                  onReplace={(file) => replaceImage(image.id, file)}
                  onRemove={() => setRemovingId(image.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="text-sm text-muted-foreground">No photos yet. The shop shows “Photo coming soon” until you add one.</p>
      )}

      <ConfirmationModal
        open={removingId !== null}
        onOpenChange={(open) => {
          if (!open) setRemovingId(null);
        }}
        title="Remove this photo?"
        description="It is deleted from storage and cannot be undone."
        confirmLabel="Remove"
        pending={isPending}
        onConfirm={removeImage}
      />
    </div>
  );
}
