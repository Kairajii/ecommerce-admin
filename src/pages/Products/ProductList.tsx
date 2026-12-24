import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { EmptyState } from "@/components/commonComponents/EmptyState";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { PaginationBar } from "@/components/commonComponents/PaginationBar";
import { ProductStatusBadge } from "@/components/commonComponents/StatusBadge";
import { useFetch } from "@/hooks/useFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { archiveProduct, getProducts } from "@/services/product.service";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/types";

const ProductList = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [toArchive, setToArchive] = useState<Product | null>(null);
  const debouncedSearch = useDebounce(search);

  const { data, loading, error, reload } = useFetch(
    () =>
      getProducts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: status === "all" ? undefined : status,
      }),
    [page, debouncedSearch, status],
  );

  const handleArchive = async () => {
    if (!toArchive) return;
    try {
      await archiveProduct(toArchive._id);
      toast.success(`${toArchive.name} archived`);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setToArchive(null);
    }
  };

  const totalStock = (product: Product) =>
    product.variants.filter((v) => v.isActive).reduce((sum, v) => sum + v.stock, 0);

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything you sell, with its variants and prices."
        actions={
          <Button asChild>
            <Link to="/products/new">
              <Plus className="mr-2 h-4 w-4" /> Add product
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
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
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : !data?.products.length ? (
        <EmptyState
          title="No products found"
          description="Try a different search, or add your first product."
          action={
            <Button asChild>
              <Link to="/products/new">Add product</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.products.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {product.images[0] ? (
                          <img src={product.images[0].url} alt="" className="h-11 w-11 rounded-md object-cover" />
                        ) : (
                          <div className="h-11 w-11 rounded-md bg-muted" />
                        )}
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.variants.length} variant(s)</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{(product.category as Category).name}</TableCell>
                    <TableCell>
                      <ProductStatusBadge status={product.status} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">from {formatPrice(product.minPrice)}</TableCell>
                    <TableCell>
                      <span className={totalStock(product) === 0 ? "font-medium text-destructive" : ""}>
                        {totalStock(product)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/products/${product._id}`)}>
                        Edit
                      </Button>
                      {product.status !== "archived" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setToArchive(product)}
                        >
                          Archive
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationBar pagination={data.pagination} onPageChange={setPage} />
        </>
      )}

      <AlertDialog open={!!toArchive} onOpenChange={(open) => !open && setToArchive(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive this product?</AlertDialogTitle>
            <AlertDialogDescription>
              {toArchive?.name} will disappear from the store. Past orders are not affected, and you can make it active
              again by editing it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchive}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ProductList;
