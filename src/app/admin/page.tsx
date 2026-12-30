"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  FolderTree,
  ImagePlus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Edit3,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import {
  formatPKR,
  ORDER_STATUS_STYLES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_STYLES,
  slugify,
} from "@/lib/format";

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image: string;
  sortOrder: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  sku?: string | null;
  stock: number;
  image: string;
  gallery?: string[];
  featured: boolean;
  active: boolean;
  badge?: string | null;
  highlights: string[];
  categoryId: string;
  category?: { id: string; name: string; slug: string };
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  country: string;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  paymentScreenshot?: string | null;
  status: string;
  total: number;
  createdAt: string;
  items: { id: string; productName: string; quantity: number }[];
}

interface PaymentConfig {
  id: string;
  method: "BANK_TRANSFER" | "EASYPAISA" | "JAZZCASH" | "COD";
  label: string;
  enabled: boolean;
  accountTitle?: string | null;
  accountNumber?: string | null;
  bankName?: string | null;
  iban?: string | null;
  instructions: string;
}

export default function AdminDashboardPage() {
  const { user, authLoading, showToast } = useStore();
  const router = useRouter();

  const [tab, setTab] = useState<
    "products" | "categories" | "orders" | "payments"
  >("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentConfig[]>([]);
  const [loading, setLoading] = useState(true);

  // Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pComparePrice, setPComparePrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pImage, setPImage] = useState("/images/products/super-oil.jpg");
  const [pGallery, setPGallery] = useState<string[]>([]);
  const [pBadge, setPBadge] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pFeatured, setPFeatured] = useState(true);
  const [pActive, setPActive] = useState(true);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);
  const [uploadingCategoryImg, setUploadingCategoryImg] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  // Category Form State
  const [cName, setCName] = useState("");
  const [cSlug, setCSlug] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cImage, setCImage] = useState("/images/products/super-oil.jpg");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes, oRes, payRes] = await Promise.all([
        fetch("/api/products?includeInactive=true", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/settings/payments", { cache: "no-store" }),
      ]);
      const [pData, cData, oData, payData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        oRes.json(),
        payRes.json(),
      ]);
      setProducts(pData.products ?? []);
      setCategories(cData.categories ?? []);
      setOrders(oData.orders ?? []);
      setPayments(payData.configs ?? []);
      if (cData.categories?.length && !pCategoryId) {
        setPCategoryId(cData.categories[0].id);
      }
    } catch {
      showToast("Failed to load admin data", "error");
    } finally {
      setLoading(false);
    }
  }, [pCategoryId, showToast]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "ADMIN") {
        router.push("/account");
      } else {
        loadAll();
      }
    }
  }, [user, authLoading, router, loadAll]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPSlug("");
    setPShortDesc("");
    setPDesc("");
    setPPrice("");
    setPComparePrice("");
    setPStock("25");
    setPImage("/images/products/super-oil.jpg");
    setPGallery([]);
    setPBadge("");
    setPCategoryId(categories[0]?.id ?? "");
    setPFeatured(true);
    setPActive(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPSlug(p.slug);
    setPShortDesc(p.shortDescription);
    setPDesc(p.description);
    setPPrice(String(p.price));
    setPComparePrice(p.compareAtPrice ? String(p.compareAtPrice) : "");
    setPStock(String(p.stock));
    setPImage(p.image);
    setPGallery(
      Array.isArray(p.gallery) && p.gallery.length > 0
        ? p.gallery
        : p.image
          ? [p.image]
          : []
    );
    setPBadge(p.badge ?? "");
    setPCategoryId(p.categoryId);
    setPFeatured(p.featured);
    setPActive(p.active);
    setProductModalOpen(true);
  };

  const handleImageUpload = async (
    file: File,
    target: "product" | "category"
  ) => {
    const setBusy =
      target === "product" ? setUploadingProductImg : setUploadingCategoryImg;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Image upload failed", "error");
        return;
      }
      if (target === "product") {
        setPImage(data.url);
      } else {
        setCImage(data.url);
      }
      showToast("Image uploaded successfully!");
    } catch {
      showToast("Network error while uploading image", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleMultipleProductImages = async (files: FileList) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    setUploadingProductImg(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of fileArray) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || `Failed to upload ${file.name}`, "error");
          continue;
        }
        uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        setPGallery((prev) => {
          const next = [...prev, ...uploadedUrls];
          if (!pImage || prev.length === 0) {
            setPImage(uploadedUrls[0]);
          }
          return next;
        });
        showToast(
          `${uploadedUrls.length} image${uploadedUrls.length > 1 ? "s" : ""} added to gallery!`
        );
      }
    } catch {
      showToast("Network error while uploading images", "error");
    } finally {
      setUploadingProductImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const galleryList =
      pGallery.length > 0
        ? pGallery
        : pImage
          ? [pImage]
          : [];
    const payload = {
      name: pName,
      slug: pSlug || slugify(pName),
      shortDescription: pShortDesc,
      description: pDesc,
      price: Number(pPrice),
      compareAtPrice: pComparePrice ? Number(pComparePrice) : null,
      stock: Number(pStock),
      image: pImage || galleryList[0],
      gallery: galleryList,
      badge: pBadge,
      categoryId: pCategoryId,
      featured: pFeatured,
      active: pActive,
    };

    const url = editingProduct
      ? `/api/products/${editingProduct.id}`
      : "/api/products";
    const method = editingProduct ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      showToast(data.error || "Validation error saving product", "error");
      return;
    }

    showToast(editingProduct ? "Product updated!" : "Product created!");
    setProductModalOpen(false);
    loadAll();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete or archive this product?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to delete product", "error");
      return;
    }
    showToast(data.message || "Product removed");
    loadAll();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cName,
        slug: cSlug || slugify(cName),
        description: cDesc,
        image: cImage,
        sortOrder: categories.length + 1,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to create category", "error");
      return;
    }
    showToast("Category created!");
    setCName("");
    setCSlug("");
    setCDesc("");
    loadAll();
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to delete category", "error");
      return;
    }
    showToast("Category deleted");
    loadAll();
  };

  const handleUpdateOrder = async (
    orderId: string,
    updates: { status?: string; paymentStatus?: string }
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      showToast("Failed to update order", "error");
      return;
    }
    showToast("Order updated");
    loadAll();
  };

  const handleSavePaymentConfig = async (cfg: PaymentConfig) => {
    const res = await fetch("/api/settings/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cfg),
    });
    if (!res.ok) {
      showToast("Failed to update payment method", "error");
      return;
    }
    showToast(`${cfg.label} saved!`);
    loadAll();
  };

  if (authLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-navy-800">
        Verifying admin access...
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CFCFCF] pb-6">
        <div>
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C09E5A]">
            Store Management
          </span>
          <h1 className="font-display mt-1.5 text-2xl text-[#1C1C1C] sm:text-3xl">
            Phoenix Admin Portal
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <InstallAppButton />
          <button
            onClick={openNewProduct}
            className="inline-flex items-center gap-2 bg-[#1C1C1C] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-white uppercase transition hover:bg-[#333333]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-px border border-[#CFCFCF] bg-[#CFCFCF] sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1C1C1C]/60">
            Total Revenue
          </p>
          <p className="font-display mt-2 text-2xl text-[#1C1C1C]">
            {formatPKR(totalRevenue)}
          </p>
        </div>
        <div className="bg-white p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1C1C1C]/60">
            Total Orders
          </p>
          <p className="font-display mt-2 text-2xl text-[#1C1C1C]">
            {orders.length}
          </p>
        </div>
        <div className="bg-white p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1C1C1C]/60">
            Products
          </p>
          <p className="font-display mt-2 text-2xl text-[#1C1C1C]">
            {products.length}
          </p>
        </div>
        <div className="bg-white p-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#1C1C1C]/60">
            Categories
          </p>
          <p className="font-display mt-2 text-2xl text-[#1C1C1C]">
            {categories.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-0 border-b border-[#CFCFCF]">
        <button
          onClick={() => setTab("products")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition ${
            tab === "products"
              ? "border-[#1C1C1C] bg-white text-[#1C1C1C]"
              : "border-transparent text-[#1C1C1C]/60 hover:text-[#1C1C1C]"
          }`}
        >
          <Package className="h-4 w-4" strokeWidth={1.5} />
          <span>Products</span>
        </button>
        <button
          onClick={() => setTab("categories")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition ${
            tab === "categories"
              ? "border-[#1C1C1C] bg-white text-[#1C1C1C]"
              : "border-transparent text-[#1C1C1C]/60 hover:text-[#1C1C1C]"
          }`}
        >
          <FolderTree className="h-4 w-4" strokeWidth={1.5} />
          <span>Categories</span>
        </button>
        <button
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition ${
            tab === "orders"
              ? "border-[#1C1C1C] bg-white text-[#1C1C1C]"
              : "border-transparent text-[#1C1C1C]/60 hover:text-[#1C1C1C]"
          }`}
        >
          <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
          <span>Orders</span>
        </button>
        <button
          onClick={() => setTab("payments")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase transition ${
            tab === "payments"
              ? "border-[#1C1C1C] bg-white text-[#1C1C1C]"
              : "border-transparent text-[#1C1C1C]/60 hover:text-[#1C1C1C]"
          }`}
        >
          <CreditCard className="h-4 w-4" strokeWidth={1.5} />
          <span>Payment Methods</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="rounded-none border border-[#DDDDDD] bg-white p-10 text-center text-sm text-navy-800/70">
            Loading store data...
          </div>
        ) : (
          <>
            {/* PRODUCTS TAB */}
            {tab === "products" && (
              <div className="overflow-x-auto rounded-none border border-[#DDDDDD] bg-white shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DDDDDD] bg-[#F7F7F7] text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F7F7F7]/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-11 w-11 rounded-lg object-cover bg-[#EFEFEF]"
                            />
                            <div>
                              <p className="font-semibold text-[#1C1C1C]">
                                {p.name}
                              </p>
                              <p className="text-xs text-navy-800/60">
                                {p.featured ? "Featured • " : ""}
                                {p.badge || p.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-navy-800">
                          {p.category?.name}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#1C1C1C]">
                          {formatPKR(p.price)}
                        </td>
                        <td className="px-4 py-3">{p.stock}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              p.active
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {p.active ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="rounded-lg border border-[#DDDDDD] p-1.5 text-[#1C1C1C] hover:border-gold-500"
                              title="Edit"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="rounded-lg border border-[#DDDDDD] p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {tab === "categories" && (
              <div className="grid gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateCategory}
                  className="space-y-4 rounded-none border border-[#DDDDDD] bg-white p-6 lg:col-span-5"
                >
                  <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
                    Add New Category
                  </h2>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={cName}
                      onChange={(e) => {
                        setCName(e.target.value);
                        setCSlug(slugify(e.target.value));
                      }}
                      className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
                      Slug *
                    </label>
                    <input
                      type="text"
                      required
                      value={cSlug}
                      onChange={(e) => setCSlug(e.target.value)}
                      className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
                      Category Image *
                    </label>
                    <div className="mt-1.5 flex items-center gap-3">
                      {cImage && (
                        <img
                          src={cImage}
                          alt="Category preview"
                          className="h-12 w-12 shrink-0 rounded-none border border-[#DDDDDD] object-cover"
                        />
                      )}
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-none border border-gold-400/60 bg-[#F7F7F7] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] transition hover:bg-[#EFEFEF]">
                        <ImagePlus className="h-4 w-4 text-[#C09E5A]" />
                        <span>
                          {uploadingCategoryImg ? "Uploading..." : "Upload Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingCategoryImg}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImageUpload(f, "category");
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      required
                      value={cImage}
                      onChange={(e) => setCImage(e.target.value)}
                      placeholder="Or paste image URL / path"
                      className="mt-2 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={cDesc}
                      onChange={(e) => setCDesc(e.target.value)}
                      className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-none bg-[#1C1C1C] py-2.5 text-sm font-semibold text-white"
                  >
                    Create Category
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-7">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-none border border-[#DDDDDD] bg-white p-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.image}
                          alt={c.name}
                          className="h-12 w-12 rounded-none border border-[#DDDDDD] object-cover bg-[#F7F7F7]"
                        />
                        <div>
                          <p className="font-display font-bold text-[#1C1C1C]">
                            {c.name}
                          </p>
                          <p className="text-xs text-navy-800/60">/{c.slug}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gold-400/60 bg-[#F7F7F7] px-3 py-1.5 text-xs font-semibold text-[#1C1C1C] transition hover:bg-[#EFEFEF]">
                          <ImagePlus className="h-3.5 w-3.5 text-[#C09E5A]" />
                          <span>Change Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const formData = new FormData();
                              formData.append("file", f);
                              const upRes = await fetch("/api/upload", {
                                method: "POST",
                                body: formData,
                              });
                              const upData = await upRes.json();
                              if (!upRes.ok) {
                                showToast(upData.error || "Upload failed", "error");
                                return;
                              }
                              const patchRes = await fetch(`/api/categories/${c.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ image: upData.url }),
                              });
                              if (patchRes.ok) {
                                showToast(`${c.name} image updated!`);
                                loadAll();
                              } else {
                                showToast("Failed to update category image", "error");
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => handleDeleteCategory(c.id)}
                          className="rounded-lg border border-[#DDDDDD] p-2 text-rose-600 hover:bg-rose-50"
                          title="Delete Category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === "orders" && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <div className="rounded-none border border-[#DDDDDD] bg-white p-10 text-center text-sm text-navy-800/70">
                    No customer orders placed yet.
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-none border border-[#DDDDDD] bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DDDDDD] pb-4">
                        <div>
                          <Link
                            href={`/orders/${order.orderNumber}`}
                            className="font-mono text-sm font-bold text-[#1C1C1C] hover:text-[#C09E5A]"
                          >
                            {order.orderNumber}
                          </Link>
                          <p className="mt-0.5 text-sm font-semibold text-[#1C1C1C]">
                            {order.customerName} • {order.customerPhone}
                          </p>
                          <p className="text-xs text-navy-800/70">
                            {order.city}, {order.country} •{" "}
                            {PAYMENT_METHOD_LABELS[order.paymentMethod] ??
                              order.paymentMethod}
                            {order.transactionId
                              ? ` • TID: ${order.transactionId}`
                              : ""}
                          </p>
                          {order.paymentScreenshot && (
                            <button
                              type="button"
                              onClick={() =>
                                setReceiptPreview(order.paymentScreenshot || null)
                              }
                              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gold-400/60 bg-[#F7F7F7] px-2.5 py-1 text-xs font-semibold text-[#C09E5A] transition hover:bg-[#EFEFEF]"
                            >
                              View Payment Screenshot
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-navy-800/60">
                              Order Status
                            </label>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                handleUpdateOrder(order.id, {
                                  status: e.target.value,
                                })
                              }
                              className={`mt-0.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                                ORDER_STATUS_STYLES[order.status] ?? ""
                              }`}
                            >
                              {[
                                "PENDING",
                                "CONFIRMED",
                                "PROCESSING",
                                "SHIPPED",
                                "DELIVERED",
                                "CANCELLED",
                              ].map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-navy-800/60">
                              Payment
                            </label>
                            <select
                              value={order.paymentStatus}
                              onChange={(e) =>
                                handleUpdateOrder(order.id, {
                                  paymentStatus: e.target.value,
                                })
                              }
                              className={`mt-0.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                                PAYMENT_STATUS_STYLES[order.paymentStatus] ?? ""
                              }`}
                            >
                              {["PENDING", "VERIFIED", "PAID", "FAILED"].map(
                                (s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase text-navy-800/60">
                              Total
                            </p>
                            <p className="text-base font-bold text-[#1C1C1C]">
                              {formatPKR(order.total)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-navy-800/80">
                        {order.items.map((item) => (
                          <span
                            key={item.id}
                            className="rounded-lg bg-[#F7F7F7] px-2.5 py-1"
                          >
                            {item.productName} × {item.quantity}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* PAYMENT METHODS TAB */}
            {tab === "payments" && (
              <div className="grid gap-6 md:grid-cols-2">
                {payments.map((cfg) => (
                  <div
                    key={cfg.id}
                    className="space-y-3 rounded-none border border-[#DDDDDD] bg-white p-6"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[#1C1C1C]">
                        {cfg.method}
                      </h3>
                      <label className="flex items-center gap-2 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={cfg.enabled}
                          onChange={(e) =>
                            setPayments((prev) =>
                              prev.map((item) =>
                                item.id === cfg.id
                                  ? { ...item, enabled: e.target.checked }
                                  : item
                              )
                            )
                          }
                        />
                        Enabled
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1C1C]">
                        Display Label
                      </label>
                      <input
                        type="text"
                        value={cfg.label}
                        onChange={(e) =>
                          setPayments((prev) =>
                            prev.map((item) =>
                              item.id === cfg.id
                                ? { ...item, label: e.target.value }
                                : item
                            )
                          )
                        }
                        className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                      />
                    </div>

                    {cfg.method !== "COD" && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-bold text-[#1C1C1C]">
                            Bank / Provider Name
                          </label>
                          <input
                            type="text"
                            value={cfg.bankName ?? ""}
                            onChange={(e) =>
                              setPayments((prev) =>
                                prev.map((item) =>
                                  item.id === cfg.id
                                    ? { ...item, bankName: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#1C1C1C]">
                            Account Title
                          </label>
                          <input
                            type="text"
                            value={cfg.accountTitle ?? ""}
                            onChange={(e) =>
                              setPayments((prev) =>
                                prev.map((item) =>
                                  item.id === cfg.id
                                    ? { ...item, accountTitle: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#1C1C1C]">
                            Account / Wallet #
                          </label>
                          <input
                            type="text"
                            value={cfg.accountNumber ?? ""}
                            onChange={(e) =>
                              setPayments((prev) =>
                                prev.map((item) =>
                                  item.id === cfg.id
                                    ? { ...item, accountNumber: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#1C1C1C]">
                            IBAN (if Bank)
                          </label>
                          <input
                            type="text"
                            value={cfg.iban ?? ""}
                            onChange={(e) =>
                              setPayments((prev) =>
                                prev.map((item) =>
                                  item.id === cfg.id
                                    ? { ...item, iban: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-[#1C1C1C]">
                        Checkout Instructions
                      </label>
                      <textarea
                        rows={2}
                        value={cfg.instructions}
                        onChange={(e) =>
                          setPayments((prev) =>
                            prev.map((item) =>
                              item.id === cfg.id
                                ? { ...item, instructions: e.target.value }
                                : item
                            )
                          )
                        }
                        className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                      />
                    </div>

                    <button
                      onClick={() => handleSavePaymentConfig(cfg)}
                      className="rounded-none bg-[#1C1C1C] px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
                    >
                      Save {cfg.method}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-none bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DDDDDD] pb-4">
              <h2 className="font-display text-xl font-bold text-[#1C1C1C]">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => setProductModalOpen(false)}
                className="rounded-full p-1 text-navy-800 hover:bg-[#EFEFEF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => {
                      setPName(e.target.value);
                      if (!editingProduct) setPSlug(slugify(e.target.value));
                    }}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={pSlug}
                    onChange={(e) => setPSlug(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Category *
                  </label>
                  <select
                    required
                    value={pCategoryId}
                    onChange={(e) => setPCategoryId(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Badge (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bestseller, 100% Organic"
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Compare-at Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pComparePrice}
                    onChange={(e) => setPComparePrice(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                    Product Images &amp; Designs * ({pGallery.length || (pImage ? 1 : 0)} uploaded)
                  </label>
                  <p className="mt-0.5 text-[11px] text-navy-700/70">
                    You can select and upload multiple photos at once — each photo becomes a selectable design button on the product page.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    {pImage && (
                      <img
                        src={pImage}
                        alt="Main Preview"
                        className="h-12 w-12 shrink-0 rounded-none border-2 border-[#0B1D42] object-cover"
                        title="Main thumbnail"
                      />
                    )}
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-none border-2 border-dashed border-gold-400 bg-[#F7F7F7] px-4 py-2.5 text-xs font-semibold text-[#1C1C1C] transition hover:bg-[#EFEFEF]">
                      <ImagePlus className="h-4 w-4 text-[#C09E5A]" />
                      <span>
                        {uploadingProductImg
                          ? "Uploading photos..."
                          : "Upload One or Multiple Photos"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={uploadingProductImg}
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            handleMultipleProductImages(e.target.files);
                            e.target.value = "";
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Gallery Thumbnails Grid */}
                  {pGallery.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5 rounded-none border border-[#DDDDDD] bg-[#F7F7F7]/70 p-3 max-h-48 overflow-y-auto">
                      {pGallery.map((imgUrl, idx) => {
                        const isMain = pImage === imgUrl;
                        return (
                          <div
                            key={`${imgUrl}-${idx}`}
                            className={`group relative h-16 w-16 overflow-hidden rounded-none border-2 transition ${
                              isMain
                                ? "border-[#0B1D42] ring-2 ring-gold-400/60"
                                : "border-[#DDDDDD]"
                            }`}
                          >
                            <img
                              src={imgUrl}
                              alt={`Design ${idx + 1}`}
                              onClick={() => setPImage(imgUrl)}
                              title="Click to set as main image"
                              className="h-full w-full cursor-pointer object-cover"
                            />
                            <span className="absolute bottom-0.5 left-0.5 rounded bg-black/65 px-1 text-[9px] font-bold text-white">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setPGallery((prev) => {
                                  const next = prev.filter((_, i) => i !== idx);
                                  if (isMain) {
                                    setPImage(next[0] ?? "");
                                  }
                                  return next;
                                });
                              }}
                              title="Remove image"
                              className="absolute right-0.5 top-0.5 rounded-full bg-rose-600 p-0.5 text-white opacity-90 hover:bg-rose-700"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <input
                    type="text"
                    required
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    placeholder="Main image URL / path"
                    className="mt-2 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                  Short Description *
                </label>
                <input
                  type="text"
                  required
                  value={pShortDesc}
                  onChange={(e) => setPShortDesc(e.target.value)}
                  className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#1C1C1C]">
                  Full Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="mt-1 w-full rounded-none border border-[#DDDDDD] bg-[#F7F7F7] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-xs font-bold text-[#1C1C1C]">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                  />
                  Featured on Home Page
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-[#1C1C1C]">
                  <input
                    type="checkbox"
                    checked={pActive}
                    onChange={(e) => setPActive(e.target.checked)}
                  />
                  Active (Visible in Store)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-none border border-[#DDDDDD] px-5 py-2.5 text-sm font-semibold text-[#1C1C1C]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-none bg-[#1C1C1C] px-6 py-2.5 text-sm font-semibold text-white"
                >
                  {editingProduct ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Receipt Screenshot Lightbox */}
      {receiptPreview && (
        <div
          onClick={() => setReceiptPreview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg rounded-none bg-white p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-950">
                Customer Payment Receipt
              </h3>
              <button
                onClick={() => setReceiptPreview(null)}
                className="rounded-full p-1 text-navy-700 hover:bg-[#EFEFEF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={receiptPreview}
              alt="Payment Screenshot"
              className="max-h-[75vh] w-full rounded-none object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
