import { useState } from "react";
import { AlertCircle, CheckCircle2, Edit3, Minus, Plus, Save, Trash2, X } from "lucide-react";
import { formatPKR, getMenuItemAvailability } from "../../utils/storeLogic";
import { adjustNumericValue, getSmartPriceStep } from "../../utils/erpLogic";
import { FoodArtwork } from "../FoodArtwork";
function MenuRecipesTab({
  menu,
  inventory,
  onOpenAddMenuModal,
  onUpdateRecipe,
  onUpdateMenuPrice,
  onDeleteMenuItem
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftRecipe, setDraftRecipe] = useState([]);
  const invById = new Map(inventory.map((i) => [i.id, i]));
  const startEditing = (item) => {
    setEditingId(item.id);
    setDraftRecipe(item.recipe.map((r) => ({ ...r })));
  };
  const handleSave = (menuItemId) => {
    const cleaned = draftRecipe.filter((r) => r.inventoryItemId && r.quantity > 0);
    onUpdateRecipe(menuItemId, cleaned);
    setEditingId(null);
  };
  return <div className="space-y-6 animate-tab-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B18]">
            Menu &amp; Recipe Mapping
          </h1>
          <p className="text-sm text-[#574E42] mt-1">
            Control live website items and the exact raw ingredient quantities auto-deducted when orders are marked Delivered.
          </p>
        </div>

        <button
    type="button"
    onClick={onOpenAddMenuModal}
    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1E1B18] transition-colors hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
  >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Menu Item</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {menu.map((item) => {
    const isEditing = editingId === item.id;
    const avail = getMenuItemAvailability(item, inventory);
    return <article
      key={item.id}
      className="rounded-2xl bg-white border border-[#E7E0D5] p-5 flex flex-col gap-4"
    >
              <div className="flex items-start gap-4">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E7E0D5]">
                  <FoodArtwork variant={item.artwork} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[#8C8275]">{item.category}</p>
                      <h2 className="font-display text-base font-bold text-[#1E1B18]">
                        {item.name}
                      </h2>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-lg border border-[#E7E0D5] bg-[#FAF8F4] p-0.5 shrink-0">
                      <button
      type="button"
      onClick={() => onUpdateMenuPrice(
        item.id,
        adjustNumericValue(item.pricePkr, -getSmartPriceStep(item.pricePkr), 10)
      )}
      aria-label={`Decrease price for ${item.name}`}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white border border-[#E7E0D5] text-[#1E1B18] hover:bg-red-50 hover:text-red-700 cursor-pointer"
    >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span
      data-testid={`menu-price-${item.id}`}
      className="min-w-[74px] text-center font-mono tabular-nums text-xs font-bold text-[#1E1B18] whitespace-nowrap px-1"
    >
                        {formatPKR(item.pricePkr)}
                      </span>
                      <button
      type="button"
      onClick={() => onUpdateMenuPrice(
        item.id,
        adjustNumericValue(item.pricePkr, getSmartPriceStep(item.pricePkr), 10)
      )}
      aria-label={`Increase price for ${item.name}`}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white border border-[#E7E0D5] text-[#1E1B18] hover:bg-[#ECFDF5] hover:text-[#15803D] cursor-pointer"
    >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    {avail.available ? <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Live on Website
                      </span> : <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600">
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Paused (Out of {avail.missingIngredients.join(", ")})
                      </span>}
                  </div>
                </div>
              </div>

              {
      /* Recipe Deduction Mapping Box */
    }
              <div className="rounded-xl bg-[#FAF8F4] border border-[#EFE9DF] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-bold text-[#3B3630]">
                    Auto-Deducted Recipe (per 1 order)
                  </span>
                  {!isEditing ? <div className="flex items-center gap-2">
                      <button
      type="button"
      onClick={() => startEditing(item)}
      className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:text-[#1E1B18] cursor-pointer"
    >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit Recipe</span>
                      </button>
                      <button
      type="button"
      onClick={() => onDeleteMenuItem(item.id)}
      aria-label={`Remove ${item.name} from menu`}
      className="text-[#8C8275] hover:text-red-600 cursor-pointer"
    >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div> : <div className="flex items-center gap-2">
                      <button
      type="button"
      onClick={() => handleSave(item.id)}
      className="inline-flex items-center gap-1 rounded-lg bg-[#1E1B18] px-2.5 py-1 text-xs font-bold text-[#FDE047] cursor-pointer"
    >
                        <Save className="h-3 w-3" aria-hidden="true" />
                        <span>Save</span>
                      </button>
                      <button
      type="button"
      onClick={() => setEditingId(null)}
      className="inline-flex items-center gap-1 rounded-lg border border-[#D8CFC2] bg-white px-2 py-1 text-xs font-semibold text-[#574E42] cursor-pointer"
    >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>}
                </div>

                {!isEditing ? <ul className="space-y-1 text-xs">
                    {item.recipe.map((req) => {
      const inv = invById.get(req.inventoryItemId);
      return <li
        key={req.inventoryItemId}
        className="flex items-center justify-between text-[#574E42]"
      >
                          <span>{inv?.name ?? req.inventoryItemId}</span>
                          <span className="font-mono tabular-nums font-bold text-[#1E1B18]">
                            {req.quantity} {inv?.unit ?? "units"}
                          </span>
                        </li>;
    })}
                  </ul> : <div className="space-y-2">
                    {draftRecipe.map((req, idx) => {
      const inv = invById.get(req.inventoryItemId);
      return <div key={`${req.inventoryItemId}-${idx}`} className="flex items-center gap-2">
                          <select
        aria-label="Recipe ingredient"
        value={req.inventoryItemId}
        onChange={(e) => setDraftRecipe(
          (prev) => prev.map(
            (r, i) => i === idx ? { ...r, inventoryItemId: e.target.value } : r
          )
        )}
        className="flex-1 rounded-lg border border-[#D8CFC2] bg-white px-2.5 py-1.5 text-xs text-[#1E1B18]"
      >
                            {inventory.map((stock) => <option key={stock.id} value={stock.id}>
                                {stock.name} ({stock.unit})
                              </option>)}
                          </select>
                          <input
        aria-label="Recipe quantity"
        type="number"
        step="0.01"
        min="0.01"
        value={req.quantity}
        onChange={(e) => setDraftRecipe(
          (prev) => prev.map(
            (r, i) => i === idx ? { ...r, quantity: Number.parseFloat(e.target.value) || 0 } : r
          )
        )}
        className="w-20 rounded-lg border border-[#D8CFC2] bg-white px-2 py-1.5 text-xs font-mono tabular-nums text-[#1E1B18]"
      />
                          <span className="text-[11px] font-mono text-[#786F63] w-10">
                            {inv?.unit ?? ""}
                          </span>
                          <button
        type="button"
        onClick={() => setDraftRecipe((prev) => prev.filter((_, i) => i !== idx))}
        aria-label="Remove recipe ingredient"
        className="text-red-600 hover:text-red-800 cursor-pointer"
      >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>;
    })}
                    <button
      type="button"
      onClick={() => setDraftRecipe((prev) => [
        ...prev,
        { inventoryItemId: inventory[0]?.id ?? "", quantity: 1 }
      ])}
      className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:text-[#1E1B18] mt-1 cursor-pointer"
    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Ingredient Row</span>
                    </button>
                  </div>}
              </div>
            </article>;
  })}
      </div>
    </div>;
}
export {
  MenuRecipesTab
};
