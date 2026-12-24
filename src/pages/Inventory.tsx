import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { EmptyState } from "@/components/commonComponents/EmptyState";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { PaginationBar } from "@/components/commonComponents/PaginationBar";
import { StockDialog } from "@/components/products/StockDialog";
import { useFetch } from "@/hooks/useFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { getProducts } from "@/services/product.service";
import type { Variant } from "@/types";

// Quick view of stock for every variant, with fast edits.
const Inventory = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<{ variant: Variant; productName: string } | null>(null);
  const debouncedSearch = useDebounce(search);

  const { data, loading, error, reload } = useFetch(
    () => getProducts({ page, limit: 10, search: debouncedSearch || undefined }),
    [page, debouncedSearch],
  );

  return (
    <>
      <PageHeader title="Inventory" description="Check and update stock for every variant." />

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : !data?.products.length ? (
        <EmptyState title="No products found" />
      ) : (
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead className="hidden sm:table-cell">SKU</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.products.flatMap((product) =>
                  product.variants
                    .filter((variant) => variant.isActive)
                    .map((variant) => (
                      <TableRow key={variant._id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{variant.name}</TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">{variant.sku}</TableCell>
                        <TableCell>
                          <span
                            className={
                              variant.stock === 0
                                ? "font-semibold text-destructive"
                                : variant.stock <= 5
                                  ? "font-semibold text-amber-600"
                                  : ""
                            }
                          >
                            {variant.stock}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelected({ variant, productName: product.name })}
                          >
                            Update
                          </Button>
                        </TableCell>
                      </TableRow>
                    )),
                )}
              </TableBody>
            </Table>
          </div>
          <PaginationBar pagination={data.pagination} onPageChange={setPage} />
        </>
      )}

      <StockDialog
        variant={selected?.variant ?? null}
        productName={selected?.productName}
        onClose={() => setSelected(null)}
        onUpdated={reload}
      />
    </>
  );
};

export default Inventory;
