"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { done, fail, fieldErrors, type FormState, formObject, handleError } from "@/lib/form";
import { requirePermission } from "@/modules/auth/session";
import { endFlashSale, flashSchema, startFlashSale } from "@/modules/catalog/flash";

export async function startFlashAction(prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requirePermission("catalog:write");
  const parsed = flashSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail(prev, fd, undefined, fieldErrors(parsed.error));
  try {
    await startFlashSale(user.id, parsed.data);
  } catch (e) {
    return handleError(e, prev, fd);
  }
  revalidatePath("/", "layout");
  return done(prev, "Relámpago activo: ya se ve en la tienda.");
}

export async function endFlashAction(variantId: string, prev: FormState): Promise<FormState> {
  const user = await requirePermission("catalog:write");
  try {
    await endFlashSale(user.id, z.uuid().parse(variantId));
  } catch (e) {
    return handleError(e, prev, new FormData());
  }
  revalidatePath("/", "layout");
  return done(prev, "Relámpago terminado: volvió el precio normal.");
}
