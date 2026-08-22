"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/require-session";
import { slugify } from "@/lib/slug";

export async function createCategory(formData: FormData) {
  await requireSession();
  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 100);
  if (!name) return;

  const nameEnRaw = String(formData.get("nameEn") ?? "")
    .trim()
    .slice(0, 100);
  const nameEn = nameEnRaw || null;

  await prisma.category.create({
    data: { name, nameEn, slug: slugify(name) },
  });
  revalidatePath("/admin/kategorier");
  revalidatePath("/produkter");
}

export async function deleteCategory(categoryId: string) {
  await requireSession();
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/kategorier");
  revalidatePath("/produkter");
}
