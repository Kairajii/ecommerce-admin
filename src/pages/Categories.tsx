import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/commonComponents/PageHeader";
import { Loader } from "@/components/commonComponents/Loader";
import { EmptyState } from "@/components/commonComponents/EmptyState";
import { ErrorState } from "@/components/commonComponents/ErrorState";
import { useFetch } from "@/hooks/useFetch";
import { createCategory, deleteCategory, getCategories } from "@/services/product.service";

const Categories = () => {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useFetch(getCategories);

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Enter a category name");
      return;
    }
    setSaving(true);
    try {
      await createCategory({ name: name.trim() });
      setName("");
      toast.success("Category added");
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id);
      toast.success("Category deleted");
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <>
      <PageHeader title="Categories" description="Groups used to organise the store." />

      <form onSubmit={handleAdd} className="mb-6 flex max-w-md gap-2">
        <Input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit" disabled={saving}>
          Add
        </Button>
      </form>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <Loader />
      ) : !data?.categories.length ? (
        <EmptyState title="No categories yet" description="Add one above before creating products." />
      ) : (
        <Card className="max-w-md">
          <CardContent className="divide-y p-0">
            {data.categories.map((category) => (
              <div key={category._id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div>
                  <p className="font-medium">{category.name}</p>
                  <p className="text-xs text-muted-foreground">/{category.slug}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(category._id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default Categories;
