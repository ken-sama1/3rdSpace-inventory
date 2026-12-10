import AlertBanner from "@/components/ui/AlertBanner";
import Dialog, { type DialogProps } from "@/components/ui/Dialog";
import Modal from "@/components/ui/Modal";
import { useGetInventoryItems } from "@/hooks/inventory-items/queries/useGetInventoryItems";
import type { IdSchema } from "@repo/shared";
import { Search, X } from "lucide-react";
import { useMemo, useState, type FC } from "react";

export interface SelectInventoryItemsSelectedItem {
  id: IdSchema;
  name: string;
}

interface SelectInventoryItemsModalProps {
  isOpen: boolean;
  onClose?: () => void;
  initialSelectedItems?: SelectInventoryItemsSelectedItem[];
  hideItemsWithIds?: IdSchema[];
  onSave?: (selectedItems: SelectInventoryItemsSelectedItem[]) => void;
}

const SelectInventoryItemsModal: FC<SelectInventoryItemsModalProps> = ({
  isOpen,
  onClose,
  initialSelectedItems = [],
  hideItemsWithIds = [],
  onSave,
}) => {
  const { data: items } = useGetInventoryItems();

  const [dialog, setDialog] = useState<DialogProps | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] =
    useState<SelectInventoryItemsSelectedItem[]>(initialSelectedItems);

  const availableItems = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();

    return (items ?? []).filter((item) => {
      if (hideItemsWithIds.includes(item.id)) return false;
      if (selectedItems.some((selected) => selected.id === item.id)) return false;
      return !query || item.name.toLocaleLowerCase().includes(query);
    });
  }, [hideItemsWithIds, items, searchQuery, selectedItems]);

  if (!items) return null;

  return (
    <Modal
      noBackdrop
      title="Select Inventory Items"
      isOpen={isOpen}
      onClose={() => {
        setSelectedItems(initialSelectedItems);
        setSearchQuery("");
        setDialog(null);
        onClose?.();
      }}
    >
      <div className="flex max-h-[60vh] w-full min-w-0 flex-col gap-3 overflow-auto">
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-(--text-muted)" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => { setSearchQuery(event.target.value); }}
            placeholder="Search inventory items..."
            aria-label="Search inventory items"
            className="h-9! w-full rounded-md! py-0! pl-9! text-xs!"
          />
        </div>

        {selectedItems.length > 0 && (
          <section>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Selected ({selectedItems.length})
            </h4>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {selectedItems
                .filter((item) => !hideItemsWithIds.includes(item.id))
                .map((item) => (
                  <div
                    key={`inventory-items-${item.id}`}
                    className="status-info flex min-h-12 items-center justify-between gap-3 rounded-md border px-3 py-2"
                  >
                    <span className="min-w-0 truncate text-sm font-medium">{item.name}</span>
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
                  onClick={() => {
                    if (item.categoryId) {
                      setDialog({
                        isOpen: true,
                        title: item.name,
                        onConfirm: () => {
                          setDialog(null);
                          setSelectedItems((prev) => [
                            ...prev,
                            { id: item.id, name: item.name },
                          ]);
                        },
                        children: (
                          <AlertBanner
                            variant="info"
                            message={`${item.name} is already in category "${item.category?.name ?? "Unknown"}". Do you want to move it to this category?`}
                          />
                        ),
                      });
                      return;
                    }
                    setSelectedItems((prev) => [
                      ...prev,
                      { id: item.id, name: item.name },
                    ]);
                  }}
                  title={`Select ${item.name}`}
                  key={`inventory-items-${item.id}`}
                  className="button-outlined flex min-h-12 items-center justify-start rounded-md border border-(--accent)/60 px-3 text-left"
                >
                  <span className="truncate text-sm!">{item.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
              {searchQuery ? "No inventory items match your search." : "No inventory items available."}
            </p>
          )}
        </section>

        <div className="mt-5 gap-2 w-full flex items-center justify-end">
          <button
            onClick={() => {
              setSelectedItems(initialSelectedItems);
              setSearchQuery("");
              setDialog(null);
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
            }}
            type="button"
            className="button-accent"
          >
            Save
          </button>
        </div>
      </div>

      {dialog && (
        <>
          <Dialog
            noBackdrop
            title={dialog.title}
            isOpen={dialog.isOpen}
            cancelText="No"
            confirmText="Yes"
            onConfirm={dialog.onConfirm}
            onClose={() => {
              setDialog(null);
            }}
          >
            {dialog.children}
          </Dialog>
        </>
      )}
    </Modal>
  );
};

export default SelectInventoryItemsModal;
