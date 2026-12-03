import {
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Trash2
} from "lucide-react";
import {
  buildSupplierRestockWhatsAppUrl,
  buildTelHref,
  formatPKR,
  formatRelativeTime,
  formatStockQuantity,
  isLowStock,
  isOutOfStockItem
} from "../../utils/storeLogic";
import { adjustNumericValue, getSmartPriceStep } from "../../utils/erpLogic";
function InventoryTab({
  inventory,
  suppliers,
  wastageLogs,
  highlights,
  onOpenReceiveModal,
  onOpenWastageModal,
  onOpenAddStockModal,
  onUpdateInventoryCost,
  onDeleteInventoryItem
}) {
  const supplierById = new Map(suppliers.map((s) => [s.id, s]));
  const lowCount = inventory.filter((item) => isLowStock(item)).length;
  return <div className="space-y-6 animate-tab-enter">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B18]">
            Kitchen Inventory &amp; Raw Materials
          </h1>
          <p className="text-sm text-[#574E42] mt-1">
            Live SKU ledger. If any ingredient hits <strong>0</strong>, linked Customer Website burgers automatically mark as <strong>Out of Stock</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
    type="button"
    onClick={() => onOpenWastageModal()}
    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer whitespace-nowrap"
  >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Log Wastage</span>
          </button>
          <button
    type="button"
    onClick={onOpenAddStockModal}
    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs font-bold text-[#1E1B18] hover:bg-[#FDE047] cursor-pointer whitespace-nowrap"
  >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Raw SKU</span>
          </button>
        </div>
      </div>

      {
    /* Main Inventory Table */
  }
      <div className="rounded-2xl bg-white border border-[#E7E0D5] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EFE9DF] bg-[#FAF8F4] flex items-center justify-between text-xs text-[#6B6359]">
          <span className="font-mono tabular-nums">{inventory.length} raw material SKUs tracked</span>
          <span className={lowCount > 0 ? "font-bold text-red-700" : "font-bold text-[#15803D]"}>
            {lowCount} Below Reorder Level
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E7E0D5] bg-[#FAF8F4]/60 text-xs font-bold text-[#574E42]">
                <th className="py-3.5 pl-5 pr-3 whitespace-nowrap">SKU</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Ingredient Name</th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">Remaining Qty</th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">Reorder Level</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Unit Rate (− / +)</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Linked Supplier</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EEE6] text-sm">
              {inventory.map((item) => {
    const out = isOutOfStockItem(item);
    const low = isLowStock(item);
    const supplier = supplierById.get(item.supplierId);
    const callHref = supplier ? buildTelHref(supplier.phoneNumber) : "tel:+923004112233";
    const waHref = supplier ? buildSupplierRestockWhatsAppUrl(item, supplier) : "#";
    const highlight = highlights[item.id];
    const rowAnimClass = highlight?.direction === "up" ? "animate-row-up" : highlight?.direction === "down" ? "animate-row-down" : "";
    return <tr
      key={`${item.id}-${highlight?.timestamp ?? 0}`}
      data-testid={`inventory-row-${item.id}`}
      className={`hover:bg-[#FAF8F4]/70 transition-colors ${rowAnimClass}`}
    >
                    <td className="py-3.5 pl-5 pr-3 font-mono tabular-nums text-xs font-bold text-[#786F63] whitespace-nowrap">
                      {item.sku}
                    </td>

                    <td className="py-3.5 px-3">
                      <p className="font-bold text-[#1E1B18]">{item.name}</p>
                      <p className="text-[11px] text-[#8C8275] mt-0.5">
                        Updated {formatRelativeTime(item.lastUpdated)}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <span
      data-testid={`stock-value-${item.id}`}
      className={`font-mono tabular-nums font-bold ${out ? "text-red-700" : low ? "text-[#B45309]" : "text-[#1E1B18]"}`}
    >
                        {formatStockQuantity(item.currentStock, item.unit)}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-xs text-[#786F63] whitespace-nowrap">
                      {formatStockQuantity(item.reorderLevel, item.unit)}
                    </td>

                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 rounded-lg border border-[#E7E0D5] bg-[#FAF8F4] p-0.5">
                        <button
      type="button"
      onClick={() => onUpdateInventoryCost(
        item.id,
        adjustNumericValue(
          item.unitCostEstimatePkr,
          -getSmartPriceStep(item.unitCostEstimatePkr),
          1
        )
      )}
      aria-label={`Decrease unit rate for ${item.name}`}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white border border-[#E7E0D5] text-[#1E1B18] hover:bg-red-50 hover:text-red-700 cursor-pointer"
    >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-[74px] text-center font-mono tabular-nums text-xs font-bold text-[#1E1B18]">
                          {formatPKR(item.unitCostEstimatePkr)}
                        </span>
                        <button
      type="button"
      onClick={() => onUpdateInventoryCost(
        item.id,
        adjustNumericValue(
          item.unitCostEstimatePkr,
          getSmartPriceStep(item.unitCostEstimatePkr),
          1
        )
      )}
      aria-label={`Increase unit rate for ${item.name}`}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white border border-[#E7E0D5] text-[#1E1B18] hover:bg-[#ECFDF5] hover:text-[#15803D] cursor-pointer"
    >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <p className="text-xs font-semibold text-[#1E1B18]">{item.supplierName}</p>
                      {supplier && <p className="text-[11px] text-[#8C8275]">{supplier.leadTime}</p>}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {out ? <span
      data-testid={`stock-badge-${item.id}`}
      className="animate-low-stock-pulse inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white"
    >
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Out of Stock</span>
                        </span> : low ? <span
      data-testid={`stock-badge-${item.id}`}
      className="animate-low-stock-pulse inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] border border-[#F59E0B]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C]"
    >
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Low Stock</span>
                        </span> : <span
      data-testid={`stock-badge-${item.id}`}
      className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] border border-[#25D366]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]"
    >
                          <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>In Stock</span>
                        </span>}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
      type="button"
      onClick={() => onOpenReceiveModal(item.id)}
      aria-label={`Receive GRN stock for ${item.name}`}
      className="rounded-lg border border-[#D8CFC2] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1E1B18] hover:border-[#1E1B18] cursor-pointer"
    >
                          + GRN
                        </button>
                        <button
      type="button"
      onClick={() => onOpenWastageModal(item.id)}
      aria-label={`Log wastage for ${item.name}`}
      className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
    >
                          Waste
                        </button>
                        <a
      href={callHref}
      aria-label={`Call supplier for ${item.name}`}
      className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] p-1.5 text-white hover:bg-[#1D4ED8]"
    >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Order ${item.name} via WhatsApp`}
      className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#1EBE5D]"
    >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="hidden xl:inline">WhatsApp</span>
                        </a>
                        <button
      type="button"
      onClick={() => onDeleteInventoryItem(item.id)}
      aria-label={`Delete raw SKU ${item.name}`}
      title={`Delete ${item.name}`}
      className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50/80 p-1.5 text-red-600 hover:bg-red-100 hover:text-red-800 cursor-pointer"
    >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>;
  })}
            </tbody>
          </table>
        </div>
      </div>

      {
    /* Recent Wastage Log Section (shown once staff logs wastage) */
  }
      {wastageLogs.length > 0 && <section className="rounded-2xl bg-white border border-[#E7E0D5] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#EFE9DF] bg-red-50/50 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-red-900">
              Logged Spoilage &amp; Wastage History
            </h2>
            <span className="font-mono text-xs text-red-700">{wastageLogs.length} entries</span>
          </div>
          <div className="divide-y divide-[#F3EEE6] text-xs">
            {wastageLogs.slice(0, 5).map((log) => <div key={log.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div>
                  <span className="font-bold text-[#1E1B18]">{log.inventoryItemName}</span>
                  <span className="mx-2 text-[#D8CFC2]">·</span>
                  <span className="text-[#6B6359]">{log.reason}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                  <span className="font-bold text-red-700">
                    -{formatStockQuantity(log.quantityLost, log.unit)}
                  </span>
                  <span className="text-[#8C8275]">{formatRelativeTime(log.loggedAt)}</span>
                </div>
              </div>)}
          </div>
        </section>}
    </div>;
}
export {
  InventoryTab
};
