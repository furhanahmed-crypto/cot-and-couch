import Link from "next/link";
import { notFound } from "next/navigation";
import { Boxes } from "lucide-react";
import { AddonsTab } from "@/components/admin/addons/addons-tab";
import { BrandsTab } from "@/components/admin/categories/brands-tab";
import { CategoryDetailsForm } from "@/components/admin/categories/category-details-form";
import { QualitiesTab } from "@/components/admin/categories/qualities-tab";
import { AdminBreadcrumbs } from "@/components/admin/common/admin-breadcrumbs";
import { AdminPageHeader } from "@/components/admin/common/admin-page-header";
import { UrlTabs } from "@/components/admin/common/url-tabs";
import { ColoursTab } from "@/components/admin/colours/colours-tab";
import { buttonVariants } from "@/components/ui/button";
import { getQualityAxisLabelPlural } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { requireAdminPage } from "@/services/auth/require-staff";
import { getCategoryDetail } from "@/services/categories/queries";
import { listColoursForAdmin } from "@/services/colours/queries";
import { idSchema } from "@/validation/common";

export default async function CategoryDetailPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireAdminPage();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const detail = await getCategoryDetail(id);
  if (!detail) notFound();
  const { category } = detail;
  const usesColours = category.useColour;
  const colours = usesColours ? await listColoursForAdmin() : [];
  const qualitiesLabel = getQualityAxisLabelPlural(category.slug);

  return (
    <div className="space-y-6">
      <AdminBreadcrumbs items={[{ label: "Categories", href: ROUTES.admin.categories }, { label: category.name }]} />
      <AdminPageHeader
        title={category.name}
        description={`${category.productCount} products`}
        action={
          <Link href={ROUTES.admin.productsIn({ category: category.id })} className={buttonVariants({ variant: "outline" })}>
            <Boxes className="size-4" /> View products
          </Link>
        }
      />
      <UrlTabs
        tabs={[
          { value: "details", label: "Details", content: <CategoryDetailsForm category={category} /> },
          {
            value: "qualities",
            label: `${qualitiesLabel} (${detail.qualities.length})`,
            content: <QualitiesTab categoryId={category.id} categorySlug={category.slug} qualities={detail.qualities} />,
          },
          { value: "brands", label: `Brands (${detail.brands.length})`, content: <BrandsTab categoryId={category.id} brands={detail.brands} /> },
          {
            value: "addons",
            label: `Add-ons (${detail.addons.length})`,
            content: (
              <AddonsTab
                addons={detail.addons}
                qualities={detail.qualities}
                qualityAxisLabel={qualitiesLabel}
                scope={{ categoryId: category.id, productId: null, sizeLabels: detail.sizeLabels }}
              />
            ),
          },
          ...(usesColours
            ? [{ value: "colours", label: `Colours (${colours.length})`, content: <ColoursTab colours={colours} /> }]
            : []),
        ]}
      />
    </div>
  );
}
