import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AddonsTab } from "@/components/admin/addons/addons-tab";
import { AdminBreadcrumbs, type BreadcrumbItem } from "@/components/admin/common/admin-breadcrumbs";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { ProductEditorLayout } from "@/components/admin/products/product-editor-layout";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { UrlTabs } from "@/components/admin/common/url-tabs";
import { ProductBasicsForm } from "@/components/admin/products/product-basics-form";
import { ProductDeleteButton } from "@/components/admin/products/product-delete-button";
import { ProductImagesTab } from "@/components/admin/products/product-images-tab";
import { ProductSpecsTab } from "@/components/admin/products/product-specs-tab";
import { VariantsTab } from "@/components/admin/products/variants-tab";
import { buttonVariants } from "@/components/ui/button";
import { hasProductAddons, toVariantFields } from "@/constants/categories";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_TONES } from "@/constants/products";
import { ROUTES } from "@/constants/routes";
import { formatDate } from "@/lib/format";
import { listProductQualities } from "@/lib/pricing";
import { isAdmin, requireStaffPage } from "@/services/auth/require-staff";
import { getProductEditorData } from "@/services/products/editor-queries";
import { idSchema } from "@/validation/common";

export default async function ProductEditorPage({ params }: PageProps<"/admin/products/[id]">) {
  const profile = await requireStaffPage();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const data = await getProductEditorData(id);
  if (!data) notFound();
  const { product, category } = data;
  const context = {
    productId: product.id,
    categorySlug: category.slug,
    fields: toVariantFields(category),
    qualities: data.qualities,
    colours: data.colours,
    canDelete: isAdmin(profile),
  };

  const tabs = [
    {
      value: "basics",
      label: "Basics",
      content: (
        <ProductBasicsForm
          productId={product.id}
          productSlug={product.slug}
          initial={{
            name: product.name,
            categoryId: category.id,
            brandId: product.brandId ?? "",
            description: product.description ?? "",
            status: product.status,
            isFeatured: product.isFeatured,
            sortPriority: String(product.sortPriority),
          }}
          categories={[{ id: category.id, name: category.name }]}
          brandsByCategory={{ [category.id]: data.brands }}
        />
      ),
    },
    { value: "images", label: `Images (${data.images.length})`, content: <ProductImagesTab productId={product.id} images={data.images} /> },
    { value: "specs", label: `Specs (${data.specs.length})`, content: <ProductSpecsTab productId={product.id} specs={data.specs} /> },
    { value: "variants", label: `Variants & prices (${data.variants.length})`, content: <VariantsTab variants={data.variants} context={context} /> },
  ];
  if (hasProductAddons(category.slug)) {
    tabs.push({
      value: "addons",
      label: `Add-ons (${data.addons.length})`,
      content: <AddonsTab addons={data.addons} qualities={listProductQualities(data.qualities, data.variants)} scope={{ categoryId: category.id, productId: product.id, sizeLabels: [] }} />,
    });
  }

  const brand = data.brands.find((item) => item.id === product.brandId) ?? null;
  // Products › Mattresses › Wake Fit › this product: each step opens the products list filtered to it.
  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Products", href: ROUTES.admin.products },
    { label: category.name, href: ROUTES.admin.productsIn({ category: category.id }) },
    ...(brand ? [{ label: brand.name, href: ROUTES.admin.productsIn({ category: category.id, brand: brand.id }) }] : []),
    { label: product.name },
  ];

  const header = (
    <>
      <AdminBreadcrumbs items={breadcrumbs} />
      <AdminPageHeader
        title={product.name}
        description={[category.name, brand?.name, `Last updated ${formatDate(product.updatedAt)}`].filter(Boolean).join(" · ")}
        action={
          <>
            <StatusBadge label={PRODUCT_STATUS_LABELS[product.status]} tone={PRODUCT_STATUS_TONES[product.status]} />
            {product.status === "published" ? (
              <Link href={ROUTES.product(product.slug)} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>
                View in shop <ExternalLink className="size-3.5" />
              </Link>
            ) : null}
            {isAdmin(profile) ? <ProductDeleteButton productId={product.id} name={product.name} /> : null}
          </>
        }
      />
    </>
  );

  return (
    <ProductEditorLayout
      initialDraft={{ name: product.name, slug: product.slug, description: product.description ?? "", brandId: product.brandId ?? "" }}
      preview={{ imageUrl: data.images[0]?.url ?? null, brands: data.brands, colours: data.colours, variants: data.variants }}
      header={header}
    >
      <UrlTabs tabs={tabs} />
    </ProductEditorLayout>
  );
}
