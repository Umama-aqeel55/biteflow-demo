import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  ShoppingBag
} from "lucide-react";
import {
  buildCustomerOrderWhatsAppMessage,
  buildCustomerOrderWhatsAppUrl,
  calculateCartSubtotal,
  calculateDeliveryFee,
  calculateOrderTotal,
  formatPKR,
  validateCheckoutForm
} from "../utils/storeLogic";
import { RESTAURANT_WHATSAPP_NUMBER } from "../data/seedData";
const INITIAL_FORM = {
  customerName: "",
  deliveryAddress: "",
  whatsappNumber: ""
};
function CartDrawer({
  isOpen,
  cart,
  fulfillmentType,
  onChangeFulfillment,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onViewAdminOrders
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  const subtotal = calculateCartSubtotal(cart);
  const deliveryFee = calculateDeliveryFee(subtotal, fulfillmentType);
  const grandTotal = calculateOrderTotal(cart, fulfillmentType);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const validationErrors = validateCheckoutForm(form, fulfillmentType);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    const order = onPlaceOrder(form);
    setPlacedOrder(order);
    setForm(INITIAL_FORM);
  };
  const handleClose = () => {
    setPlacedOrder(null);
    setErrors({});
    onClose();
  };
  const whatsappUrl = placedOrder ? buildCustomerOrderWhatsAppUrl(placedOrder, RESTAURANT_WHATSAPP_NUMBER) : "";
  const whatsappPreview = placedOrder ? buildCustomerOrderWhatsAppMessage(placedOrder) : "";
  return <div
    className="fixed inset-0 z-50 flex justify-end"
    role="dialog"
    aria-modal="true"
    aria-label="Bucket Cart and WhatsApp Checkout"
  >
      <div
    className="fixed inset-0 bg-[#1E1B18]/45 backdrop-blur-[2px] transition-opacity duration-200"
    onClick={handleClose}
  />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-[#F7F4EF] shadow-2xl border-l border-[#E7E0D5]">
        {
    /* Header */
  }
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E7E0D5]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1E1B18]">
              {placedOrder ? "Order Confirmed!" : "Your BiteFlow Bucket"}
            </h2>
            <p className="text-xs text-[#6B6359] mt-0.5">
              {placedOrder ? `#${placedOrder.orderNumber} \xB7 Synced live into Admin Orders` : `${fulfillmentType} \xB7 Instant WhatsApp Checkout`}
            </p>
          </div>
          <button
    type="button"
    onClick={handleClose}
    aria-label="Close bucket drawer"
    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#574E42] hover:bg-[#EFE9DF] hover:text-[#1E1B18] cursor-pointer"
  >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {
    /* Body */
  }
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {placedOrder ? <div className="space-y-5 animate-tab-enter">
              <div className="rounded-2xl bg-[#ECFDF5] border border-[#25D366]/40 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#14532D]">
                    Order #{placedOrder.orderNumber} Placed — Pending
                  </p>
                  <p className="text-xs text-[#166534] mt-1 leading-relaxed">
                    Synced straight into BiteFlow Admin Live Orders. Tap the green WhatsApp button below to send your pre-filled order message.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#E7E0D5] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-[#6B6359]">
                  <span>Customer</span>
                  <span className="font-semibold text-[#1E1B18]">{placedOrder.customerName}</span>
                </div>
                <div className="flex justify-between text-[#6B6359]">
                  <span>Phone</span>
                  <span className="font-mono tabular-nums text-[#1E1B18]">{placedOrder.whatsappNumber}</span>
                </div>
                <div className="flex justify-between gap-4 text-[#6B6359]">
                  <span className="shrink-0">{placedOrder.fulfillmentType}</span>
                  <span className="text-right text-[#1E1B18]">{placedOrder.deliveryAddress}</span>
                </div>
                <div className="pt-2.5 border-t border-[#F3EEE6] space-y-1.5 text-sm">
                  {placedOrder.items.map((item) => <div key={item.menuItemId} className="flex items-center justify-between">
                      <span className="text-[#1E1B18]">
                        <span className="font-mono tabular-nums text-[#B45309] font-bold mr-1.5">
                          {item.quantity}×
                        </span>
                        {item.name}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#1E1B18]">
                        {formatPKR(item.pricePkr * item.quantity)}
                      </span>
                    </div>)}
                </div>
                <div className="pt-2.5 border-t border-[#E7E0D5] flex items-center justify-between text-sm font-bold text-[#1E1B18]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums text-base text-[#1E1B18]">
                    {formatPKR(placedOrder.totalPkr)}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#EFE9DF]/70 border border-[#E7E0D5] p-4">
                <p className="text-xs font-bold text-[#574E42] mb-2">Pre-Filled WhatsApp Preview</p>
                <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[#3B3630] bg-white rounded-xl p-3 border border-[#E7E0D5] max-h-44 overflow-y-auto">
                  {whatsappPreview}
                </pre>
              </div>

              <div className="space-y-2.5">
                <a
    href={whatsappUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1EBE5D]"
  >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Open WhatsApp Confirmation</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>

                <button
    type="button"
    onClick={() => {
      handleClose();
      onViewAdminOrders();
    }}
    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8CFC2] bg-white px-5 py-3 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#1E1B18] cursor-pointer"
  >
                  <span>View Order in Admin Dashboard</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div> : cart.length === 0 ? <div className="flex h-full flex-col items-center justify-center text-center py-16">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE9DF] text-[#6B6359] mb-4">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1E1B18]">Your bucket is empty</h3>
              <p className="mt-1.5 text-sm text-[#6B6359] max-w-xs">
                Add Crispy Zingers, Box Deals, or Masala Fries to start your WhatsApp order.
              </p>
              <button
    type="button"
    onClick={handleClose}
    className="mt-6 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#1E1B18] hover:bg-[#FDE047] cursor-pointer"
  >
                Browse Menu
              </button>
            </div> : <div className="space-y-5">
              {
    /* Mode selector inside drawer */
  }
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFE9DF] p-1 border border-[#E7E0D5]">
                {["Delivery", "Pickup"].map((m) => <button
    key={m}
    type="button"
    onClick={() => onChangeFulfillment(m)}
    className={`rounded-lg py-1.5 text-xs font-bold transition-colors cursor-pointer ${fulfillmentType === m ? "bg-[#FDE047] text-[#1E1B18] shadow-xs" : "text-[#574E42]"}`}
  >
                    {m}
                  </button>)}
              </div>

              {
    /* Cart items */
  }
              <ul className="divide-y divide-[#EFE9DF] rounded-2xl bg-white border border-[#E7E0D5]">
                {cart.map((item) => <li key={item.menuItemId} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1E1B18] truncate">{item.name}</p>
                      <p className="font-mono tabular-nums text-xs text-[#6B6359] mt-0.5">
                        {formatPKR(item.pricePkr)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F4EF] border border-[#E7E0D5] p-0.5">
                        <button
    type="button"
    onClick={() => onUpdateQuantity(item.menuItemId, -1)}
    aria-label={`Decrease ${item.name} quantity`}
    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#1E1B18] hover:bg-white cursor-pointer"
  >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[20px] text-center font-mono tabular-nums text-xs font-bold text-[#1E1B18]">
                          {item.quantity}
                        </span>
                        <button
    type="button"
    onClick={() => onUpdateQuantity(item.menuItemId, 1)}
    aria-label={`Increase ${item.name} quantity`}
    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#1E1B18] hover:bg-white cursor-pointer"
  >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
    type="button"
    onClick={() => onRemoveItem(item.menuItemId)}
    aria-label={`Remove ${item.name} from bucket`}
    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#786F63] hover:bg-red-50 hover:text-red-600 cursor-pointer"
  >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>)}
              </ul>

              {
    /* Totals */
  }
              <div className="rounded-2xl bg-white border border-[#E7E0D5] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#574E42]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1E1B18]">
                    {formatPKR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#574E42]">
                  <span>{fulfillmentType === "Pickup" ? "Pickup Fee" : "Delivery"}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#15803D]">
                    {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E7E0D5] flex justify-between font-bold text-[#1E1B18]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums text-base text-[#B45309]">
                    {formatPKR(grandTotal)}
                  </span>
                </div>
              </div>

              {
    /* Customer Form */
  }
              <form id="checkout-form" onSubmit={handleSubmit} noValidate className="space-y-3.5">
                <h3 className="font-display text-base font-bold text-[#1E1B18]">
                  WhatsApp Checkout Details
                </h3>

                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#3B3630] mb-1">
                    Full Name
                  </label>
                  <input
    id="checkout-name"
    type="text"
    value={form.customerName}
    onChange={(e) => {
      setForm((prev) => ({ ...prev, customerName: e.target.value }));
      if (errors.customerName) setErrors((prev) => ({ ...prev, customerName: void 0 }));
    }}
    placeholder="e.g. Bilal Ahmed"
    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60 ${errors.customerName ? "border-red-500" : "border-[#D8CFC2] focus:border-[#F59E0B]"}`}
  />
                  {errors.customerName && <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-whatsapp" className="block text-xs font-semibold text-[#3B3630] mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
    id="checkout-whatsapp"
    type="tel"
    value={form.whatsappNumber}
    onChange={(e) => {
      setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }));
      if (errors.whatsappNumber) setErrors((prev) => ({ ...prev, whatsappNumber: void 0 }));
    }}
    placeholder="+92 300 4567890"
    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-mono text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60 ${errors.whatsappNumber ? "border-red-500" : "border-[#D8CFC2] focus:border-[#F59E0B]"}`}
  />
                  {errors.whatsappNumber && <p className="mt-1 text-xs text-red-600">{errors.whatsappNumber}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#3B3630] mb-1">
                    {fulfillmentType === "Pickup" ? "Pickup Note (Optional)" : "Delivery Address"}
                  </label>
                  <textarea
    id="checkout-address"
    rows={2}
    value={form.deliveryAddress}
    onChange={(e) => {
      setForm((prev) => ({ ...prev, deliveryAddress: e.target.value }));
      if (errors.deliveryAddress) setErrors((prev) => ({ ...prev, deliveryAddress: void 0 }));
    }}
    placeholder={fulfillmentType === "Pickup" ? "e.g. Arriving in 15 mins, silver Civic" : "House / Flat #, Street, Block & Area"}
    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#FDE047]/60 ${errors.deliveryAddress ? "border-red-500" : "border-[#D8CFC2] focus:border-[#F59E0B]"}`}
  />
                  {errors.deliveryAddress && <p className="mt-1 text-xs text-red-600">{errors.deliveryAddress}</p>}
                </div>
              </form>
            </div>}
        </div>

        {
    /* Sticky Primary WhatsApp Checkout Footer */
  }
        {!placedOrder && cart.length > 0 && <div className="border-t border-[#E7E0D5] bg-white px-6 py-4">
            <button
    type="submit"
    form="checkout-form"
    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1EBE5D] cursor-pointer"
  >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Place Order &amp; Confirm on WhatsApp</span>
            </button>
          </div>}
      </div>
    </div>;
}
export {
  CartDrawer
};
