import { MessageCircle, Phone, Plus, Trash2 } from "lucide-react";
import {
  buildSupplierBundleWhatsAppUrl,
  buildTelHref,
  isLowStock
} from "../../utils/storeLogic";
const CATEGORY_ORDER = [
  "Meat & Poultry",
  "Bakery",
  "Dry Goods / Maida",
  "Dairy & Sauces",
  "Beverages"
];
function SuppliersHubTab({
  suppliers,
  inventory,
  onOpenAddSupplier,
  onDeleteSupplier
}) {
  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: suppliers.filter((s) => s.category === category)
  })).filter((g) => g.items.length > 0);
  return <div className="space-y-6 animate-tab-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B18]">
            Suppliers &amp; Calling Hub
          </h1>
          <p className="text-sm text-[#574E42] mt-1">
            Category-grouped vendor directory with 1-click Royal Blue phone calling and Emerald Green WhatsApp restock messages pre-filled with low-stock items.
          </p>
        </div>

        <button
    type="button"
    onClick={onOpenAddSupplier}
    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1E1B18] transition-colors hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
  >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Supplier</span>
        </button>
      </div>

      {grouped.length === 0 ? <div className="rounded-2xl bg-white border border-[#E7E0D5] py-16 text-center">
          <p className="font-display text-base font-bold text-[#1E1B18]">No suppliers added yet</p>
          <button
    type="button"
    onClick={onOpenAddSupplier}
    className="mt-4 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#1E1B18] cursor-pointer"
  >
            Add First Supplier
          </button>
        </div> : <div className="space-y-6">
          {grouped.map((group) => <section key={group.category} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#1E1B18]">
                  {group.category}
                </h2>
                <span className="text-xs font-mono text-[#786F63]">
                  {group.items.length} {group.items.length === 1 ? "vendor" : "vendors"}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {group.items.map((supplier) => {
    const linkedInventory = inventory.filter((i) => i.supplierId === supplier.id);
    const lowItems = linkedInventory.filter((i) => isLowStock(i));
    const callHref = buildTelHref(supplier.phoneNumber);
    const waHref = buildSupplierBundleWhatsAppUrl(supplier, linkedInventory);
    return <article
      key={supplier.id}
      data-testid={`supplier-card-${supplier.id}`}
      className="rounded-2xl bg-white border border-[#E7E0D5] p-5 flex flex-col justify-between gap-4"
    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-bold text-[#1E1B18]">
                              {supplier.name}
                            </h3>
                            <p className="text-xs text-[#6B6359] mt-0.5">
                              {supplier.contactPerson} · {supplier.leadTime}
                            </p>
                          </div>
                          <button
      type="button"
      onClick={() => onDeleteSupplier(supplier.id)}
      aria-label={`Delete supplier ${supplier.name}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8C8275] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
    >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="mt-2 font-mono tabular-nums text-xs text-[#574E42]">
                          {supplier.phoneNumber}
                        </p>

                        {linkedInventory.length > 0 && <p className="mt-2.5 text-xs text-[#6B6359]">
                            Supplies:{" "}
                            <span className="font-semibold text-[#1E1B18]">
                              {linkedInventory.map((i) => i.name).join(", ")}
                            </span>
                            {lowItems.length > 0 && <span className="ml-2 font-bold text-red-600">
                                ({lowItems.length} low stock!)
                              </span>}
                          </p>}
                      </div>

                      <div className="pt-3 border-t border-[#F3EEE6] flex items-center gap-2.5">
                        <a
      href={callHref}
      aria-label={`Call ${supplier.name}`}
      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
    >
                          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>1-Click Call</span>
                        </a>
                        <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`WhatsApp order to ${supplier.name}`}
      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1EBE5D] whitespace-nowrap"
    >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>WhatsApp Order</span>
                        </a>
                      </div>
                    </article>;
  })}
              </div>
            </section>)}
        </div>}
    </div>;
}
export {
  SuppliersHubTab
};
