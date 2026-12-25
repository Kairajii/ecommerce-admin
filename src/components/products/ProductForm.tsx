import { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toPaise, toRupees } from "@/lib/format";
import { uploadImage, type ProductPayload } from "@/services/product.service";
import type { Category, Product, Variant } from "@/types";
import { StockDialog } from "./StockDialog";

// Numbers are kept as strings inside the form (what the inputs give us)
// and converted to paise when the form is submitted.
const formSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name"),
  description: z.string().max(5000),
  category: z.string().min(1, "Choose a category"),
  status: z.enum(["draft", "active", "archived"]),
  isFeatured: z.boolean(),
  tags: z.string(),
  images: z.array(z.object({ url: z.string().trim() })),
  variants: z
    .array(
      z.object({
        _id: z.string().optional(),
        sku: z.string().trim().min(1, "SKU required"),
        name: z.string().trim().min(1, "Name required"),
        price: z.string().refine((v) => Number(v) >= 1, "Min Rs 1"),
        compareAtPrice: z.string(),
        stock: z.string().refine((v) => Number.isInteger(Number(v)) && Number(v) >= 0, "Whole number"),
        isActive: z.boolean(),
      }),
    )
    .min(1, "Add at least one variant"),
});

type FormValues = z.infer<typeof formSchema>;

const emptyVariant = {
  sku: "",
  name: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  isActive: true,
};

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  submitting: boolean;
  onSubmit: (payload: ProductPayload) => void;
  onStockChanged?: () => void;
}

