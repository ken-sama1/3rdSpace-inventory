import AlertBanner from "@/components/ui/AlertBanner";
import Dialog, { type DialogProps } from "@/components/ui/Dialog";
import Modal from "@/components/ui/Modal";
import { useGetInventoryItems } from "@/hooks/inventory-items/queries/useGetInventoryItems";
import type { InventoryItemUnitSchema } from "@repo/shared";
import { Search, X } from "lucide-react";
import { useMemo, useRef, useState, type FC } from "react";

export interface SelectRecipeItemsSelectedItem {
  // Inventory item id
  id: string;
  name: string;
  // Damn it, I wrote too many quantity even I starting to get confuse
  /** Quantity of the item requires by the product*/
  quantity: number;
  unit: InventoryItemUnitSchema;
}

export interface SelectRecipeItemsModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onSave?: (recipeItems: SelectRecipeItemsSelectedItem[]) => void;
  /** Select all ids by default */
  initialSelectedItems?: SelectRecipeItemsSelectedItem[];
}

const SelectRecipeItemsModal: FC<SelectRecipeItemsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSelectedItems = [],
}) => {
  const [selectedItems, setSelectedItems] =
    useState<SelectRecipeItemsSelectedItem[]>(initialSelectedItems);

  const [dialog, setDialog] = useState<Omit<DialogProps, "onClose">>({
    isOpen: false,
    children: null,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const quantityInputRef = useRef("1");

  const { data: items } = useGetInventoryItems();

  const availableItems = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();

    return (items ?? []).filter((item) => {
      if (selectedItems.some((selected) => selected.id === item.id)) return false;
      return !query || item.name.toLocaleLowerCase().includes(query);
    });
  }, [items, searchQuery, selectedItems]);

  return (
    <Modal
      noBackdrop
      title="Select Recipe Items"
      isOpen={isOpen}
      onClose={() => {
        setSelectedItems(initialSelectedItems);
        setSearchQuery("");
        quantityInputRef.current = "1";
        setDialog({ isOpen: false, children: null });
        onClose?.();
      }}
    >
      <Dialog
        noBackdrop={true}
        {...{ ...dialog }}
        onClose={() => {
          setDialog({
            isOpen: false,
            children: null,
          });
        }}
      />

      <div className="flex max-h-[60vh] w-full min-w-0 flex-col gap-3 overflow-auto">
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-(--text-muted)" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => { setSearchQuery(event.target.value); }}
            placeholder="Search recipe items..."
            aria-label="Search recipe items"
            className="h-9! w-full rounded-md! py-0! pl-9! text-xs!"
          />
        </div>

        {selectedItems.length > 0 && (
          <section>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Selected ({selectedItems.length})
            </h4>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {selectedItems.map((item) => (
                <div
                  key={`inventory-items-${item.id}`}
                  className="status-info flex min-h-12 items-center justify-between gap-3 rounded-md border px-3 py-2"
                >
                  <button
                    type="button"
                    title={`Edit ${item.name} quantity`}
                    onClick={() => {
                      quantityInputRef.current = String(item.quantity);
                      setDialog({
                        title: item.name,
                        confirmText: "Update",
                        isOpen: true,
                        onConfirm: () => {
                          const quantity = Number(quantityInputRef.current);
                          if (!Number.isFinite(quantity) || quantity <= 0) return;
                          setSelectedItems((prev) =>
                            prev.map((selected) =>
                              selected.id === item.id
                                ? { ...selected, quantity }
                                : selected
                            )
                          );
                          setDialog({ isOpen: false, children: null });
                        },
                        children: (
                          <QuantityFields
                            name={item.name}
                            unit={item.unit}
                            quantity={String(item.quantity)}
                            onQuantityChange={(value) => {
                              quantityInputRef.current = value;
                            }}
                          />
                        ),
                      });
                    }}
                    className="min-w-0 cursor-pointer text-left"
                  >
                    <span className="block truncate text-sm font-medium">{item.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {item.quantity} {item.unit.toLocaleLowerCase()}
                    </span>
                  </button>
                  <button
                    type="button"
                    title={`Remove ${item.name}`}
                    aria-label={`Remove ${item.name}`}
                    onClick={() => { setSelectedItems((prev) =>
                        prev.filter((selected) => selected.id !== item.id)
                      ); }
                    }
                    className="cursor-pointer shrink-0"
                  >
                    <X className="h-4 w-4 stroke-(--line)! " />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Available ({availableItems.length})
          </h4>
          {availableItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {availableItems.map((item) => (
                <button
                  type="button"
                  title={`Select ${item.name}`}
                  onClick={() => {
                    quantityInputRef.current = "1";
                    setDialog({
                      title: item.name,
                      confirmText: "Set",
                      isOpen: true,
                      onConfirm: () => {
                        const quantity = Number(quantityInputRef.current);
                        if (!Number.isFinite(quantity) || quantity <= 0) return;
                        setSelectedItems((prev) => [
                          ...prev,
                          { ...item, quantity },
                        ]);
                        setDialog({ isOpen: false, children: null });
                      },
                      children: (
                        <QuantityFields
                          name={item.name}
                          unit={item.unit}
                          quantity="1"
                          onQuantityChange={(value) => {
                            quantityInputRef.current = value;
                          }}
                        />
                      ),
                    });
                  }}
                  key={`inventory-items-${item.id}`}
                  className="button-outlined flex min-h-12 items-center justify-start rounded-md border border-(--accent)/60 px-3 text-left"
                >
                  <span className="truncate text-sm!">{item.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              {searchQuery ? "No recipe items match your search." : "No recipe items available."}
            </p>
          )}
        </section>

        <div className="mt-5 gap-2 w-full flex items-center justify-end">
          <button
            onClick={() => {
              setSelectedItems(initialSelectedItems);
              setSearchQuery("");
              quantityInputRef.current = "1";
              setDialog({ isOpen: false, children: null });
              onClose?.();
            }}
            type="button"
            className="button-outlined"
          >
            Close
          </button>

          <button
            onClick={() => {
              if (onSave) {
                onSave(selectedItems);
              }
              setSearchQuery("");
              quantityInputRef.current = "1";
              setDialog({ isOpen: false, children: null });
            }}
            type="button"
            className="button-accent"
          >
            Save
          </button>
        </div>
      </div>
    </Modal>
  );
};

interface QuantityFieldsProps {
  name: string;
  unit: InventoryItemUnitSchema;
  quantity: string;
  onQuantityChange: (value: string) => void;
}

const QuantityFields: FC<QuantityFieldsProps> = ({
  name,
  unit,
  quantity,
  onQuantityChange,
}) => {
  const [draftQuantity, setDraftQuantity] = useState(quantity);

  return (
    <div className="flex w-full flex-col gap-y-3 py-1">
      <AlertBanner
        variant="info"
        message={`Set how much ${name} will be used per production.`}
      />
      <div className="flex w-full gap-2">
        <input
          autoFocus
          min="0"
          step="any"
          value={draftQuantity}
          onChange={(event) => {
            setDraftQuantity(event.target.value);
            onQuantityChange(event.target.value);
          }}
          placeholder="Set quantity"
          type="number"
          aria-label={`Quantity of ${name}`}
          className="w-4/5! py-1! text-xs!"
        />
        <input
          disabled
          readOnly
          aria-label="Unit"
          className="w-1/5! py-1! text-xs! lowercase!"
          value={unit}
        />
      </div>
    </div>
  );
};

export default SelectRecipeItemsModal;
