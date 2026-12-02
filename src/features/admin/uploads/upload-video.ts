import { getUploadSignature } from "@/features/admin/uploads/actions";
import type { UploadedImage } from "@/features/admin/uploads/upload-image";

const MAX_BYTES = 60 * 1024 * 1024;

/** Upload one video straight from the browser to Cloudinary using a server-issued signature. */
export async function uploadVideo(file: File, folder: "content"): Promise<UploadedImage> {
  if (!file.type.startsWith("video/")) throw new Error(`${file.name} is not a video`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 60 MB`);

  const signed = await getUploadSignature(folder);
  if (!signed.ok) throw new Error(signed.error);
  const { cloudName, apiKey, timestamp, folder: fullFolder, signature } = signed.data;

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", fullFolder);
  body.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
    method: "POST",
    body,
  });
  if (!res.ok) throw new Error(`Upload failed for ${file.name}`);
  const json = (await res.json()) as { secure_url: string; public_id: string };
  return { url: json.secure_url, publicId: json.public_id };
}
