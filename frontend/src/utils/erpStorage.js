import { INITIAL_ERP_STATE } from "../data/erpSeedData.js";
const ERP_STORAGE_KEY = "biteflow_erp_v3";
function cloneInitialErp() {
  return structuredClone(INITIAL_ERP_STATE);
}
function loadErpState() {
  if (typeof window === "undefined") {
    return cloneInitialErp();
  }
  try {
    const raw = window.localStorage.getItem(ERP_STORAGE_KEY);
    if (!raw) return cloneInitialErp();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.planningMeta || !Array.isArray(parsed.requisitions) || !Array.isArray(parsed.purchaseOrders) || !Array.isArray(parsed.invoices) || !Array.isArray(parsed.productionOrders) || !Array.isArray(parsed.journalEntries)) {
      return cloneInitialErp();
    }
    return {
      ...cloneInitialErp(),
      ...parsed
    };
  } catch {
    return cloneInitialErp();
  }
}
function saveErpState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ERP_STORAGE_KEY, JSON.stringify(state));
  } catch {
  }
}
function resetErpState() {
  const fresh = cloneInitialErp();
  saveErpState(fresh);
  return fresh;
}
export {
  loadErpState,
  resetErpState,
  saveErpState
};
