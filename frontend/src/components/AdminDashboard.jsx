import { useState } from "react";
import {
  AlertCircle,
  Bell,
  Boxes,
  ClipboardList,
  Cpu,
  FileText,
  LayoutGrid,
  Loader2,
  LogOut,
  Mic,
  MicOff,
  Monitor,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Wallet,
  X
} from "lucide-react";
import { isLowStock } from "../utils/storeLogic";
import { useVoiceRecognition } from "../utils/voiceSpeech";
import { BrandLogo } from "./BrandLogo";
import { CommandDashboardTab } from "./admin/CommandDashboardTab";
import { LiveOrdersTab } from "./admin/LiveOrdersTab";
import { InventoryTab } from "./admin/InventoryTab";
import { PurchasingGRNTab } from "./admin/PurchasingGRNTab";
import { SuppliersHubTab } from "./admin/SuppliersHubTab";
import { MenuRecipesTab } from "./admin/MenuRecipesTab";
import { ProcurementApTab } from "./admin/ProcurementApTab";
import { ProductionMrpTab } from "./admin/ProductionMrpTab";
import { FinanceBiImportTab } from "./admin/FinanceBiImportTab";
function AdminDashboard({
  activeTab,
  onSelectTab,
  menu,
  orders,
  inventory,
  purchases,
  wastageLogs,
  suppliers,
  erp,
  adminUser,
  highlights,
  voiceUi,
  onToggleVoiceAudio,
  onDismissVoiceBanner,
  onChangeOrderStatus,
  onDeleteOrder,
  onTogglePaymentStatus,
  onDeleteSupplier,
  onUpdateRecipe,
  onUpdateMenuPrice,
  onDeleteMenuItem,
  onUpdateInventoryCost,
  onDeleteInventoryItem,
  onOpenModal,
  onRunVoiceCommand,
  onOpenLoginPortal,
  onResetDemoData,
  onCreatePr,
  onUpdatePr,
  onDeletePr,
  onApprovePr,
  onConvertPrToPo,
  onUpdatePo,
  onDeletePo,
  onReceivePoGrn,
  onCreateInvoice,
  onDeleteInvoice,
  onResolveInvoiceException,
  onRecordSupplierPayment,
  onGenerateMrpPrs,
  onCreateProductionOrder,
  onCompleteProductionOrder,
  onToggleBatchQuarantine,
  onAddExpense,
  onToggleEmployeeClock,
  onImportMaterialsCsv
}) {
  const [commandInput, setCommandInput] = useState("");
  const [ordersInitialView, setOrdersInitialView] = useState("table");
  const [financeInitialSubTab, setFinanceInitialSubTab] = useState("pnl-gl");
  const [activeNavId, setActiveNavId] = useState("dashboard");
  const { isListening, unsupportedMessage, startListening } = useVoiceRecognition((transcript) => {
    setCommandInput(transcript);
    onRunVoiceCommand(transcript);
  });
  const lowStockCount = inventory.filter((item) => isLowStock(item)).length;
  const nearExpiryCount = erp.batches.filter(
    (b) => b.qualityStatus === "Near Expiry" || b.qualityStatus === "Expired"
  ).length;
  const reorderAlertsCount = lowStockCount + nearExpiryCount;
  const totalAlertCount = lowStockCount + erp.invoices.filter((i) => i.matchStatus === "Exception").length;
  const handleCommandSubmit = (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    onRunVoiceCommand(commandInput.trim());
    setCommandInput("");
  };
  const handleSelectNav = (itemId) => {
    setActiveNavId(itemId);
    if (itemId === "dashboard") {
      onSelectTab("dashboard");
    } else if (itemId === "orders-table") {
      setOrdersInitialView("table");
      onSelectTab("orders");
    } else if (itemId === "kitchen-kds") {
      setOrdersInitialView("kds");
      onSelectTab("orders");
    } else if (itemId === "menu") {
      onSelectTab("menu");
    } else if (itemId === "production") {
      onSelectTab("production");
    } else if (itemId === "inventory") {
      onSelectTab("inventory");
    } else if (itemId === "procurement") {
      onSelectTab("procurement");
    } else if (itemId === "purchasing") {
      onSelectTab("purchasing");
    } else if (itemId === "suppliers") {
      onSelectTab("suppliers");
    } else if (itemId === "cash-expenses") {
      setFinanceInitialSubTab("pnl-gl");
      onSelectTab("finance");
    } else if (itemId === "staff-upload") {
      setFinanceInitialSubTab("staff-crm");
      onSelectTab("finance");
    }
  };
  const isNavItemActive = (itemId) => {
    if (itemId === "orders-table") return activeTab === "orders" && activeNavId !== "kitchen-kds";
    if (itemId === "kitchen-kds") return activeTab === "orders" && activeNavId === "kitchen-kds";
    if (itemId === "cash-expenses") return activeTab === "finance" && activeNavId !== "staff-upload";
    if (itemId === "staff-upload") return activeTab === "finance" && activeNavId === "staff-upload";
    return activeTab === itemId;
  };
  const navGroups = [
    {
      heading: "OVERVIEW",
      items: [
        { id: "dashboard", label: "Owner Dashboard", icon: LayoutGrid },
        { id: "orders-table", label: "Orders & Tables", icon: ClipboardList }
      ]
    },
    {
      heading: "KITCHEN & MENU",
      items: [
        { id: "kitchen-kds", label: "Kitchen Screen", icon: Monitor },
        { id: "menu", label: "Menu & Recipes", icon: UtensilsCrossed },
        { id: "production", label: "Daily Prep & MRP", icon: Cpu }
      ]
    },
    {
      heading: "STOCK & BUYING",
      items: [
        { id: "inventory", label: "Kitchen Stock", icon: Boxes },
        {
          id: "procurement",
          label: "Low Stock & Reorder",
          icon: RefreshCw,
          badge: reorderAlertsCount > 0 ? `${reorderAlertsCount} alert` : void 0
        },
        { id: "purchasing", label: "Receive & Buy Stock", icon: RefreshCw }
      ]
    },
    {
      heading: "MONEY & TEAM",
      items: [
        { id: "suppliers", label: "Suppliers & Bills", icon: FileText },
        { id: "cash-expenses", label: "Cash & Expenses", icon: Wallet },
        { id: "staff-upload", label: "Staff & Upload Data", icon: Users }
      ]
    }
  ];
  return <div className="min-h-[calc(100vh-44px)] bg-kitchen-doodle text-[#1E1B18] flex flex-col lg:flex-row">
      {
    /* Ultra-Faint Meal-Doodle Warm Fawn Left Sidebar matching reference image */
  }
      <aside className="w-full lg:w-[244px] shrink-0 bg-kitchen-doodle-sidebar border-b lg:border-b-0 lg:border-r border-[#E2D8C7] flex flex-col">
        {
    /* Brand Header */
  }
        <div className="px-5 py-4 lg:py-5 flex items-center justify-between">
          <BrandLogo compact />

          <button
    type="button"
    onClick={onResetDemoData}
    aria-label="Reset demo data"
    className="lg:hidden inline-flex items-center gap-1 rounded-lg bg-white/90 border border-[#DDD1B8] px-2.5 py-1.5 text-xs font-semibold text-[#574E42] cursor-pointer"
  >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {
    /* Grouped Owner-Friendly Sidebar Navigation */
  }
        <nav
    aria-label="Admin Management Navigation"
    className="flex lg:flex-col gap-1 lg:gap-3 px-3 pb-3 lg:px-3.5 lg:py-1 overflow-x-auto lg:overflow-visible flex-1"
  >
          {navGroups.map((group) => <div key={group.heading} className="flex lg:flex-col gap-0.5 shrink-0">
              <p className="hidden lg:block px-3 mb-0.5 text-[10px] font-bold tracking-wider text-[#7A6F5D]">
                {group.heading}
              </p>
              {group.items.map((item) => {
    const Icon = item.icon;
    const isActive = isNavItemActive(item.id);
    return <button
      key={item.id}
      type="button"
      aria-current={isActive ? "page" : void 0}
      onClick={() => handleSelectNav(item.id)}
      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${isActive ? "bg-[#DECFA9] text-[#1E1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]" : "text-[#4B4338] hover:bg-[#E4D8C1]/70 hover:text-[#1E1B18]"}`}
    >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
      className={`h-4 w-4 shrink-0 ${isActive ? "text-[#1E1B18]" : "text-[#6A5F4E]"}`}
      aria-hidden="true"
    />
                      <span>{item.label}</span>
                    </span>

                    {item.badge && <span className="rounded-full bg-white/90 border border-[#E7E0D5] px-2 py-0.5 font-mono tabular-nums text-[10px] font-bold text-[#1E1B18]">
                        {item.badge}
                      </span>}
                  </button>;
  })}
            </div>)}
        </nav>

        {
    /* Bottom Floating Pure White Admin User Card with Circular Portrait from Chat Image */
  }
        <div className="hidden lg:block p-3.5 space-y-2">
          <div className="rounded-2xl bg-white border border-[#E7E0D5] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-[0_6px_18px_rgba(62,48,20,0.06)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden border border-[#E2D8C7] bg-[#F5EFE2]">
                <img
    src="/assets/avatar-admin-user.webp"
    alt="Admin profile portrait"
    width={36}
    height={36}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover scale-115"
  />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#1E1B18] truncate leading-tight">
                  {adminUser?.name ?? "Sumaiya (Admin)"}
                </p>
                <p className="text-[11px] text-[#7A6F5D] truncate">
                  {adminUser?.role ?? "Owner & Admin"}
                </p>
              </div>
            </div>

            <button
    type="button"
    onClick={onOpenLoginPortal}
    title="Switch account / Login Portal"
    aria-label="Switch staff account"
    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EFE2] text-[#6A5F4E] hover:bg-[#EAE0CC] hover:text-[#1E1B18] transition-colors cursor-pointer"
  >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
    type="button"
    onClick={onResetDemoData}
    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DDD2BE] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#574E42] transition-colors hover:bg-white hover:text-[#1E1B18] cursor-pointer"
  >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {
    /* Right Column: Persistent Top Gemini Voice Command Bar + Main Canvas */
  }
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-11 z-30 bg-[#F7F4EF]/95 backdrop-blur-md border-b border-[#E7E0D5] px-4 sm:px-6 lg:px-7 py-3">
          <div className="max-w-[1220px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {
    /* Rounded Pill Gemini AI Voice / Command Bar */
  }
            <form
    onSubmit={handleCommandSubmit}
    className="flex-1 max-w-[560px] flex items-center gap-2 rounded-full bg-[#ECE6D9] border border-[#DDD4C1] pl-4 pr-1.5 py-1.5 focus-within:border-[#D99116] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#FDE047]/60 transition-all"
  >
              <Search className="h-4 w-4 text-[#786E5E] shrink-0" aria-hidden="true" />
              <input
    type="text"
    value={commandInput}
    onChange={(e) => setCommandInput(e.target.value)}
    aria-label="Ask AI or hold Mic to receive stock, call, or order"
    placeholder="Ask AI or hold Mic to receive stock, call, or order..."
    className="w-full bg-transparent text-xs sm:text-sm text-[#1E1B18] placeholder:text-[#786E5E] focus:outline-none"
  />
              <button
    type="button"
    onClick={onToggleVoiceAudio}
    title={voiceUi.audioEnabled ? "Mute Gemini voice audio" : "Enable Gemini voice audio"}
    aria-label={voiceUi.audioEnabled ? "Mute voice audio reply" : "Enable voice audio reply"}
    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/75 text-[#574E42] hover:bg-white transition-colors cursor-pointer shrink-0"
  >
                {voiceUi.audioEnabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
              <button
    type="button"
    onClick={startListening}
    aria-label={isListening ? "Stop voice listening" : "Start voice command"}
    className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 ${isListening ? "bg-red-600 text-white animate-low-stock-pulse" : "bg-[#E1D8C5] text-[#4B4338] hover:bg-[#FDE047] hover:text-[#1E1B18]"}`}
  >
                {isListening ? <MicOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Mic className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
              {commandInput.trim().length > 0 && <button
    type="submit"
    disabled={voiceUi.status === "thinking"}
    className="rounded-full bg-[#1E1B18] px-3 py-1 text-xs font-bold text-[#FDE047] hover:bg-[#332E29] transition-colors cursor-pointer shrink-0 disabled:opacity-60"
  >
                  {voiceUi.status === "thinking" ? "..." : "Ask"}
                </button>}
            </form>

            {
    /* Right Controls: Overlapping Real Photo Staff Avatars from Chat Image + Bell + Golden Alerts Pill */
  }
            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <div className="hidden md:flex items-center -space-x-2" aria-label="Active kitchen crew">
                <span className="h-8 w-8 rounded-full overflow-hidden border-2 border-[#F7F4EF] shadow-2xs bg-[#EFE9DF]">
                  <img
    src="/assets/avatar-crew-1.webp"
    alt="Kitchen Manager"
    width={32}
    height={32}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover scale-115"
  />
                </span>
                <span className="h-8 w-8 rounded-full overflow-hidden border-2 border-[#F7F4EF] shadow-2xs bg-[#EFE9DF]">
                  <img
    src="/assets/avatar-crew-2.webp"
    alt="Head Chef"
    width={32}
    height={32}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover scale-115"
  />
                </span>
                <span className="h-8 w-8 rounded-full overflow-hidden border-2 border-[#F7F4EF] shadow-2xs bg-[#EFE9DF]">
                  <img
    src="/assets/avatar-crew-3.webp"
    alt="Operations Lead"
    width={32}
    height={32}
    loading="eager"
    decoding="async"
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover scale-115"
  />
                </span>
              </div>

              <button
    type="button"
    onClick={() => handleSelectNav("inventory")}
    aria-label="View stock alerts in inventory"
    className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE9DC] border border-[#E2D8C4] text-[#4B4338] hover:bg-[#E5DCC9] hover:text-[#1E1B18] transition-colors cursor-pointer"
  >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {lowStockCount > 0 && <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#EFE9DC]" />}
              </button>

              <button
    type="button"
    onClick={() => onOpenModal("restock-supplier")}
    className="inline-flex items-center gap-1.5 rounded-full bg-[#E5C158] hover:bg-[#D9B140] border border-[#D4AE40] px-4 py-2 text-xs font-bold text-[#1E1B18] shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
  >
                <Bell className="h-3.5 w-3.5 fill-[#1E1B18] shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  {totalAlertCount} {totalAlertCount === 1 ? "Alert" : "Alerts"}
                </span>
              </button>
            </div>
          </div>

          {
    /* Live Microphone / Gemini Voice Agent Response Banner */
  }
          {(isListening || unsupportedMessage || voiceUi.status !== "idle") && <div className="max-w-[1220px] mt-2.5">
              {isListening && <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
                  Listening via browser microphone... speak your command for Chef BiteFlow Voice Agent.
                </div>}
              {unsupportedMessage && !isListening && <div className="rounded-xl bg-[#FEF9C3] border border-[#F59E0B]/40 px-3.5 py-2 text-xs text-[#92400E]">
                  {unsupportedMessage}
                </div>}
              {voiceUi.status !== "idle" && <div
    data-testid="gemini-voice-banner"
    className={`mt-1.5 rounded-xl border px-3.5 py-2.5 text-xs flex items-start justify-between gap-3 ${voiceUi.status === "error" ? "bg-red-50 border-red-200 text-red-800" : "bg-white border-[#E7E0D5] text-[#1E1B18] shadow-xs"}`}
  >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {voiceUi.status === "thinking" ? <Loader2 className="h-4 w-4 text-[#D99116] animate-spin shrink-0 mt-0.5" aria-hidden="true" /> : voiceUi.status === "error" ? <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" /> : <Sparkles className="h-4 w-4 text-[#D99116] shrink-0 mt-0.5" aria-hidden="true" />}
                    <div className="min-w-0">
                      <p className="font-bold">
                        {voiceUi.status === "thinking" ? `Chef BiteFlow AI is analyzing "${voiceUi.transcript}"...` : voiceUi.status === "error" ? "Voice Agent API Notice" : voiceUi.status === "speaking" ? "Chef BiteFlow Voice Agent \xB7 Speaking" : "Chef BiteFlow Voice Agent"}
                      </p>
                      {voiceUi.replyText && <p className="mt-0.5 text-[#4B4338] leading-snug">{voiceUi.replyText}</p>}
                      {voiceUi.error && <p className="mt-0.5 text-red-700 leading-snug">{voiceUi.error}</p>}
                    </div>
                  </div>
                  <button
    type="button"
    onClick={onDismissVoiceBanner}
    aria-label="Close voice assistant banner"
    className="text-[#786F63] hover:text-[#1E1B18] cursor-pointer shrink-0"
  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>}
            </div>}
        </header>

        {
    /* Main Content Canvas with Ultra-Faint Meal Doodle Backdrop */
  }
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-7 py-5 max-w-[1250px]">
          {activeTab === "dashboard" && <CommandDashboardTab
    menu={menu}
    orders={orders}
    inventory={inventory}
    purchases={purchases}
    suppliers={suppliers}
    erp={erp}
    onNavigateTab={onSelectTab}
    onOpenModal={onOpenModal}
    onRunVoiceCommand={onRunVoiceCommand}
    onTriggerChefAssistant={() => onRunVoiceCommand("Give me a quick kitchen stock, low-stock, and open order status briefing")}
  />}

          {activeTab === "orders" && <LiveOrdersTab
    orders={orders}
    initialViewMode={ordersInitialView}
    onChangeOrderStatus={onChangeOrderStatus}
    onDeleteOrder={onDeleteOrder}
    onOpenPosModal={() => onOpenModal("pos-order")}
  />}

          {activeTab === "inventory" && <InventoryTab
    inventory={inventory}
    suppliers={suppliers}
    wastageLogs={wastageLogs}
    highlights={highlights}
    onOpenReceiveModal={(id) => onOpenModal("receive-stock", id)}
    onOpenWastageModal={(id) => onOpenModal("log-wastage", id)}
    onOpenAddStockModal={() => onOpenModal("add-item")}
    onUpdateInventoryCost={onUpdateInventoryCost}
    onDeleteInventoryItem={onDeleteInventoryItem}
  />}

          {activeTab === "procurement" && <ProcurementApTab
    inventory={inventory}
    suppliers={suppliers}
    erp={erp}
    onOpenAddStockModal={() => onOpenModal("add-item")}
    onUpdateInventoryCost={onUpdateInventoryCost}
    onDeleteInventoryItem={onDeleteInventoryItem}
    onCreatePr={onCreatePr}
    onUpdatePr={onUpdatePr}
    onDeletePr={onDeletePr}
    onApprovePr={onApprovePr}
    onConvertPrToPo={onConvertPrToPo}
    onUpdatePo={onUpdatePo}
    onDeletePo={onDeletePo}
    onReceivePoGrn={onReceivePoGrn}
    onCreateInvoice={onCreateInvoice}
    onDeleteInvoice={onDeleteInvoice}
    onResolveInvoiceException={onResolveInvoiceException}
    onRecordSupplierPayment={onRecordSupplierPayment}
  />}

          {activeTab === "production" && <ProductionMrpTab
    menu={menu}
    inventory={inventory}
    suppliers={suppliers}
    erp={erp}
    onGenerateMrpPrs={onGenerateMrpPrs}
    onCreateProductionOrder={onCreateProductionOrder}
    onCompleteProductionOrder={onCompleteProductionOrder}
    onToggleBatchQuarantine={onToggleBatchQuarantine}
  />}

          {activeTab === "purchasing" && <PurchasingGRNTab
    purchases={purchases}
    onOpenReceiveModal={() => onOpenModal("receive-stock")}
    onTogglePaymentStatus={onTogglePaymentStatus}
  />}

          {activeTab === "suppliers" && <SuppliersHubTab
    suppliers={suppliers}
    inventory={inventory}
    onOpenAddSupplier={() => onOpenModal("add-supplier")}
    onDeleteSupplier={onDeleteSupplier}
  />}

          {activeTab === "menu" && <MenuRecipesTab
    menu={menu}
    inventory={inventory}
    onOpenAddMenuModal={() => onOpenModal("add-item")}
    onUpdateRecipe={onUpdateRecipe}
    onUpdateMenuPrice={onUpdateMenuPrice}
    onDeleteMenuItem={onDeleteMenuItem}
  />}

          {activeTab === "finance" && <FinanceBiImportTab
    orders={orders}
    menu={menu}
    inventory={inventory}
    erp={erp}
    initialSubTab={financeInitialSubTab}
    onAddExpense={onAddExpense}
    onToggleEmployeeClock={onToggleEmployeeClock}
    onImportMaterialsCsv={onImportMaterialsCsv}
  />}
        </main>
      </div>
    </div>;
}
export {
  AdminDashboard
};
