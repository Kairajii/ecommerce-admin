import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { Loader } from "@/components/commonComponents/Loader";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { ProductForm } from "@/components/products/ProductForm";
import { useFetch } from "@/hooks/useFetch";
import { createProduct, getCategories, getProduct, updateProduct, type ProductPayload } from "@/services/product.service";

// One page for both "Add product" (/products/new) and "Edit product" (/products/:id)
const ProductFormPage = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const categories = useFetch(getCategories);
  const product = useFetch(() => (isEdit ? getProduct(id) : Promise.resolve(null)), [id]);

  const handleSubmit = async (payload: ProductPayload) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateProduct(id, payload);
        toast.success("Product updated");
        product.reload();
      } else {
        await createProduct(payload);
        toast.success("Product created");
        navigate("/products");
      }
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const error = categories.error || product.error;
  const loading = categories.loading || product.loading;

  return (
    <>
      <Link to="/products" className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> Back to products
      </Link>
      <PageHeader title={isEdit ? "Edit product" : "Add product"} />

      {error ? (
        <ErrorState
          message={error}
          onRetry={() => {
            categories.reload();
            product.reload();
          }}
        />
      ) : loading ? (
        <Loader />
      ) : (
        <ProductForm
          // remount when fresh data arrives so the form shows the saved values
          key={product.data?.product.variants.map((v) => v._id + v.stock).join() ?? "new"}
          product={product.data?.product}
          categories={categories.data?.categories ?? []}
          submitting={submitting}
          onSubmit={handleSubmit}
          onStockChanged={product.reload}
        />
      )}
    </>
  );
};

export default ProductFormPage;
