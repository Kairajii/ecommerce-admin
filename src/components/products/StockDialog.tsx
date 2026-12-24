import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateStock } from "@/services/product.service";
import type { Variant } from "@/types";

interface StockDialogProps {
  variant: Variant | null;
  productName?: string;
  onClose: () => void;
  onUpdated: () => void;
}

export const StockDialog = ({ variant, productName, onClose, onUpdated }: StockDialogProps) => {
  const [mode, setMode] = useState<"set" | "adjust">("set");
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  const handleClose = () => {
    setValue("");
    setMode("set");
    onClose();
  };

  const handleSave = async () => {
    const quantity = Number(value);
    if (!variant || value === "" || !Number.isInteger(quantity)) {
      toast.error("Enter a whole number");
      return;
    }
    if (mode === "set" && quantity < 0) {
      toast.error("Stock cannot be negative");
      return;
    }

    setSaving(true);
    try {
      await updateStock(variant._id, { mode, quantity });
      toast.success("Stock updated");
      handleClose();
      onUpdated();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!variant} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Update stock</DialogTitle>
          <DialogDescription>
            {productName} · {variant?.name} (currently {variant?.stock})
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "set" | "adjust")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="set">Set exact</TabsTrigger>
            <TabsTrigger value="adjust">Add / remove</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-2">
          <Label htmlFor="stock-value">{mode === "set" ? "New stock count" : "Units to add (use - to remove)"}</Label>
          <Input
            id="stock-value"
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={mode === "set" ? "e.g. 40" : "e.g. 10 or -3"}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
