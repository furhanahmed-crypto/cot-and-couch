"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { actionOk, toActionError, validationError } from "@/lib/action-result";
import { revalidateShopCache } from "@/lib/cache-tags";
import { requireStaff } from "@/services/auth/require-staff";
import {
  createGalleryPhoto,
  createReel,
  deleteMedia,
  moveMedia,
  setMediaPublished,
  updateGalleryPhoto,
  updateReel,
} from "@/services/media/admin-mutations";
import type { ActionResult } from "@/types/action";
import { idSchema } from "@/validation/common";
import {
  galleryFormSchema,
  mediaMoveSchema,
  mediaPublishSchema,
  reelFormSchema,
  type GalleryFormInput,
  type ReelFormInput,
} from "@/validation/media";

function refresh() {
  revalidatePath(ROUTES.admin.media);
  revalidateShopCache();
}

/** Creates the photo when `id` is null, otherwise updates it. */
export async function saveGalleryPhotoAction(id: string | null, input: GalleryFormInput): Promise<ActionResult> {
  const parsedId = idSchema.nullable().safeParse(id);
  const parsed = galleryFormSchema.safeParse(input);
  if (!parsedId.success) return validationError(parsedId.error);
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    if (parsedId.data) await updateGalleryPhoto(parsedId.data, parsed.data);
    else await createGalleryPhoto(parsed.data);
  } catch (error) {
    return toActionError(error, "Could not save the photo");
  }
  refresh();
  return actionOk();
}

/** Creates the reel when `id` is null, otherwise updates it. */
export async function saveReelAction(id: string | null, input: ReelFormInput): Promise<ActionResult> {
  const parsedId = idSchema.nullable().safeParse(id);
  const parsed = reelFormSchema.safeParse(input);
  if (!parsedId.success) return validationError(parsedId.error);
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    if (parsedId.data) await updateReel(parsedId.data, parsed.data);
    else await createReel(parsed.data);
  } catch (error) {
    return toActionError(error, "Could not save the reel");
  }
  refresh();
  return actionOk();
}

export async function setMediaPublishedAction(id: string, isPublished: boolean): Promise<ActionResult> {
  const parsed = mediaPublishSchema.safeParse({ id, isPublished });
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    await setMediaPublished(parsed.data.id, parsed.data.isPublished);
  } catch (error) {
    return toActionError(error, "Could not change it");
  }
  refresh();
  return actionOk();
}

export async function moveMediaAction(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const parsed = mediaMoveSchema.safeParse({ id, direction });
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    await moveMedia(parsed.data.id, parsed.data.direction);
  } catch (error) {
    return toActionError(error, "Could not move it");
  }
  refresh();
  return actionOk();
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    await deleteMedia(parsed.data);
  } catch (error) {
    return toActionError(error, "Could not delete it");
  }
  refresh();
  return actionOk();
}
