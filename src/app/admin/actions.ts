"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { endAdminSession, isAdmin, startAdminSession } from "@/lib/admin-auth";
import { contentTag, publishContent, readPublication } from "@/lib/content-store";
import { deleteImages, storeImage, UploadError, uploadsIn } from "@/lib/media-store";
import { validateContent } from "@/lib/content-validation";

export async function signIn(_: string, form: FormData) {
  if (!(await startAdminSession(form.get("key")))) return "That access key was not accepted.";
  redirect("/admin");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin");
}

export async function publishEdits(edit: unknown, revision: string) {
  if (!(await isAdmin()))
    return { error: "Your session expired. Sign in again in another tab and retry." } as const;
  let content;
  try {
    content = validateContent(edit);
  } catch (error) {
    return { error: (error as Error).message } as const;
  }
  try {
    const before = uploadsIn((await readPublication()).content);
    const result = await publishContent(content, revision);
    if (!result)
      return {
        error:
          "Someone published changes since this editor opened. Reload before publishing again.",
      } as const;
    updateTag(contentTag);
    // Images removed or replaced in this publish are deleted from storage.
    const kept = new Set(uploadsIn(content));
    await deleteImages(before.filter((src) => !kept.has(src))).catch((error: unknown) =>
      console.error("Removing unused images failed", error),
    );
    return { revision: result.revision } as const;
  } catch (error) {
    console.error("Website content publishing failed", error);
    return { error: "Publishing failed. Your edits are still in the editor." } as const;
  }
}

/** Upload an image from the editor. It is only used on the site once published. */
export async function uploadImage(form: FormData) {
  if (!(await isAdmin()))
    return { error: "Your session expired. Sign in again in another tab and retry." } as const;
  const file = form.get("file");
  if (!(file instanceof File)) return { error: "Choose an image to upload." } as const;
  try {
    return await storeImage(file);
  } catch (error) {
    if (error instanceof UploadError) return { error: error.message } as const;
    console.error("Image upload failed", error);
    return { error: "The upload failed. Try again." } as const;
  }
}
