"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import { actionOk, toActionError, validationError } from "@/lib/action-result";
import { revalidateShopCache } from "@/lib/cache-tags";
import { requireStaff } from "@/services/auth/require-staff";
import {
  addProductImage,
  assertCanAddImage,
  getImageProductId,
  listProductImages,
  removeProductImage,
  reorderProductImages,
  replaceProductImage,
  setPrimaryImage,
} from "@/services/products/image-mutations";
import { deleteStoredImage, uploadProductImage } from "@/services/storage/r2";
import type { ActionResult } from "@/types/action";
import type { ProductImageAdmin } from "@/types/admin-products";
import { idSchema } from "@/validation/common";
import { imageFileSchema, imageOrderSchema } from "@/validation/products";

// Every action returns the product's photos as saved, so the Images tab always shows the truth.

function refresh() {
  revalidatePath(ROUTES.admin.products, "layout");
  revalidateShopCache();
}

/** Uploads one photo (the browser sends several one at a time) and adds it last. */
export async function uploadProductImageAction(productId: string, formData: FormData): Promise<ActionResult<ProductImageAdmin[]>> {
  const parsedId = idSchema.safeParse(productId);
  const parsedFile = imageFileSchema.safeParse(formData.get("file"));
  if (!parsedId.success) return validationError(parsedId.error);
  if (!parsedFile.success) return validationError(parsedFile.error);
  let uploadedUrl: string | null = null;
  try {
    await requireStaff();
    await assertCanAddImage(parsedId.data);
    uploadedUrl = await uploadProductImage(parsedId.data, parsedFile.data);
    await addProductImage(parsedId.data, uploadedUrl);
  } catch (error) {
    // The file was stored but the row was not: remove the file so nothing is left behind.
    if (uploadedUrl) await deleteStoredImage(uploadedUrl);
    return toActionError(error, "Could not upload the photo");
  }
  refresh();
  return actionOk(await listProductImages(parsedId.data));
}

/** Puts a new file in place of an existing photo, keeping its sort priority and primary mark. */
export async function replaceProductImageAction(imageId: string, formData: FormData): Promise<ActionResult<ProductImageAdmin[]>> {
  const parsedId = idSchema.safeParse(imageId);
  const parsedFile = imageFileSchema.safeParse(formData.get("file"));
  if (!parsedId.success) return validationError(parsedId.error);
  if (!parsedFile.success) return validationError(parsedFile.error);
  let uploadedUrl: string | null = null;
  let result: { productId: string; oldUrl: string };
  try {
    await requireStaff();
    // The new file goes under the same product folder as the photo it replaces.
    const productId = await getImageProductId(parsedId.data);
    uploadedUrl = await uploadProductImage(productId, parsedFile.data);
    result = await replaceProductImage(parsedId.data, uploadedUrl);
  } catch (error) {
    if (uploadedUrl) await deleteStoredImage(uploadedUrl);
    return toActionError(error, "Could not replace the photo");
  }
  await deleteStoredImage(result.oldUrl);
  refresh();
  return actionOk(await listProductImages(result.productId));
}

export async function removeProductImageAction(imageId: string): Promise<ActionResult<ProductImageAdmin[]>> {
  const parsed = idSchema.safeParse(imageId);
  if (!parsed.success) return validationError(parsed.error);
  let result: { productId: string; url: string };
  try {
    await requireStaff();
    result = await removeProductImage(parsed.data);
  } catch (error) {
    return toActionError(error, "Could not remove the photo");
  }
  await deleteStoredImage(result.url);
  refresh();
  return actionOk(await listProductImages(result.productId));
}

export async function setPrimaryImageAction(imageId: string): Promise<ActionResult<ProductImageAdmin[]>> {
  const parsed = idSchema.safeParse(imageId);
  if (!parsed.success) return validationError(parsed.error);
  let result: { productId: string };
  try {
    await requireStaff();
    result = await setPrimaryImage(parsed.data);
  } catch (error) {
    return toActionError(error, "Could not change the primary photo");
  }
  refresh();
  return actionOk(await listProductImages(result.productId));
}

export async function reorderProductImagesAction(productId: string, imageIds: string[]): Promise<ActionResult<ProductImageAdmin[]>> {
  const parsed = imageOrderSchema.safeParse({ productId, imageIds });
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff();
    await reorderProductImages(parsed.data.productId, parsed.data.imageIds);
  } catch (error) {
    return toActionError(error, "Could not save the new order");
  }
  refresh();
  return actionOk(await listProductImages(parsed.data.productId));
}
