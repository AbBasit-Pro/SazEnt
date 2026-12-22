import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { ShopClient } from "@/components/products/ShopClient";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  let categories: { id: string; name: string; slug: string }[] = [];
  try {
    categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    });
  } catch {
    // fallback if DB not configured yet
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-navy-800">
          Loading catalog...
        </div>
      }
    >
      <ShopClient initialCategories={categories} />
    </Suspense>
  );
}