export const ProductForm = ({ product, categories, submitting, onSubmit, onStockChanged }: ProductFormProps) => {
  const [stockVariant, setStockVariant] = useState<Variant | null>(null);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      // the detail endpoint sends the category as a bare id, the list endpoint as an object
      category: product ? (typeof product.category === "string" ? product.category : (product.category as Category)._id) : "",
      status: product?.status ?? "draft",
      isFeatured: product?.isFeatured ?? false,
      tags: product?.tags.join(", ") ?? "",
      images: product?.images.length ? product.images.map((img) => ({ url: img.url })) : [{ url: "" }],
      variants: product?.variants.length
        ? product.variants
            .filter((v) => v.isActive)
            .map((v) => ({
              _id: v._id,
              sku: v.sku,
              name: v.name,
              price: String(toRupees(v.price)),
              compareAtPrice: v.compareAtPrice ? String(toRupees(v.compareAtPrice)) : "",
              stock: String(v.stock),
              isActive: v.isActive,
            }))
        : [emptyVariant],
    },
  });

  const images = useFieldArray({ control, name: "images" });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // lets the same file be picked again
    if (!files.length) return;
    setUploadError("");
    setUploading(true);
    try {
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} is larger than 5 MB`);
        const url = await uploadImage(file);
        // Fill the first empty row, otherwise add a new one
        const emptyIndex = getValues("images").findIndex((img) => !img.url);
        if (emptyIndex >= 0) setValue(`images.${emptyIndex}.url`, url, { shouldDirty: true });
        else images.append({ url });
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };
  const variants = useFieldArray({ control, name: "variants" });

  const submit = (values: FormValues) => {
    onSubmit({
      name: values.name,
      description: values.description,
      category: values.category,
      status: values.status,
      isFeatured: values.isFeatured,
      tags: values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      images: values.images.filter((img) => img.url),
      variants: values.variants.map((v) => ({
        ...(v._id && { _id: v._id }),
        sku: v.sku,
        name: v.name,
        price: toPaise(Number(v.price)),
        ...(v.compareAtPrice && { compareAtPrice: toPaise(Number(v.compareAtPrice)) }),
        stock: Number(v.stock),
        isActive: v.isActive,
      })),
    });
  };

  const fieldError = (message?: string) => message && <p className="mt-1 text-xs text-destructive">{message}</p>;

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" className="mt-1.5" {...register("name")} />
            {fieldError(errors.name?.message)}
          </div>

          <div>
            <Label>Category</Label>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {fieldError(errors.category?.message)}
          </div>

          <div>
            <Label>Status</Label>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft (hidden)</SelectItem>
                    <SelectItem value="active">Active (visible in store)</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={5} className="mt-1.5" {...register("description")} />
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input id="tags" className="mt-1.5" placeholder="serum, glow, vegan" {...register("tags")} />
            <p className="mt-1 text-xs text-muted-foreground">Separate with commas</p>
          </div>

          <div className="flex items-center gap-3 pt-6">
            <Controller
              control={control}
              name="isFeatured"
              render={({ field }) => (
                <Switch id="featured" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label htmlFor="featured">Show on the home page</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {images.fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              {watch(`images.${index}.url`) && (
                <img
                  src={watch(`images.${index}.url`)}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded border object-cover"
                />
              )}
              <Input placeholder="https://..." {...register(`images.${index}.url`)} />
              <Button type="button" variant="ghost" size="icon" onClick={() => images.remove(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" disabled={uploading} asChild>
              <label className="cursor-pointer">
                {uploading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}
                {uploading ? "Uploading..." : "Upload images"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  multiple
                  className="sr-only"
                  onChange={handleFiles}
                />
              </label>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => images.append({ url: "" })}>
              <Plus className="mr-1 h-4 w-4" /> Add image URL
            </Button>
          </div>
          {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
          <p className="text-xs text-muted-foreground">
            The first image is the main photo. PNG, JPEG, WebP or GIF, up to 5 MB each.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Variants, prices and stock</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={() => variants.append(emptyVariant)}>
            <Plus className="mr-1 h-4 w-4" /> Add variant
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {fieldError(errors.variants?.message ?? errors.variants?.root?.message)}

          {variants.fields.map((field, index) => {
            const isExisting = !!field._id;
            const rowErrors = errors.variants?.[index];

            return (
              <div key={field.id} className="rounded-lg border p-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <Label className="text-xs">Variant name</Label>
                    <Input className="mt-1" placeholder="30 ml" {...register(`variants.${index}.name`)} />
                    {fieldError(rowErrors?.name?.message)}
                  </div>
                  <div>
                    <Label className="text-xs">SKU</Label>
                    <Input className="mt-1" placeholder="SER-ROSE-30" {...register(`variants.${index}.sku`)} />
                    {fieldError(rowErrors?.sku?.message)}
                  </div>
                  <div>
                    <Label className="text-xs">Price (Rs)</Label>
                    <Input className="mt-1" type="number" step="0.01" {...register(`variants.${index}.price`)} />
                    {fieldError(rowErrors?.price?.message)}
                  </div>
                  <div>
                    <Label className="text-xs">Old price (Rs)</Label>
                    <Input
                      className="mt-1"
                      type="number"
                      step="0.01"
                      placeholder="optional"
                      {...register(`variants.${index}.compareAtPrice`)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Stock</Label>
                    {isExisting ? (
                      <div className="mt-1 flex items-center gap-2">
                        <span className="flex h-10 flex-1 items-center rounded-md border bg-muted px-3 text-sm">
                          {product?.variants.find((v) => v._id === field._id)?.stock ?? 0}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setStockVariant(product!.variants.find((v) => v._id === field._id) ?? null)}
                        >
                          Edit
                        </Button>
                      </div>
                    ) : (
                      <Input className="mt-1" type="number" {...register(`variants.${index}.stock`)} />
                    )}
                    {fieldError(rowErrors?.stock?.message)}
                  </div>
                </div>

                {variants.fields.length > 1 && (
                  <div className="mt-3 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => variants.remove(index)}
                    >
                      <Trash2 className="mr-1 h-4 w-4" /> Remove variant
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {product ? "Save changes" : "Create product"}
        </Button>
      </div>

      <StockDialog
        variant={stockVariant}
        productName={product?.name}
        onClose={() => setStockVariant(null)}
        onUpdated={() => onStockChanged?.()}
      />
    </form>
  );
};
