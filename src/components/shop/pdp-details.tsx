import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { ProductDetail } from "@/types/catalogue";

/** Specifications and the qualities this product comes in. Only real data, no filler. */
export function PdpDetails({ product }: { product: ProductDetail }) {
  const qualitiesWithInfo = product.qualities.filter((quality) => quality.description || quality.warrantyYears);
  if (!product.specs.length && !qualitiesWithInfo.length) return null;

  return (
    <section className="mt-14 grid gap-10 border-t border-border/70 pt-10 lg:grid-cols-2">
      {product.specs.length ? (
        <div className="space-y-3">
          <h2 className="font-heading text-xl">Specifications</h2>
          <Table>
            <TableBody>
              {product.specs.map((spec) => (
                <TableRow key={spec.label}>
                  <TableCell className="w-40 text-muted-foreground">{spec.label}</TableCell>
                  <TableCell className="whitespace-normal font-medium">{spec.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
      {qualitiesWithInfo.length ? (
        <div className="space-y-3">
          <h2 className="font-heading text-xl">Ranges and warranty</h2>
          <Table>
            <TableBody>
              {qualitiesWithInfo.map((quality) => (
                <TableRow key={quality.id}>
                  <TableCell className="w-40 align-top font-medium">{quality.name}</TableCell>
                  <TableCell className="whitespace-normal text-muted-foreground">
                    {quality.description}
                    {quality.warrantyYears ? <span className="block">{quality.warrantyYears}-year warranty</span> : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </section>
  );
}
