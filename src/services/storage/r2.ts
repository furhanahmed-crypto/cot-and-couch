import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { AppError } from "@/lib/action-result";

// Product photos live in a Cloudflare R2 bucket. R2 speaks the S3 API, so the AWS S3 client works with it.
// Set these in .env.local (and in Vercel): see .env.example.

type R2Config = { accountId: string; accessKeyId: string; secretAccessKey: string; bucket: string; publicUrl: string };

/** Throws a clear message when image storage is not set up, instead of a cryptic S3 error. */
function getR2Config(): R2Config {
  const config = {
    accountId: process.env.R2_ACCOUNT_ID ?? "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    bucket: process.env.R2_BUCKET ?? "",
    // The bucket's public address, e.g. https://images.cotandcouch.in (no slash at the end).
    publicUrl: (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, ""),
  };
  if (Object.values(config).some((value) => !value)) {
    throw new AppError("Image storage is not set up yet (R2 settings are missing).");
  }
  return config;
}

function createClient(config: R2Config): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
}

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Saves the photo as products/<productId>/<random>.<ext> and returns its public URL. */
export async function uploadProductImage(productId: string, file: File): Promise<string> {
  const config = getR2Config();
  const key = `products/${productId}/${crypto.randomUUID()}.${EXTENSION_BY_TYPE[file.type] ?? "jpg"}`;
  await createClient(config).send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: file.type,
      // Every upload gets a new name, so browsers and CDNs may cache it forever.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${config.publicUrl}/${key}`;
}

/**
 * Removes a photo from the bucket after its row is gone.
 * Links that are not in our bucket (e.g. /images/… site files) are left alone.
 * A failure is only logged: the product is already correct, an unused file costs almost nothing.
 */
export async function deleteStoredImage(url: string): Promise<void> {
  const publicUrl = (process.env.R2_PUBLIC_URL ?? "").replace(/\/+$/, "");
  if (!publicUrl || !url.startsWith(`${publicUrl}/`)) return;
  try {
    const config = getR2Config();
    await createClient(config).send(new DeleteObjectCommand({ Bucket: config.bucket, Key: url.slice(publicUrl.length + 1) }));
  } catch (error) {
    console.error("[r2] could not delete", url, error);
  }
}
