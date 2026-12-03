import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { loadBiteFlowState, resetBiteFlowState, saveBiteFlowState } from "./utils/storage";
import { loadErpState, resetErpState, saveErpState } from "./utils/erpStorage";
import {
  addInventoryItemRecord,
  addMenuItemRecord,
  addSupplierRecord,
  createCustomerOrder,
  createPosOrder,
  formatStockQuantity,
  isLowStock,
  logInventoryWastage,
  recordPurchaseAndRestock,
  transitionOrderStatus
} from "./utils/storeLogic";
import {
  calculateMovingWeightedAverageCost,
  evaluateThreeWayMatch,
  updatePurchaseOrderRecord,
  updatePurchaseRequisitionRecord
} from "./utils/erpLogic";
import { TopModeSwitcher } from "./components/TopModeSwitcher";
import { CustomerWebsite } from "./components/CustomerWebsite";
import { LoginPortal } from "./components/LoginPortal";
import { requestVoiceCommand, requestVoiceTts } from "./services/voiceApi";
import { CartDrawer } from "./components/CartDrawer";
import { AdminDashboard } from "./components/AdminDashboard";
import { HybridModals } from "./components/admin/HybridModals";
const VALID_TABS = [
  "dashboard",
  "orders",
  "inventory",
  "purchasing",
  "procurement",
  "production",
  "finance",
  "suppliers",
  "menu"
];
const VALID_MODALS = [
  "pos-order",
  "receive-stock",
  "restock-supplier",
  "add-item",
  "add-supplier",
  "log-wastage"
];
function readViewFromPathname() {
  if (typeof window === "undefined") return "customer";
  if (window.location.pathname.startsWith("/admin")) return "admin";
  if (window.location.pathname.startsWith("/login")) return "login";
  return "customer";
}
function App() {
  const [state, setState] = useState(() => loadBiteFlowState());
  const [erp, setErp] = useState(() => loadErpState());
  const [activeView, setActiveView] = useState(() => readViewFromPathname());
  const [adminTab, setAdminTab] = useState("dashboard");
  const [fulfillmentType, setFulfillmentType] = useState("Delivery");
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [modalPrefill, setModalPrefill] = useState(null);
  const [highlights, setHighlights] = useState({});
  const [toast, setToast] = useState(null);
  const [voiceUi, setVoiceUi] = useState({
    status: "idle",
    audioEnabled: true
  });
  const audioRef = useRef(null);
  useEffect(() => {
    saveBiteFlowState(state);
  }, [state]);
  useEffect(() => {
    saveErpState(erp);
  }, [erp]);
  useEffect(() => {
    const handlePopState = () => {
      setActiveView(readViewFromPathname());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  const showToast = (tone, title, detail, actionLabel, onAction) => {
    const id = Date.now();
    setToast({ id, tone, title, detail, actionLabel, onAction });
    window.setTimeout(() => {
      setToast((current) => current?.id === id ? null : current);
    }, 6500);
  };
  const handleSwitchView = (nextView) => {
    setActiveView(nextView);
    const targetPath = nextView === "admin" ? "/admin" : nextView === "login" ? "/login" : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleLoginSuccess = (profile) => {
    setState((prev) => ({ ...prev, adminUser: profile }));
    setAdminTab("dashboard");
    handleSwitchView("admin");
    showToast(
      "emerald",
      `Welcome back, ${profile.name}!`,
      `Signed in as ${profile.role} \xB7 BiteFlow Enterprise ERP ready.`
    );
  };
  const handleAddToCart = (menuItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.menuItemId === menuItem.id);
      if (existing) {
        return prev.map(
          (item) => item.menuItemId === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          menuItemId: menuItem.id,
          name: menuItem.name,
          pricePkr: menuItem.pricePkr,
          quantity: 1,
          artwork: menuItem.artwork
        }
      ];
    });
  };
  const handleUpdateCartQuantity = (menuItemId, delta) => {
    setCart(
      (prev) => prev.map(
        (item) => item.menuItemId === menuItemId ? { ...item, quantity: item.quantity + delta } : item
      ).filter((item) => item.quantity > 0)
    );
  };
  const handleRemoveCartItem = (menuItemId) => {
    setCart((prev) => prev.filter((item) => item.menuItemId !== menuItemId));
  };
  const handlePlaceWebsiteOrder = (form) => {
    const newOrder = createCustomerOrder(state.orders, cart, form, fulfillmentType);
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders]
    }));
    setErp((prev) => {
      const existing = prev.customers.find((c) => c.phone === form.whatsappNumber);
      const earnedPts = Math.floor(newOrder.totalPkr / 50);
      if (existing) {
        return {
          ...prev,
          customers: prev.customers.map(
            (c) => c.id === existing.id ? {
              ...c,
              ordersCount: c.ordersCount + 1,
              totalSpentPkr: c.totalSpentPkr + newOrder.totalPkr,
              loyaltyPoints: c.loyaltyPoints + earnedPts,
              lastOrderDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
            } : c
          )
        };
      }
      return {
        ...prev,
        customers: [
          {
            id: `crm-${Date.now()}`,
            name: form.customerName,
            phone: form.whatsappNumber,
            ordersCount: 1,
            totalSpentPkr: newOrder.totalPkr,
            loyaltyPoints: earnedPts,
            tier: "Bronze",
            lastOrderDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
          },
          ...prev.customers
        ]
      };
    });
    setCart([]);
    return newOrder;
  };
  const handleOpenModal = (modal, itemId) => {
    setModalPrefill(
      itemId ? {
        modal,
        rawTranscript: "",
        inventoryItemId: itemId,
        summary: ""
      } : null
    );
    setActiveModal(modal);
  };
  const playGeminiTtsReply = async (text) => {
    if (!voiceUi.audioEnabled || !text.trim()) return;
    try {
      setVoiceUi((prev) => ({ ...prev, status: "speaking" }));
      const ttsJson = await requestVoiceTts(text);
      if (!ttsJson) {
        setVoiceUi((prev) => ({ ...prev, status: "done" }));
        return;
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(`data:${ttsJson.mimeType || "audio/wav"};base64,${ttsJson.audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => setVoiceUi((prev) => ({ ...prev, status: "done" }));
      audio.onerror = () => setVoiceUi((prev) => ({ ...prev, status: "done" }));
      await audio.play().catch(() => {
        setVoiceUi((prev) => ({ ...prev, status: "done" }));
      });
    } catch {
      setVoiceUi((prev) => ({ ...prev, status: "done" }));
    }
  };
  const handleRunVoiceCommand = async (transcript) => {
    const clean = transcript.trim();
    if (!clean) return;
    setVoiceUi((prev) => ({
      ...prev,
      status: "thinking",
      transcript: clean,
      replyText: void 0,
      error: void 0
    }));
    try {
      const data = await requestVoiceCommand(clean, {
        inventory: state.inventory.map((i) => ({
          id: i.id,
          name: i.name,
          currentStock: i.currentStock,
          unit: i.unit,
          reorderLevel: i.reorderLevel,
          supplierName: i.supplierName
        })),
        menu: state.menu.map((m) => ({
          id: m.id,
          name: m.name,
          pricePkr: m.pricePkr
        })),
        activeOrdersCount: state.orders.filter((o) => o.status !== "Delivered").length,
        lowStockCount: state.inventory.filter((i) => isLowStock(i)).length,
        openPrCount: erp.requisitions.filter(
          (r) => r.status === "Pending Approval" || r.status === "Approved"
        ).length,
        invoiceExceptionsCount: erp.invoices.filter((i) => i.matchStatus === "Exception").length
      });
      setVoiceUi((prev) => ({
        ...prev,
        status: "done",
        replyText: data.replyText,
        model: data.model
      }));
      if (data.actionType === "open_modal" && data.modal && VALID_MODALS.includes(data.modal)) {
        const modalKey = data.modal;
        setModalPrefill({
          modal: modalKey,
          rawTranscript: clean,
          inventoryItemId: data.inventoryItemId,
          menuItemId: data.menuItemId,
          quantity: data.quantity,
          itemName: data.itemName,
          summary: data.replyText
        });
        setActiveModal(modalKey);
      } else if (data.actionType === "navigate_tab" && data.tab && VALID_TABS.includes(data.tab)) {
        setAdminTab(data.tab);
      } else if (data.actionType === "run_mrp") {
        setAdminTab("production");
      }
      void playGeminiTtsReply(data.replyText);
    } catch (err) {
      setVoiceUi((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : "Unable to reach Gemini Voice Agent API."
      }));
    }
  };
  const handleCreatePosOrder = (input) => {
    const posOrder = createPosOrder(state.orders, input);
    setState((prev) => ({
      ...prev,
      orders: [posOrder, ...prev.orders]
    }));
    showToast(
      "emerald",
      `POS Order #${posOrder.orderNumber} Sent`,
      `${input.source} order logged for ${posOrder.customerName}. Mark Delivered to deduct recipe stock.`
    );
  };
  const handleChangeOrderStatus = (orderId, nextStatus) => {
    const result = transitionOrderStatus(
      state.orders,
      state.inventory,
      state.menu,
      orderId,
      nextStatus
    );
    setState((prev) => ({
      ...prev,
      orders: result.orders,
      inventory: result.inventory
    }));
    if (result.deductedItems.length > 0) {
      const now = Date.now();
      const nextHighlights = {};
      for (const d of result.deductedItems) {
        nextHighlights[d.id] = { itemId: d.id, direction: "down", timestamp: now };
      }
      setHighlights((prev) => ({ ...prev, ...nextHighlights }));
      const newlyLow = result.deductedItems.filter((d) => d.becameLowStock || d.becameOutOfStock);
      const lowItem = newlyLow[0] ?? result.deductedItems.find((d) => {
        const match = result.inventory.find((i) => i.id === d.id);
        return match ? isLowStock(match) : false;
      });
      if (lowItem) {
        showToast(
          "alert",
          `Alerts: ${lowItem.name} dropped to ${formatStockQuantity(lowItem.newStock, lowItem.unit)}`,
          "Tap for AI Supplier Auto-Order or WhatsApp restock dispatch.",
          "Open Auto-Restock",
          () => handleOpenModal("restock-supplier", lowItem.id)
        );
      } else {
        const summary = result.deductedItems.map((d) => `-${d.amount} ${d.unit} ${d.name}`).join(", ");
        showToast("emerald", "Recipe Ingredients Auto-Deducted", summary);
      }
    }
  };
  const handleRecordPurchase = (input) => {
    const existingItem = state.inventory.find((i) => i.id === input.inventoryItemId);
    const result = recordPurchaseAndRestock(state.purchases, state.inventory, input);
    if (!result.purchaseRecord) return;
    setState((prev) => ({
      ...prev,
      purchases: result.purchases,
      inventory: result.inventory
    }));
    if (existingItem) {
      const incomingUnitCost = input.totalCostPkr / Math.max(1, input.quantityReceived);
      setErp((prev) => {
        const meta = prev.planningMeta[existingItem.id];
        const nextMwac = calculateMovingWeightedAverageCost(
          existingItem.currentStock,
          meta?.avgUnitCostPkr ?? existingItem.unitCostEstimatePkr,
          input.quantityReceived,
          incomingUnitCost
        );
        const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        return {
          ...prev,
          planningMeta: {
            ...prev.planningMeta,
            [existingItem.id]: {
              ...meta ?? {
                inventoryItemId: existingItem.id,
                avgDailyConsumption: 5,
                planningLeadTimeDays: 2,
                safetyStock: Math.round(existingItem.reorderLevel * 0.4),
                reservedStock: 0,
                blockedStock: 0,
                moq: existingItem.reorderQuantity,
                storageLocation: "Main Store",
                avgUnitCostPkr: existingItem.unitCostEstimatePkr,
                onTimeDeliveryPct: 95
              },
              avgUnitCostPkr: nextMwac
            }
          },
          batches: [
            {
              id: `bat-${Date.now()}`,
              batchNumber: `BCH-${existingItem.sku.replace("RM-", "")}-${Date.now().toString().slice(-3)}`,
              inventoryItemId: existingItem.id,
              materialName: existingItem.name,
              supplierName: input.supplierName,
              grnNumber: result.purchaseRecord.grnNumber,
              quantity: input.quantityReceived,
              remainingQuantity: input.quantityReceived,
              unit: existingItem.unit,
              storageLocation: meta?.storageLocation ?? "Main Store",
              receivedDate: today,
              expiryDate: "2026-12-20",
              qualityStatus: "Active"
            },
            ...prev.batches
          ],
          journalEntries: [
            {
              id: `je-${Date.now()}`,
              entryNumber: `JE-${Date.now().toString().slice(-6)}`,
              date: today,
              reference: result.purchaseRecord.grnNumber,
              description: `Stock Receipt (GRN) \u2014 ${existingItem.name} (${input.supplierName})`,
              debitAccount: "1200 \xB7 Kitchen Inventory",
              creditAccount: input.paymentStatus === "Paid" ? "1010 \xB7 Cash Drawer" : "2100 \xB7 Accounts Payable",
              amountPkr: input.totalCostPkr
            },
            ...prev.journalEntries
          ]
        };
      });
    }
    setHighlights((prev) => ({
      ...prev,
      [result.purchaseRecord.inventoryItemId]: {
        itemId: result.purchaseRecord.inventoryItemId,
        direction: "up",
        timestamp: Date.now()
      }
    }));
    showToast(
      "emerald",
      result.recoveredFromLowStock ? `${result.purchaseRecord.grnNumber} \xB7 Back In Stock` : `${result.purchaseRecord.grnNumber} Logged`,
      `Added +${result.purchaseRecord.quantityReceived} ${result.purchaseRecord.unit} of ${result.purchaseRecord.inventoryItemName} & updated MWAC.`
    );
  };
  const handleCreatePr = (inventoryItemId, quantity, priority, customUnitCostPkr) => {
    const item = state.inventory.find((i) => i.id === inventoryItemId);
    if (!item) return;
    const defaultCost = erp.planningMeta[item.id]?.avgUnitCostPkr ?? item.unitCostEstimatePkr;
    const unitCost = customUnitCostPkr !== void 0 && Number.isFinite(customUnitCostPkr) && customUnitCostPkr > 0 ? Math.round(customUnitCostPkr) : defaultCost;
    const newPr = {
      id: `pr-${Date.now()}`,
      prNumber: `PR-${Date.now().toString().slice(-6)}`,
      inventoryItemId: item.id,
      materialName: item.name,
      quantity: Math.max(1, quantity),
      unit: item.unit,
      estimatedUnitCostPkr: unitCost,
      estimatedTotalPkr: Math.round(Math.max(1, quantity) * unitCost),
      preferredSupplierId: item.supplierId,
      preferredSupplierName: item.supplierName,
      source: "Manual",
      priority,
      requiredDate: "2026-11-29",
      status: "Pending Approval",
      requestedBy: state.adminUser?.name ?? "Sumaiya (Admin)",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    setErp((prev) => ({ ...prev, requisitions: [newPr, ...prev.requisitions] }));
    showToast(
      "emerald",
      `${newPr.prNumber} Created`,
      `${newPr.quantity} ${item.unit} ${item.name} @ PKR ${unitCost.toLocaleString()} queued for approval.`
    );
  };
  const handleUpdatePr = (prId, updates) => {
    setErp((prev) => ({
      ...prev,
      requisitions: prev.requisitions.map(
        (r) => r.id === prId ? updatePurchaseRequisitionRecord(r, updates) : r
      )
    }));
  };
  const handleDeletePr = (prId) => {
    const target = erp.requisitions.find((r) => r.id === prId);
    setErp((prev) => ({
      ...prev,
      requisitions: prev.requisitions.filter((r) => r.id !== prId)
    }));
    if (target) {
      showToast("alert", `${target.prNumber} Deleted`, `Removed ${target.materialName} requisition from queue.`);
    }
  };
  const handleUpdatePo = (poId, updates) => {
    setErp((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map(
        (po) => po.id === poId ? updatePurchaseOrderRecord(po, updates) : po
      )
    }));
  };
  const handleDeletePo = (poId) => {
    const target = erp.purchaseOrders.find((p) => p.id === poId);
    setErp((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.filter((p) => p.id !== poId)
    }));
    if (target) {
      showToast("alert", `${target.poNumber} Deleted`, `Removed Purchase Order for ${target.materialName}.`);
    }
  };
  const handleDeleteInvoice = (invoiceId) => {
    const target = erp.invoices.find((i) => i.id === invoiceId);
    setErp((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((i) => i.id !== invoiceId)
    }));
    if (target) {
      showToast("alert", `${target.invoiceNumber} Deleted`, `Removed invoice from 3-Way Match queue.`);
    }
  };
  const handleApprovePr = (prId) => {
    setErp((prev) => ({
      ...prev,
      requisitions: prev.requisitions.map(
        (r) => r.id === prId ? { ...r, status: "Approved" } : r
      )
    }));
    showToast("emerald", "Purchase Requisition Approved", "Ready to convert into an official Supplier Purchase Order.");
  };
  const handleConvertPrToPo = (prId) => {
    const pr = erp.requisitions.find((r) => r.id === prId);
    if (!pr) return;
    const newPo = {
      id: `po-${Date.now()}`,
      poNumber: `PO-${Date.now().toString().slice(-6)}`,
      linkedPrNumber: pr.prNumber,
      supplierId: pr.preferredSupplierId,
      supplierName: pr.preferredSupplierName,
      inventoryItemId: pr.inventoryItemId,
      materialName: pr.materialName,
      orderedQuantity: pr.quantity,
      receivedQuantity: 0,
      unit: pr.unit,
      unitPricePkr: pr.estimatedUnitCostPkr,
      totalPkr: pr.estimatedTotalPkr,
      dispatchDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      expectedDeliveryDate: pr.requiredDate,
      paymentTerms: "Net 7 Days",
      status: "Sent",
      createdBy: state.adminUser?.name ?? "Ahmed Raza"
    };
    setErp((prev) => ({
      ...prev,
      requisitions: prev.requisitions.map(
        (r) => r.id === prId ? { ...r, status: "Converted to PO" } : r
      ),
      purchaseOrders: [newPo, ...prev.purchaseOrders]
    }));
    showToast("emerald", `${newPo.poNumber} Dispatched`, `Converted ${pr.prNumber} for ${newPo.supplierName}.`);
  };
  const handleReceivePoGrn = (poId, _receiveQty, acceptedQty, unitCostPkr) => {
    const po = erp.purchaseOrders.find((p) => p.id === poId);
    if (!po || acceptedQty <= 0) return;
    handleRecordPurchase({
      inventoryItemId: po.inventoryItemId,
      quantityReceived: acceptedQty,
      totalCostPkr: Math.round(acceptedQty * unitCostPkr),
      supplierName: po.supplierName,
      paymentStatus: "Credit"
    });
    setErp((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((p) => {
        if (p.id !== poId) return p;
        const nextRec = Number((p.receivedQuantity + acceptedQty).toFixed(2));
        return {
          ...p,
          receivedQuantity: nextRec,
          status: nextRec >= p.orderedQuantity ? "Fully Received" : "Partially Received"
        };
      })
    }));
  };
  const handleCreateInvoice = (input) => {
    const po = erp.purchaseOrders.find((p) => p.id === input.poId);
    if (!po) return;
    const match = evaluateThreeWayMatch({
      poQuantity: po.orderedQuantity,
      poUnitPricePkr: po.unitPricePkr,
      grnAcceptedQuantity: po.receivedQuantity,
      invoiceQuantity: input.invoiceQuantity,
      invoiceUnitPricePkr: input.invoiceUnitPricePkr
    });
    const subtotal = Math.round(input.invoiceQuantity * input.invoiceUnitPricePkr);
    const totalPayable = subtotal + input.taxPkr;
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const newInv = {
      id: `inv-doc-${Date.now()}`,
      invoiceNumber: input.invoiceNumber,
      supplierId: po.supplierId,
      supplierName: po.supplierName,
      linkedPoNumber: po.poNumber,
      linkedGrnNumber: `GRN-${Date.now().toString().slice(-6)}`,
      materialName: po.materialName,
      poQuantity: po.orderedQuantity,
      grnAcceptedQuantity: po.receivedQuantity,
      invoiceQuantity: input.invoiceQuantity,
      unit: po.unit,
      poUnitPricePkr: po.unitPricePkr,
      invoiceUnitPricePkr: input.invoiceUnitPricePkr,
      subtotalPkr: subtotal,
      taxPkr: input.taxPkr,
      totalPayablePkr: totalPayable,
      paidAmountPkr: 0,
      invoiceDate: today,
      dueDate: input.dueDate,
      matchStatus: match.matchStatus,
      exceptionReason: match.exceptionReason,
      status: match.matchStatus === "Matched" ? "Approved" : "Exception"
    };
    setErp((prev) => ({ ...prev, invoices: [newInv, ...prev.invoices] }));
    showToast(
      match.matchStatus === "Matched" ? "emerald" : "alert",
      `3-Way Match: ${match.matchStatus} (${newInv.invoiceNumber})`,
      match.exceptionReason ?? "PO, GRN Accepted, and Invoice matched cleanly."
    );
  };
  const handleResolveInvoiceException = (invoiceId) => {
    setErp((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const correctedSub = Math.round(inv.grnAcceptedQuantity * inv.poUnitPricePkr);
        return {
          ...inv,
          invoiceQuantity: inv.grnAcceptedQuantity,
          invoiceUnitPricePkr: inv.poUnitPricePkr,
          subtotalPkr: correctedSub,
          totalPayablePkr: correctedSub + inv.taxPkr,
          matchStatus: "Matched",
          exceptionReason: void 0,
          status: "Approved"
        };
      })
    }));
    showToast("emerald", "3-Way Match Exception Resolved", "Invoice adjusted to GRN Accepted quantity and approved for AP payment.");
  };
  const handleRecordSupplierPayment = (input) => {
    const inv = erp.invoices.find((i) => i.id === input.invoiceId);
    if (!inv) return;
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const payNumber = `PAY-${Date.now().toString().slice(-6)}`;
    setErp((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => {
        if (i.id !== input.invoiceId) return i;
        const nextPaid = Math.min(i.totalPayablePkr, i.paidAmountPkr + input.amountPkr);
        return {
          ...i,
          paidAmountPkr: nextPaid,
          status: nextPaid >= i.totalPayablePkr ? "Fully Paid" : "Partially Paid"
        };
      }),
      payments: [
        {
          id: `pay-${Date.now()}`,
          paymentNumber: payNumber,
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber,
          supplierName: inv.supplierName,
          amountPkr: input.amountPkr,
          method: input.method,
          account: input.account,
          reference: input.reference,
          paymentDate: today,
          recordedBy: state.adminUser?.name ?? "Ahmed Raza"
        },
        ...prev.payments
      ],
      journalEntries: [
        {
          id: `je-${Date.now()}`,
          entryNumber: `JE-${Date.now().toString().slice(-6)}`,
          date: today,
          reference: payNumber,
          description: `Supplier AP Settlement \u2014 ${inv.supplierName} (${inv.invoiceNumber})`,
          debitAccount: "2100 \xB7 Accounts Payable",
          creditAccount: input.account === "Cash Drawer" ? "1010 \xB7 Cash Drawer" : "1020 \xB7 Meezan Bank Main",
          amountPkr: input.amountPkr
        },
        ...prev.journalEntries
      ]
    }));
    showToast("emerald", `${payNumber} Posted`, `Paid PKR ${input.amountPkr.toLocaleString()} toward ${inv.invoiceNumber}.`);
  };
  const handleGenerateMrpPrs = (rows) => {
    const newPrs = [];
    rows.forEach((row, idx) => {
      const item = state.inventory.find((i) => i.id === row.inventoryItemId);
      if (!item || row.quantity <= 0) return;
      const unitCost = erp.planningMeta[item.id]?.avgUnitCostPkr ?? item.unitCostEstimatePkr;
      newPrs.push({
        id: `pr-mrp-${Date.now()}-${idx}`,
        prNumber: `PR-M${(Date.now() + idx).toString().slice(-5)}`,
        inventoryItemId: item.id,
        materialName: item.name,
        quantity: row.quantity,
        unit: item.unit,
        estimatedUnitCostPkr: unitCost,
        estimatedTotalPkr: Math.round(row.quantity * unitCost),
        preferredSupplierId: item.supplierId,
        preferredSupplierName: item.supplierName,
        source: "MRP",
        priority: "Urgent",
        requiredDate: "2026-11-28",
        status: "Pending Approval",
        requestedBy: "MRP Planning Engine",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    });
    if (newPrs.length === 0) return;
    setErp((prev) => ({ ...prev, requisitions: [...newPrs, ...prev.requisitions] }));
    setAdminTab("procurement");
    showToast(
      "emerald",
      `${newPrs.length} MRP Requisitions Generated`,
      "Switched to Procurement & AP so you can approve and issue Purchase Orders."
    );
  };
  const handleCreateProductionOrder = (input) => {
    const ing = state.inventory.find((i) => i.id === input.ingredientId);
    const unitCost = ing && (erp.planningMeta[ing.id]?.avgUnitCostPkr ?? ing.unitCostEstimatePkr) || 500;
    const plannedCost = Math.round(input.plannedIngredientQty * unitCost);
    const orderNum = `PROD-${Date.now().toString().slice(-6)}`;
    setErp((prev) => ({
      ...prev,
      productionOrders: [
        {
          id: `prod-${Date.now()}`,
          orderNumber: orderNum,
          finishedProductName: input.finishedProductName,
          productType: "Semi-Finished Good",
          bomVersion: "v2.2",
          plannedQuantity: input.plannedQuantity,
          acceptedQuantity: 0,
          rejectedQuantity: 0,
          unit: "units",
          assignedEmployee: input.assignedEmployee,
          storageLocation: "Kitchen",
          plannedMaterialCostPkr: plannedCost,
          actualMaterialCostPkr: plannedCost,
          status: "Materials Reserved",
          scheduledDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
          ingredientId: input.ingredientId,
          plannedIngredientQty: input.plannedIngredientQty,
          actualIngredientQty: input.plannedIngredientQty
        },
        ...prev.productionOrders
      ]
    }));
    showToast("emerald", `${orderNum} Scheduled`, `${input.finishedProductName} assigned to ${input.assignedEmployee}.`);
  };
  const handleCompleteProductionOrder = (orderId, acceptedQuantity, rejectedQuantity, actualIngredientQty, varianceReason) => {
    const prod = erp.productionOrders.find((p) => p.id === orderId);
    if (!prod) return;
    const ing = state.inventory.find((i) => i.id === prod.ingredientId);
    const unitCost = ing && (erp.planningMeta[ing.id]?.avgUnitCostPkr ?? ing.unitCostEstimatePkr) || 500;
    const actualCost = Math.round(actualIngredientQty * unitCost);
    if (ing) {
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map(
          (i) => i.id === ing.id ? {
            ...i,
            currentStock: Number(Math.max(0, i.currentStock - actualIngredientQty).toFixed(2)),
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          } : i
        )
      }));
    }
    setErp((prev) => ({
      ...prev,
      productionOrders: prev.productionOrders.map(
        (p) => p.id === orderId ? {
          ...p,
          acceptedQuantity,
          rejectedQuantity,
          actualIngredientQty,
          actualMaterialCostPkr: actualCost,
          varianceReason,
          status: "Completed"
        } : p
      )
    }));
    showToast(
      "emerald",
      `${prod.orderNumber} Completed & Backflushed`,
      `Accepted ${acceptedQuantity}, Rejected ${rejectedQuantity} \xB7 Deducted ${actualIngredientQty} ${ing?.unit ?? "units"} from stock.`
    );
  };
  const handleToggleBatchQuarantine = (batchId) => {
    setErp((prev) => ({
      ...prev,
      batches: prev.batches.map(
        (b) => b.id === batchId ? { ...b, qualityStatus: b.qualityStatus === "Quarantined" ? "Active" : "Quarantined" } : b
      )
    }));
  };
  const handleAddExpense = (input) => {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const expNum = `EXP-${Date.now().toString().slice(-6)}`;
    setErp((prev) => ({
      ...prev,
      expenses: [
        {
          id: `exp-${Date.now()}`,
          expenseNumber: expNum,
          category: input.category,
          vendor: input.vendor,
          amountPkr: input.amountPkr,
          paymentMethod: input.paymentMethod,
          date: today,
          status: "Approved",
          notes: input.notes
        },
        ...prev.expenses
      ],
      journalEntries: [
        {
          id: `je-${Date.now()}`,
          entryNumber: `JE-${Date.now().toString().slice(-6)}`,
          date: today,
          reference: expNum,
          description: `${input.category} Expense \u2014 ${input.vendor}`,
          debitAccount: `5200 \xB7 ${input.category} Expense`,
          creditAccount: input.paymentMethod === "Cash" ? "1010 \xB7 Cash Drawer" : "1020 \xB7 Meezan Bank Main",
          amountPkr: input.amountPkr
        },
        ...prev.journalEntries
      ]
    }));
    showToast("emerald", `${expNum} Recorded`, `Posted PKR ${input.amountPkr.toLocaleString()} to P&L & General Ledger.`);
  };
  const handleToggleEmployeeClock = (employeeId) => {
    setErp((prev) => ({
      ...prev,
      employees: prev.employees.map(
        (e) => e.id === employeeId ? {
          ...e,
          status: e.status === "Clocked In" ? "Clocked Out" : "Clocked In",
          clockInTime: e.status === "Clocked In" ? void 0 : (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        } : e
      )
    }));
  };
  const handleImportMaterialsCsv = (filename, rows, duplicatePolicy) => {
    const defaultSup = state.suppliers[0];
    let importedCount = 0;
    setState((prev) => {
      const nextInv = [...prev.inventory];
      for (const row of rows) {
        const sku = (row.sku || "").trim();
        const name = (row.name || "").trim();
        const stock = Number(row.stock) || 0;
        const unitRaw = (row.unit || "kg").trim().toLowerCase();
        const unit = ["kg", "pcs", "bottles", "cans"].includes(unitRaw) ? unitRaw : "kg";
        const reorderLevel = Number(row.reorderLevel) || 10;
        const unitCost = Number(row.unitCost) || 350;
        const existingIdx = nextInv.findIndex(
          (i) => i.sku.toLowerCase() === sku.toLowerCase()
        );
        if (existingIdx >= 0) {
          if (duplicatePolicy === "Update") {
            nextInv[existingIdx] = {
              ...nextInv[existingIdx],
              name,
              currentStock: stock,
              reorderLevel,
              unitCostEstimatePkr: unitCost,
              lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
            };
            importedCount++;
          }
          continue;
        }
        nextInv.push({
          id: `inv-csv-${Date.now()}-${importedCount}`,
          sku,
          name,
          currentStock: stock,
          unit,
          reorderLevel,
          reorderQuantity: Math.max(15, reorderLevel * 2),
          supplierId: defaultSup?.id ?? "sup-drygoods",
          supplierName: defaultSup?.name ?? "Ravi Fine Flour & Dry Mills",
          unitCostEstimatePkr: unitCost,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
        importedCount++;
      }
      return { ...prev, inventory: nextInv };
    });
    setErp((prev) => ({
      ...prev,
      importHistory: [
        {
          id: `imp-${Date.now()}`,
          importNumber: `IMP-${Date.now().toString().slice(-6)}`,
          filename,
          importType: "Materials",
          totalRows: rows.length,
          successfulRows: rows.length,
          failedRows: 0,
          duplicatePolicy,
          uploadedAt: (/* @__PURE__ */ new Date()).toISOString(),
          uploadedBy: state.adminUser?.name ?? "Ahmed Raza"
        },
        ...prev.importHistory
      ]
    }));
    showToast("emerald", "CSV Bulk Import Complete", `Synced ${rows.length} raw material SKU(s) into Kitchen Inventory.`);
  };
  const handleTogglePaymentStatus = (purchaseId) => {
    setState((prev) => ({
      ...prev,
      purchases: prev.purchases.map(
        (p) => p.id === purchaseId ? { ...p, paymentStatus: p.paymentStatus === "Paid" ? "Credit" : "Paid" } : p
      )
    }));
  };
  const handleLogWastage = (inventoryItemId, quantityLost, reason) => {
    const result = logInventoryWastage(
      state.inventory,
      state.wastageLogs,
      inventoryItemId,
      quantityLost,
      reason
    );
    if (!result.updatedItem) return;
    setState((prev) => ({
      ...prev,
      inventory: result.inventory,
      wastageLogs: result.wastageLogs
    }));
    setHighlights((prev) => ({
      ...prev,
      [result.updatedItem.id]: {
        itemId: result.updatedItem.id,
        direction: "down",
        timestamp: Date.now()
      }
    }));
    if (result.becameOutOfStock) {
      showToast(
        "alert",
        `Out of Stock: ${result.updatedItem.name} hit 0 ${result.updatedItem.unit}`,
        "Linked menu items on the Customer Website are now automatically paused.",
        "Restock Now",
        () => handleOpenModal("restock-supplier", result.updatedItem.id)
      );
    } else {
      showToast(
        "alert",
        `Alerts: ${result.updatedItem.name} dropped to ${formatStockQuantity(result.updatedItem.currentStock, result.updatedItem.unit)}`,
        `Wastage logged (${reason}). Tap for AI Supplier Auto-Order.`,
        "Open Auto-Restock",
        () => handleOpenModal("restock-supplier", result.updatedItem.id)
      );
    }
  };
  const handleAddMenuItem = (input) => {
    setState((prev) => ({
      ...prev,
      menu: addMenuItemRecord(prev.menu, input, prev.inventory)
    }));
    showToast(
      "emerald",
      "New Dish Published",
      `"${input.name}" is now live on the BiteFlow Customer Website.`
    );
  };
  const handleAddInventoryItem = (input) => {
    setState((prev) => ({
      ...prev,
      inventory: addInventoryItemRecord(prev.inventory, prev.suppliers, input)
    }));
    showToast(
      "emerald",
      "Raw Material SKU Added",
      `${input.sku} \xB7 ${input.name} added to Kitchen Inventory.`
    );
  };
  const handleUpdateInventoryCost = (inventoryItemId, nextUnitCostPkr) => {
    const safeCost = Math.max(1, Math.round(nextUnitCostPkr));
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map(
        (i) => i.id === inventoryItemId ? { ...i, unitCostEstimatePkr: safeCost, lastUpdated: (/* @__PURE__ */ new Date()).toISOString() } : i
      )
    }));
    setErp((prev) => {
      const existing = prev.planningMeta[inventoryItemId];
      if (!existing) return prev;
      return {
        ...prev,
        planningMeta: {
          ...prev.planningMeta,
          [inventoryItemId]: { ...existing, avgUnitCostPkr: safeCost }
        }
      };
    });
  };
  const handleDeleteInventoryItem = (inventoryItemId) => {
    const target = state.inventory.find((i) => i.id === inventoryItemId);
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.id !== inventoryItemId),
      menu: prev.menu.map((m) => ({
        ...m,
        recipe: m.recipe.filter((r) => r.inventoryItemId !== inventoryItemId)
      }))
    }));
    if (target) {
      showToast("alert", "Raw Material Deleted", `Removed ${target.name} (${target.sku}) from Kitchen Inventory.`);
    }
  };
  const handleUpdateMenuPrice = (menuItemId, nextPricePkr) => {
    const safePrice = Math.max(10, Math.round(nextPricePkr));
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => m.id === menuItemId ? { ...m, pricePkr: safePrice } : m)
    }));
  };
  const handleDeleteOrder = (orderId) => {
    const target = state.orders.find((o) => o.id === orderId);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId)
    }));
    if (target) {
      showToast("alert", `Order #${target.orderNumber} Deleted`, `Removed order for ${target.customerName}.`);
    }
  };
  const handleUpdateRecipe = (menuItemId, nextRecipe) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => m.id === menuItemId ? { ...m, recipe: nextRecipe } : m)
    }));
    showToast("emerald", "Recipe Updated", "Auto-deduction quantities saved for future deliveries.");
  };
  const handleDeleteMenuItem = (menuItemId) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== menuItemId)
    }));
  };
  const handleAddSupplier = (input) => {
    setState((prev) => ({
      ...prev,
      suppliers: addSupplierRecord(prev.suppliers, input)
    }));
    showToast(
      "emerald",
      "Supplier Added to Hub",
      `${input.name} is ready for 1-click Call & WhatsApp dispatch.`
    );
  };
  const handleDeleteSupplier = (supplierId) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.filter((s) => s.id !== supplierId)
    }));
  };
  const handleResetDemoData = () => {
    const fresh = resetBiteFlowState();
    const freshErp = resetErpState();
    setState(fresh);
    setErp(freshErp);
    setCart([]);
    setHighlights({});
    setActiveModal(null);
    setVoiceUi((prev) => ({ ...prev, status: "idle", replyText: void 0, error: void 0 }));
    showToast(
      "emerald",
      "Demo Data Restored",
      "Orders, kitchen raw stock, P2P, MRP, GL, and menu reset cleanly."
    );
  };
  const lowStockCount = state.inventory.filter((item) => isLowStock(item)).length;
  const pendingOrdersCount = state.orders.filter((o) => o.status === "Pending").length;
  const matchExceptionsCount = erp.invoices.filter((i) => i.matchStatus === "Exception").length;
  return <div className="min-h-screen bg-[#F7F4EF] text-[#1E1B18]">
      <TopModeSwitcher
    activeView={activeView}
    onSwitchView={handleSwitchView}
    alertCount={lowStockCount + pendingOrdersCount + matchExceptionsCount}
  />

      {activeView === "customer" && <CustomerWebsite
    menu={state.menu}
    inventory={state.inventory}
    cart={cart}
    fulfillmentType={fulfillmentType}
    onChangeFulfillment={setFulfillmentType}
    onAddToCart={handleAddToCart}
    onUpdateCartQuantity={handleUpdateCartQuantity}
    onOpenCart={() => setIsCartOpen(true)}
  />}

      {activeView === "login" && <LoginPortal onLoginSuccess={handleLoginSuccess} />}

      {activeView === "admin" && <AdminDashboard
    activeTab={adminTab}
    onSelectTab={setAdminTab}
    menu={state.menu}
    orders={state.orders}
    inventory={state.inventory}
    purchases={state.purchases}
    wastageLogs={state.wastageLogs}
    suppliers={state.suppliers}
    erp={erp}
    adminUser={state.adminUser}
    highlights={highlights}
    voiceUi={voiceUi}
    onToggleVoiceAudio={() => setVoiceUi((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }))}
    onDismissVoiceBanner={() => setVoiceUi((prev) => ({ ...prev, status: "idle", replyText: void 0, error: void 0 }))}
    onChangeOrderStatus={handleChangeOrderStatus}
    onDeleteOrder={handleDeleteOrder}
    onTogglePaymentStatus={handleTogglePaymentStatus}
    onDeleteSupplier={handleDeleteSupplier}
    onUpdateRecipe={handleUpdateRecipe}
    onUpdateMenuPrice={handleUpdateMenuPrice}
    onDeleteMenuItem={handleDeleteMenuItem}
    onUpdateInventoryCost={handleUpdateInventoryCost}
    onDeleteInventoryItem={handleDeleteInventoryItem}
    onOpenModal={handleOpenModal}
    onRunVoiceCommand={handleRunVoiceCommand}
    onOpenLoginPortal={() => handleSwitchView("login")}
    onResetDemoData={handleResetDemoData}
    onCreatePr={handleCreatePr}
    onUpdatePr={handleUpdatePr}
    onDeletePr={handleDeletePr}
    onApprovePr={handleApprovePr}
    onConvertPrToPo={handleConvertPrToPo}
    onUpdatePo={handleUpdatePo}
    onDeletePo={handleDeletePo}
    onReceivePoGrn={handleReceivePoGrn}
    onCreateInvoice={handleCreateInvoice}
    onDeleteInvoice={handleDeleteInvoice}
    onResolveInvoiceException={handleResolveInvoiceException}
    onRecordSupplierPayment={handleRecordSupplierPayment}
    onGenerateMrpPrs={handleGenerateMrpPrs}
    onCreateProductionOrder={handleCreateProductionOrder}
    onCompleteProductionOrder={handleCompleteProductionOrder}
    onToggleBatchQuarantine={handleToggleBatchQuarantine}
    onAddExpense={handleAddExpense}
    onToggleEmployeeClock={handleToggleEmployeeClock}
    onImportMaterialsCsv={handleImportMaterialsCsv}
  />}

      <CartDrawer
    isOpen={isCartOpen}
    cart={cart}
    fulfillmentType={fulfillmentType}
    onChangeFulfillment={setFulfillmentType}
    onClose={() => setIsCartOpen(false)}
    onUpdateQuantity={handleUpdateCartQuantity}
    onRemoveItem={handleRemoveCartItem}
    onPlaceOrder={handlePlaceWebsiteOrder}
    onViewAdminOrders={() => {
      setAdminTab("orders");
      handleSwitchView("admin");
    }}
  />

      <HybridModals
    activeModal={activeModal}
    prefill={modalPrefill}
    menu={state.menu}
    inventory={state.inventory}
    suppliers={state.suppliers}
    onClose={() => {
      setActiveModal(null);
      setModalPrefill(null);
    }}
    onCreatePosOrder={handleCreatePosOrder}
    onRecordPurchase={handleRecordPurchase}
    onLogWastage={handleLogWastage}
    onAddMenuItem={handleAddMenuItem}
    onAddInventoryItem={handleAddInventoryItem}
    onAddSupplier={handleAddSupplier}
    onSwitchModal={(nextModal, nextPrefill) => {
      setModalPrefill(nextPrefill ?? null);
      setActiveModal(nextModal);
    }}
    onVoicePhraseInsideModal={handleRunVoiceCommand}
  />

      {
    /* Bottom-Right Floating Toast Notifications */
  }
      {toast && <div
    role="status"
    aria-live="polite"
    className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border px-4 py-3.5 shadow-xl animate-toast-in flex items-start gap-3 ${toast.tone === "alert" ? "bg-[#FEF9C3] border-[#F59E0B]/60 text-[#1E1B18]" : "bg-white border-[#25D366]/50 text-[#14532D]"}`}
  >
          {toast.tone === "alert" ? <AlertTriangle className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" /> : <CheckCircle2 className="h-5 w-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-snug">{toast.title}</p>
            <p className="text-xs mt-0.5 opacity-85 leading-snug">{toast.detail}</p>
            {toast.actionLabel && toast.onAction && <button
    type="button"
    onClick={() => {
      toast.onAction?.();
      setToast(null);
    }}
    className="mt-2 inline-flex items-center rounded-lg bg-[#1E1B18] px-2.5 py-1 text-[11px] font-bold text-[#FDE047] hover:bg-[#332E29] cursor-pointer"
  >
                {toast.actionLabel}
              </button>}
          </div>
          <button
    type="button"
    onClick={() => setToast(null)}
    aria-label="Dismiss notification"
    className="text-current opacity-60 hover:opacity-100 cursor-pointer"
  >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>}
    </div>;
}
export {
  App as default
};
