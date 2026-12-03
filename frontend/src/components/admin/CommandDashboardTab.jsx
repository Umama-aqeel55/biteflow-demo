import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  ChefHat,
  FileText,
  MoreHorizontal,
  Phone,
  Plus,
  ShoppingCart,
  Sparkles,
  Store,
  UserPlus,
  Zap
} from "lucide-react";
import { computeFinancialPnl } from "../../utils/erpLogic";
import {
  buildSupplierRestockWhatsAppUrl,
  buildTelHref,
  computeDashboardMetrics,
  formatPKR,
  formatStockQuantity,
  isLowStock
} from "../../utils/storeLogic";
import { FoodArtwork } from "../FoodArtwork";
const VOICE_CHIPS = [
  "Check low stock",
  "Receive 20 kg chicken",
  "Add 2 Zinger burgers POS order",
  "Open 3-way match invoices"
];
function MiniSparkline({ color, points }) {
  return <svg viewBox="0 0 88 28" className="h-7 w-20 shrink-0" aria-hidden="true">
      <polyline
    fill="none"
    stroke={color}
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    points={points}
  />
    </svg>;
}
function CommandDashboardTab({
  menu,
  orders,
  inventory,
  purchases,
  suppliers,
  erp,
  onNavigateTab,
  onOpenModal,
  onRunVoiceCommand,
  onTriggerChefAssistant
}) {
  const metrics = computeDashboardMetrics(orders, inventory, purchases);
  const pnl = computeFinancialPnl(orders, menu, inventory, erp);
  const recentOrders = orders.slice(0, 3);
  const criticalItems = inventory.filter((item) => isLowStock(item)).sort((a, b) => a.currentStock / a.reorderLevel - b.currentStock / b.reorderLevel);
  const nearExpiryCount = erp.batches.filter(
    (b) => b.qualityStatus === "Near Expiry" || b.qualityStatus === "Expired"
  ).length;
  const attentionTotal = metrics.lowStockCount + nearExpiryCount;
  const matchExceptions = erp.invoices.filter((i) => i.matchStatus === "Exception").length;
  const storageLocsCount = new Set(
    Object.values(erp.planningMeta).map((m) => m.storageLocation)
  ).size;
  const profitMarginPct = pnl.totalRevenuePkr > 0 ? Math.max(1, Math.round(pnl.grossProfitPkr / pnl.totalRevenuePkr * 100)) : 34;
  const getSupplier = (item) => suppliers.find((s) => s.id === item.supplierId);
  const formatOwnerOrderStatus = (status) => {
    if (status === "Preparing") return "Cooking";
    if (status === "Out for Delivery") return "On the Way";
    return status;
  };
  return <div className="space-y-5 animate-tab-enter">
      {
    /* Compact Voice Chips Bar */
  }
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6A5F4E]">
          <Sparkles className="h-3.5 w-3.5 text-[#D99116]" aria-hidden="true" />
          <span>Voice Commands:</span>
        </span>
        {VOICE_CHIPS.map((chip) => <button
    key={chip}
    type="button"
    onClick={() => onRunVoiceCommand(chip)}
    className="rounded-full bg-white/95 border border-[#E7E0D5] px-3 py-1 text-xs font-semibold text-[#3B3630] shadow-2xs transition-all hover:border-[#D99116] hover:bg-[#FEF9C3] cursor-pointer whitespace-nowrap"
  >
            &ldquo;{chip}&rdquo;
          </button>)}
      </div>

      {
    /* Upper Split Layout matching reference image 1:1 (Left 7 cols: 4 Quick Actions + 4 KPIs | Right 5 cols: Live Restaurant Sync + Grounded Pop-Out 3D Chef) */
  }
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch pt-3">
        {
    /* Left 7 cols */
  }
        <div className="xl:col-span-7 flex flex-col gap-4">
          {
    /* 4 Pastel Quick-Action Cards matching reference image */
  }
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <button
    type="button"
    onClick={() => onOpenModal("pos-order")}
    className="group relative flex flex-col justify-between rounded-2xl border border-[#F2C7B5] bg-gradient-to-br from-[#FFF8F5] via-[#FFF0E8] to-[#FFE2D4] p-4 text-left shadow-[0_6px_18px_rgba(62,48,20,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
  >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDE4D6] text-[#DF6522]">
                  <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FCE0D2] text-[#B45309]">
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-[15px] font-bold text-[#1E1B18] leading-snug">
                  New Counter
                  <br />
                  Order
                </p>
              </div>
            </button>

            <button
    type="button"
    onClick={() => onOpenModal("receive-stock")}
    className="group relative flex flex-col justify-between rounded-2xl border border-[#EBD294] bg-gradient-to-br from-[#FFFDF5] via-[#FEF8DE] to-[#FDEEC1] p-4 text-left shadow-[0_6px_18px_rgba(62,48,20,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
  >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAE8B4] text-[#B47309]">
                  <Boxes className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-[15px] font-bold text-[#1E1B18] leading-snug">
                  Add Received
                  <br />
                  Stock
                </p>
              </div>
            </button>

            <button
    type="button"
    onClick={() => onOpenModal("restock-supplier")}
    className="group relative flex flex-col justify-between rounded-2xl border border-[#AEE4C9] bg-gradient-to-br from-[#F4FDF9] via-[#E5FAEF] to-[#CFF6E3] p-4 text-left shadow-[0_6px_18px_rgba(62,48,20,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
  >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8F3DD] text-[#059669]">
                  <UserPlus className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="rounded-lg bg-[#C7F2DC] px-2 py-0.5 text-[11px] font-bold text-[#047857]">
                  AI
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-[15px] font-bold text-[#1E1B18] leading-snug">
                  Order Low
                  <br />
                  Stock
                </p>
              </div>
            </button>

            <button
    type="button"
    onClick={() => onNavigateTab("production")}
    className="group relative flex flex-col justify-between rounded-2xl border border-[#CBB8F6] bg-gradient-to-br from-[#FAF8FF] via-[#F2ECFE] to-[#E6DCFD] p-4 text-left shadow-[0_6px_18px_rgba(62,48,20,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
  >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E2D6FC] text-[#6D28D9]">
                  <FileText className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4">
                <p className="font-display text-[15px] font-bold text-[#1E1B18] leading-snug">
                  Daily Prep
                  <br />
                  Batch
                </p>
              </div>
            </button>
          </div>

          {
    /* 4 KPI Sparkline Cards (2x2 Grid) matching reference image */
  }
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
            {
    /* 1) Today's Sales & Profit */
  }
            <div className="rounded-2xl bg-white border border-[#E7E0D5] p-4 shadow-[0_6px_18px_rgba(62,48,20,0.05)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-[#3B3630]">
                  1) Today&apos;s Sales &amp; Profit
                </p>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p
    data-testid="kpi-today-sales"
    className="font-mono tabular-nums text-[22px] font-extrabold text-[#1E1B18] leading-none"
  >
                      {formatPKR(metrics.todayRevenuePkr)}
                    </p>
                    <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold text-[#15803D]">
                      +12.4%
                    </span>
                  </div>
                  <p className="text-xs text-[#7A6F5D] mt-1.5">
                    {profitMarginPct}% Gross Profit · {metrics.activeOrdersCount} active
                  </p>
                </div>
                <MiniSparkline color="#16A34A" points="4,22 20,16 34,19 52,11 68,14 84,5" />
              </div>
            </div>

            {
    /* 2) Total Kitchen Stock */
  }
            <div className="rounded-2xl bg-white border border-[#E7E0D5] p-4 shadow-[0_6px_18px_rgba(62,48,20,0.05)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-[#3B3630]">2) Total Kitchen Stock</p>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                  Live
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <p
    data-testid="kpi-stock-units"
    className="font-mono tabular-nums text-[22px] font-extrabold text-[#1E1B18] leading-none"
  >
                      {formatPKR(pnl.inventoryValuePkr)}
                    </p>
                    <span className="text-xs font-semibold text-[#574E42]">Value</span>
                  </div>
                  <p className="text-xs text-[#7A6F5D] mt-1.5">
                    {storageLocsCount} Storage Locs · {metrics.totalStockUnits} units
                  </p>
                </div>
                <MiniSparkline color="#D99116" points="4,22 22,18 38,14 54,16 70,9 84,11" />
              </div>
            </div>

            {
    /* 3) Low & Expiring Items */
  }
            <div className="rounded-2xl bg-[#FEF5D4] border border-[#E8CB7D] p-4 shadow-[0_6px_18px_rgba(62,48,20,0.05)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-[#3B3630]">3) Low &amp; Expiring Items</p>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBE5A4] text-[#B45309]">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p
    data-testid="kpi-low-stock-count"
    className="font-mono tabular-nums text-[24px] font-extrabold text-[#9A3412] leading-none"
  >
                      {attentionTotal}
                    </p>
                    <span className="rounded-full bg-[#FDE2E1] px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C]">
                      Need Attention
                    </span>
                  </div>
                  <p className="text-xs text-[#785E33] mt-1.5">
                    {metrics.lowStockCount} Needs Restock | {nearExpiryCount} Expiring
                  </p>
                </div>
                <MiniSparkline color="#C2410C" points="4,22 22,15 36,19 54,13 70,17 84,7" />
              </div>
            </div>

            {
    /* 4) Unpaid Supplier Bills */
  }
            <button
    type="button"
    onClick={() => onNavigateTab("procurement")}
    className="rounded-2xl bg-white border border-[#E7E0D5] hover:border-[#D99116] p-4 text-left shadow-[0_6px_18px_rgba(62,48,20,0.05)] flex flex-col justify-between transition-colors cursor-pointer"
  >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-[#3B3630]">4) Unpaid Supplier Bills</p>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <p
    data-testid="kpi-purchasing-total"
    className="font-mono tabular-nums text-[22px] font-extrabold text-[#1E1B18] leading-none"
  >
                      {formatPKR(pnl.accountsPayablePkr)}
                    </p>
                    <span className="text-xs font-bold text-[#9A3412]">Due</span>
                  </div>
                  <p className="text-xs text-[#7A6F5D] mt-1.5">
                    {purchases.length} GRN logs ·{" "}
                    <span className={matchExceptions > 0 ? "font-bold text-[#B91C1C]" : ""}>
                      {matchExceptions} Unmatched
                    </span>
                  </p>
                </div>
                <MiniSparkline color="#B91C1C" points="4,23 22,20 38,16 56,18 72,11 84,5" />
              </div>
            </button>
          </div>
        </div>

        {
    /* Right 5 cols: Live Restaurant Sync Hero Card + Grounded Pop-Out 3D Chef Mascot matching reference image */
  }
        <div className="relative xl:col-span-5 overflow-visible flex flex-col">
          {
    /* Unboxed Transparent PNG 3D Male Chef anchored flush to bottom-0 -right-4, spanning full card height and rising ~26px past the top border */
  }
          <button
    type="button"
    onClick={onTriggerChefAssistant}
    data-testid="popout-chef-mascot"
    title="Ask Chef BiteFlow AI Voice Assistant"
    aria-label="Ask Chef BiteFlow AI Voice Assistant for live kitchen status"
    className="hidden sm:flex items-end group absolute bottom-0 -right-3 z-20 h-[calc(100%+28px)] p-0 bg-transparent border-0 cursor-pointer transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
  >
            <img
    src="/assets/male-chef-mascot-transparent.webp?v=2"
    alt="Full-body Chef BiteFlow 3D Male AI Guide standing in chef shoes beside Live Restaurant Sync"
    width={397}
    height={760}
    loading="eager"
    decoding="sync"
    fetchPriority="high"
    referrerPolicy="no-referrer"
    className="h-full w-auto max-w-none object-contain object-bottom select-none"
    style={{
      filter: "drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 2px #ffffff) drop-shadow(0 12px 22px rgba(30,27,24,0.22))"
    }}
  />
          </button>

          {
    /* Inner rounded card with clean overflow-hidden so the grounded Pop-Out Chef overlaps both top-right & bottom-right smoothly */
  }
          <div className="flex-1 rounded-2xl bg-white border border-[#E7E0D5] shadow-[0_8px_24px_rgba(62,48,20,0.07)] overflow-hidden flex flex-col">
            {
    /* Clean Text-Free High-Tech Kitchen & Gourmet Burger Image */
  }
            <div className="relative flex-1 min-h-[290px] bg-[#1A1A1A] overflow-hidden p-4 flex flex-col justify-between">
              <img
    src="/assets/live-kitchen-sync-bg.webp"
    alt="Live BiteFlow Burgers kitchen sync view with gourmet burger on pass"
    width={522}
    height={235}
    loading="eager"
    decoding="async"
    fetchPriority="high"
    referrerPolicy="no-referrer"
    className="absolute inset-0 h-full w-full object-cover object-center"
  />
              {
    /* Subtle top & bottom gradient scrim for crisp HTML badges */
  }
              <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/45"
  />

              {
    /* Top Glass Badge */
  }
              <div className="relative z-10 flex items-center justify-between gap-2 pr-36">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E1B18]/75 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
                  <Store className="h-3.5 w-3.5 text-[#FDE047]" aria-hidden="true" />
                  <span>Live Restaurant Sync</span>
                </span>
              </div>

              {
    /* Bottom Floating Status Pill on left side */
  }
              <div className="relative z-10 flex flex-wrap items-center gap-2 pr-36">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E1B18]/80 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#86EFAC]">
                  <span className="h-2 w-2 rounded-full bg-[#25D366]" aria-hidden="true" />
                  <span>Storefront &amp; ERP Live</span>
                </span>
              </div>
            </div>

            {
    /* Warm Stone-Beige Two-Column Footer Strip */
  }
            <div className="grid grid-cols-2 divide-x divide-[#DDD2BC] bg-[#EFE9DF] px-4 py-3.5 pr-4 sm:pr-24">
              <div className="pr-3 flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DFD1B2] text-[#785A28]">
                  <ChefHat className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6A5F4E]">Kitchen Sync</p>
                  <p className="text-xs font-bold text-[#1E1B18] truncate">High-Tech Fast-Sync</p>
                </div>
              </div>
              <div className="pl-3 flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D8E7DC] text-[#166534]">
                  <Boxes className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6A5F4E]">Supplier</p>
                  <p className="text-xs font-bold text-[#1E1B18] truncate">
                    {metrics.lowStockItems[0]?.name ?? "All Stock Healthy"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {
    /* Bottom Split View matching reference image (Live Orders | Low Stock — Order Now) */
  }
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {
    /* Left: Live Orders */
  }
        <section className="xl:col-span-6 rounded-2xl bg-white border border-[#E7E0D5] shadow-[0_8px_24px_rgba(62,48,20,0.06)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-display text-base font-bold text-[#1E1B18]">Live Orders</h2>
            <button
    type="button"
    onClick={() => onNavigateTab("orders")}
    aria-label="View all live orders"
    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#6A5F4E] hover:bg-[#F5EFE2] hover:text-[#1E1B18] transition-colors cursor-pointer"
  >
              <span>All Orders</span>
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5">
            <div className="grid grid-cols-12 items-center rounded-lg bg-[#F4EFE4] px-3.5 py-2 text-[11px] font-semibold text-[#6A5F4E]">
              <span className="col-span-5">Order Items</span>
              <span className="col-span-3">Status</span>
              <span className="col-span-4 text-right">Menu Items</span>
            </div>
          </div>

          <div className="divide-y divide-[#F1EBE0] px-5 pb-2">
            {recentOrders.map((order) => {
    const firstItem = order.items[0];
    const totalQty = order.items.reduce((acc, i) => acc + i.quantity, 0);
    return <div
      key={order.id}
      className="grid grid-cols-12 items-center gap-2 py-3.5 hover:bg-[#FAF7F0] transition-colors rounded-lg px-2"
    >
                  <div className="col-span-5 min-w-0">
                    <p className="text-sm font-bold text-[#1E1B18] truncate">
                      <span className="font-mono text-[#785A28] mr-1.5">{totalQty}x</span>
                      {firstItem?.name ?? "Order"}
                    </p>
                    <p className="text-[11px] text-[#7A6F5D] truncate mt-0.5">
                      {order.orderNumber} · {order.customerName} · {formatPKR(order.totalPkr)}
                    </p>
                  </div>

                  <div className="col-span-3">
                    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap ${order.status === "Delivered" ? "bg-[#DCFCE7] text-[#15803D]" : order.status === "Out for Delivery" ? "bg-[#E5DFD2] text-[#4B4338]" : order.status === "Preparing" ? "bg-[#FDE6A8] text-[#854D0E]" : "bg-[#FEF3C7] text-[#92400E]"}`}
    >
                      {formatOwnerOrderStatus(order.status)}
                    </span>
                  </div>

                  <div className="col-span-4 flex items-center justify-end gap-1.5">
                    {order.items.slice(0, 3).map((item, idx) => <div
      key={`${order.id}-${item.menuItemId}-${idx}`}
      className="h-10 w-10 rounded-lg overflow-hidden border border-[#E7DEC9] bg-[#FAF6EC] shrink-0"
    >
                        <FoodArtwork variant={item.artwork} className="h-full w-full" />
                      </div>)}
                  </div>
                </div>;
  })}
          </div>
        </section>

        {
    /* Right: Low Stock — Order Now */
  }
        <section className="xl:col-span-6 rounded-2xl bg-white border border-[#E7E0D5] shadow-[0_8px_24px_rgba(62,48,20,0.06)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-display text-base font-bold text-[#1E1B18]">
              Low Stock &mdash; Order Now
            </h2>
            <button
    type="button"
    onClick={() => onNavigateTab("inventory")}
    aria-label="Open inventory screen"
    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#6A5F4E] hover:bg-[#F5EFE2] hover:text-[#1E1B18] transition-colors cursor-pointer"
  >
              <span>Inventory</span>
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5">
            <div className="grid grid-cols-12 items-center rounded-lg bg-[#F4EFE4] px-3.5 py-2 text-[11px] font-semibold text-[#6A5F4E]">
              <span className="col-span-6">Alert</span>
              <span className="col-span-6 text-right">Actions</span>
            </div>
          </div>

          <div className="p-4 space-y-2.5">
            {criticalItems.length === 0 ? <div className="px-4 py-8 text-center">
                <p className="text-sm font-bold text-[#15803D]">
                  All Kitchen Raw Materials Healthy
                </p>
                <p className="text-xs text-[#7A6F5D] mt-1">
                  Every SKU is above its minimum reorder level.
                </p>
              </div> : criticalItems.slice(0, 4).map((item, index) => {
    const supplier = getSupplier(item) ?? {
      id: item.supplierId,
      name: item.supplierName,
      category: "Meat & Poultry",
      contactPerson: "Dispatch Desk",
      phoneNumber: "+923008421900",
      whatsappNumber: "+923008421900",
      leadTime: "Same day"
    };
    const phone = supplier.phoneNumber;
    const waUrl = buildSupplierRestockWhatsAppUrl(item, supplier);
    const isTopAlert = index === 0;
    return <div
      key={item.id}
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl px-3.5 py-3 transition-colors ${isTopAlert ? "bg-[#FCE8C5]/85 border-l-[3px] border-[#D9822B]" : "bg-[#FAF7F0] border border-[#EFE7D5]"}`}
    >
                    <div className="flex items-center gap-3 min-w-0">
                      <AlertTriangle
      className="h-4.5 w-4.5 shrink-0 text-[#C9851E] animate-low-stock-pulse"
      aria-hidden="true"
    />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E1B18] truncate">{item.name}</p>
                        <p className="text-xs text-[#6A5F4E]">
                          <span className="font-mono font-bold text-[#B91C1C]">
                            ({formatStockQuantity(item.currentStock, item.unit)} left)
                          </span>{" "}
                          · {item.supplierName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
      href={buildTelHref(phone)}
      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
    >
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Call</span>
                      </a>
                      <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1EBE5D] whitespace-nowrap"
    >
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>;
  })}
          </div>
        </section>
      </div>
    </div>;
}
export {
  CommandDashboardTab
};
