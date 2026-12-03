import { useState } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  ArrowRight,
  Flame,
  Clock,
  MessageCircle,
  Bike,
  Store,
  AlertCircle,
  Phone
} from "lucide-react";
import {
  calculateCartCount,
  calculateCartSubtotal,
  formatPKR,
  getMenuItemAvailability
} from "../utils/storeLogic";
import { RESTAURANT_WHATSAPP_NUMBER } from "../data/seedData";
import { FoodArtwork, HeroBurgerArtwork } from "./FoodArtwork";
import { BrandLogo } from "./BrandLogo";
const CATEGORIES = [
  "All",
  "Everyday Value",
  "Signature Burgers",
  "Crispy Box Deals",
  "Fries & Sides",
  "Beverages"
];
function CustomerWebsite({
  menu,
  inventory,
  cart,
  fulfillmentType,
  onChangeFulfillment,
  onAddToCart,
  onUpdateCartQuantity,
  onOpenCart
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const cartCount = calculateCartCount(cart);
  const cartSubtotal = calculateCartSubtotal(cart);
  const cartQuantityById = new Map(cart.map((item) => [item.menuItemId, item.quantity]));
  const featuredBoxDeal = menu.find((m) => m.id === "deal-crispy-zinger-box") ?? menu[0];
  const featuredBoxAvail = featuredBoxDeal ? getMenuItemAvailability(featuredBoxDeal, inventory) : { available: true, missingIngredients: [] };
  const familyBucketDeal = menu.find((m) => m.id === "deal-duo-feast") ?? featuredBoxDeal;
  const familyBucketAvail = familyBucketDeal ? getMenuItemAvailability(familyBucketDeal, inventory) : { available: true, missingIngredients: [] };
  const dealsShowcase = menu.filter((item) => item.category === "Crispy Box Deals");
  const filteredItems = selectedCategory === "All" ? menu : menu.filter((item) => item.category === selectedCategory);
  const quickWhatsappUrl = `https://wa.me/${RESTAURANT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Assalam-o-Alaikum BiteFlow Burgers! I would like to place a fresh order from your Gulberg III kitchen."
  )}`;
  const handleCtaPrimaryOrder = () => {
    if (cartCount > 0) {
      onOpenCart();
      return;
    }
    if (featuredBoxDeal && featuredBoxAvail.available) {
      onAddToCart(featuredBoxDeal);
      onOpenCart();
      return;
    }
    handleCategoryJump("All");
  };
  const handleCategoryJump = (category) => {
    setSelectedCategory(category);
    const menuEl = document.getElementById("menu");
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  return <div className="min-h-screen bg-kitchen-doodle text-[#1E1B18]">
      {
    /* 3-Zone Editorial Top Navigation Header */
  }
      <header className="sticky top-11 z-30 bg-[#FAF6EC]/95 backdrop-blur-md border-b border-[#E5DAC2]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 h-16">
          {
    /* Zone 1: Brand wordmark */
  }
          <a
    href="#top"
    className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99116] rounded-lg"
  >
            <BrandLogo compact />
          </a>

          {
    /* Zone 2: Category quick-links */
  }
          <nav
    aria-label="Menu categories"
    className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#574E42]"
  >
            {CATEGORIES.map((cat) => <button
    key={cat}
    type="button"
    onClick={() => handleCategoryJump(cat)}
    className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#1E1B18] ${selectedCategory === cat ? "text-[#1E1B18] font-bold" : ""}`}
  >
                {cat === "All" ? "All Menu" : cat}
                {selectedCategory === cat && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#F59E0B]" />}
              </button>)}
          </nav>

          {
    /* Zone 3: Sticky Bucket / Cart Action */
  }
          <button
    type="button"
    onClick={onOpenCart}
    aria-label={`Open bucket cart, ${cartCount} items`}
    className="inline-flex items-center gap-2.5 rounded-xl bg-[#1E1B18] px-4 py-2.5 text-sm font-semibold text-[#F7F4EF] transition-all duration-200 hover:bg-[#332E29] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
  >
            <ShoppingBag className="h-4 w-4 text-[#FDE047] shrink-0" aria-hidden="true" />
            <span>Bucket</span>
            <span
    data-testid="header-cart-count"
    className="inline-flex min-w-[22px] items-center justify-center rounded-md bg-[#FDE047] px-1.5 py-0.5 text-xs font-mono tabular-nums font-bold text-[#1E1B18]"
  >
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      <main id="top">
        {
    /* KFC-Style High-Conversion Hero & Promo Banner */
  }
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-8 pb-12 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                {
    /* Delivery vs Pickup Interactive Toggle */
  }
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <div
    role="group"
    aria-label="Order fulfillment mode"
    className="inline-flex items-center rounded-xl bg-[#EFE9DF] p-1 border border-[#E7E0D5]"
  >
                    <button
    type="button"
    onClick={() => onChangeFulfillment("Delivery")}
    aria-pressed={fulfillmentType === "Delivery"}
    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${fulfillmentType === "Delivery" ? "bg-[#FDE047] text-[#1E1B18] shadow-xs" : "text-[#574E42] hover:text-[#1E1B18]"}`}
  >
                      <Bike className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Delivery</span>
                    </button>
                    <button
    type="button"
    onClick={() => onChangeFulfillment("Pickup")}
    aria-pressed={fulfillmentType === "Pickup"}
    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${fulfillmentType === "Pickup" ? "bg-[#FDE047] text-[#1E1B18] shadow-xs" : "text-[#574E42] hover:text-[#1E1B18]"}`}
  >
                      <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Pickup</span>
                    </button>
                  </div>
                  <span className="text-xs font-medium text-[#6B6359]">
                    {fulfillmentType === "Delivery" ? "Gulberg III Kitchen \xB7 Free delivery above PKR 1,000" : "Express Self-Pickup \xB7 Ready in 12 mins at MM Alam Rd"}
                  </span>
                </div>

                <h1
    className="font-display font-extrabold tracking-tight text-[#1E1B18] leading-[1.05] mb-4"
    style={{ fontSize: "clamp(2.3rem, 4.3vw, 3.65rem)", textWrap: "balance" }}
  >
                  Crispy Zinger Box Deal, Hot Off The Grill
                </h1>
                <p className="text-base sm:text-lg text-[#574E42] leading-relaxed max-w-xl mb-7">
                  Golden buttermilk-marinated Zinger fillets, toasted brioche, spiced Masala Fries, and chilled drinks—synced live with our kitchen inventory and confirmed in 1 tap on WhatsApp.
                </p>

                {
    /* Featured Deal Strip */
  }
                {featuredBoxDeal && <div className="mb-7 rounded-2xl bg-[#FEF9C3]/80 border border-[#F59E0B]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#92400E]">Featured Deal Today</p>
                      <p className="font-display text-base font-bold text-[#1E1B18] mt-0.5">
                        {featuredBoxDeal.name} ·{" "}
                        <span className="font-mono tabular-nums">{formatPKR(featuredBoxDeal.pricePkr)}</span>
                      </p>
                      <p className="text-xs text-[#574E42] mt-0.5">
                        Zinger Burger + 2 Crispy Strips + Masala Fries + Dip + Cold Drink
                      </p>
                    </div>
                    <button
    type="button"
    disabled={!featuredBoxAvail.available}
    onClick={() => onAddToCart(featuredBoxDeal)}
    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${featuredBoxAvail.available ? "bg-[#1E1B18] text-[#FDE047] hover:bg-[#332E29] cursor-pointer" : "bg-[#E7E0D5] text-[#8C8275] cursor-not-allowed"}`}
  >
                      <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{featuredBoxAvail.available ? "Add Box Deal" : "Out of Stock"}</span>
                    </button>
                  </div>}

                <div className="flex flex-wrap items-center gap-3.5">
                  <a
    href="#menu"
    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3.5 text-sm font-bold text-[#1E1B18] transition-all duration-200 hover:bg-[#FDE047] hover:-translate-y-0.5 whitespace-nowrap shrink-0 shadow-xs"
  >
                    <span>Order Now</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                  <a
    href="#deals"
    className="inline-flex items-center gap-2 rounded-xl border border-[#D8CFC2] bg-white px-5 py-3.5 text-sm font-semibold text-[#1E1B18] transition-colors hover:border-[#1E1B18] whitespace-nowrap shrink-0 cursor-pointer"
  >
                    <span>Hot Deals &amp; Combos ({dealsShowcase.length})</span>
                  </a>
                </div>
              </div>

              {
    /* Clean typographic proof strip */
  }
              <div className="mt-9 pt-5 border-t border-[#E7E0D5] grid grid-cols-3 gap-4">
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#1E1B18]">22 min</p>
                  <p className="text-xs text-[#6B6359] mt-0.5">Avg. hot delivery</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#1E1B18]">Live Stock</p>
                  <p className="text-xs text-[#6B6359] mt-0.5">Synced to kitchen</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-lg font-bold text-[#1E1B18]">WhatsApp</p>
                  <p className="text-xs text-[#6B6359] mt-0.5">1-click order confirm</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroBurgerArtwork />
            </div>
          </div>
        </section>

        {
    /* Dedicated Hot Deals & Combos Section */
  }
        {dealsShowcase.length > 0 && <section
    id="deals"
    className="scroll-mt-32 mx-auto max-w-[1280px] px-4 sm:px-6 py-10 border-t border-[#E7E0D5]"
  >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309] mb-1">
                  Limited-Time Value Buckets
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B18]">
                  Hot Deals &amp; Crispy Box Combos
                </h2>
              </div>
              <button
    type="button"
    onClick={() => handleCategoryJump("All")}
    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B18] hover:text-[#B45309] transition-colors cursor-pointer self-start sm:self-auto"
  >
                <span>Browse All {menu.length} Items</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {dealsShowcase.map((deal) => {
    const availability = getMenuItemAvailability(deal, inventory);
    const qtyInCart = cartQuantityById.get(deal.id) ?? 0;
    return <article
      key={`deal-spot-${deal.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E7E0D5] shadow-[0_8px_24px_rgba(30,27,24,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(30,27,24,0.09)]"
    >
                    <div className="relative">
                      <FoodArtwork
      variant={deal.artwork}
      className={!availability.available ? "grayscale-[55%]" : ""}
    />
                      {deal.featuredTag && <span className="absolute top-2.5 left-2.5 rounded-lg bg-[#1E1B18]/90 px-2.5 py-1 text-[11px] font-bold text-[#FDE047] shadow-xs">
                          {deal.featuredTag}
                        </span>}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-display text-base font-bold text-[#1E1B18] leading-snug">
                        {deal.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#574E42] line-clamp-2 leading-relaxed">
                        {deal.description}
                      </p>
                      <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-[#F3EEE6] mt-3">
                        <span className="font-mono tabular-nums text-sm font-bold text-[#1E1B18]">
                          {formatPKR(deal.pricePkr)}
                        </span>
                        <button
      type="button"
      disabled={!availability.available}
      onClick={() => onAddToCart(deal)}
      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${availability.available ? "bg-[#F59E0B] text-[#1E1B18] hover:bg-[#FDE047] cursor-pointer" : "bg-[#EFE9DF] text-[#8C8275] cursor-not-allowed"}`}
    >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{qtyInCart > 0 ? `Add (${qtyInCart})` : "Add Deal"}</span>
                        </button>
                      </div>
                    </div>
                  </article>;
  })}
            </div>
          </section>}

        {
    /* Menu Grid Section */
  }
        <section
    id="menu"
    className="scroll-mt-32 mx-auto max-w-[1280px] px-4 sm:px-6 py-12 border-t border-[#E7E0D5]"
  >
          <div className="flex flex-col gap-5 mb-9">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
                  Explore BiteFlow Menu
                </h2>
                <p className="text-sm sm:text-base text-[#574E42] mt-1.5">
                  Live availability synced directly with Kitchen Inventory. Showing {filteredItems.length} of {menu.length} freshly prepared items.
                </p>
              </div>
              {selectedCategory !== "All" && <button
    type="button"
    onClick={() => setSelectedCategory("All")}
    className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#D8CFC2] bg-white px-3.5 py-2 text-xs font-bold text-[#1E1B18] hover:border-[#1E1B18] cursor-pointer"
  >
                  Show All {menu.length} Items
                </button>}
            </div>

            {
    /* Interactive Category Pills (fully visible, no clipping) */
  }
            <div
    role="tablist"
    aria-label="Filter menu by category"
    className="flex flex-wrap items-center gap-2"
  >
              {CATEGORIES.map((category) => {
    const isActive = selectedCategory === category;
    const catCount = category === "All" ? menu.length : menu.filter((m) => m.category === category).length;
    return <button
      key={category}
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => setSelectedCategory(category)}
      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${isActive ? "bg-[#1E1B18] text-[#FDE047] border-[#1E1B18] shadow-xs" : "bg-white text-[#574E42] border-[#E7E0D5] hover:border-[#1E1B18] hover:text-[#1E1B18]"}`}
    >
                    {category} ({catCount})
                  </button>;
  })}
            </div>
          </div>

          {
    /* 3-Column Uniform Menu Grid */
  }
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
    const qtyInCart = cartQuantityById.get(item.id) ?? 0;
    const availability = getMenuItemAvailability(item, inventory);
    return <article
      key={item.id}
      data-testid={`menu-card-${item.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E7E0D5] transition-all duration-200 ease-out ${availability.available ? "hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(30,27,24,0.08)]" : "opacity-80"}`}
    >
                  <div className="relative">
                    <FoodArtwork
      variant={item.artwork}
      className={!availability.available ? "grayscale-[55%]" : ""}
    />
                    {!availability.available && <div
      data-testid={`out-of-stock-badge-${item.id}`}
      className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow-sm"
    >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Out of Stock</span>
                      </div>}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#786F63] mb-1.5">
                      <span>{item.category}</span>
                      {availability.available && item.featuredTag && <span className="font-bold text-[#B45309]">{item.featuredTag}</span>}
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#1E1B18] leading-snug">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-sm text-[#574E42] leading-relaxed line-clamp-2">
                      {item.description}
                    </p>

                    <p className="mt-3 text-xs text-[#786F63] leading-relaxed">
                      {item.ingredients.join(" \xB7 ")}
                    </p>

                    {!availability.available && <p className="mt-2.5 text-xs font-semibold text-red-600">
                        Kitchen out of: {availability.missingIngredients.join(", ")}
                      </p>}

                    <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F3EEE6] mt-4">
                      <span className="font-mono tabular-nums text-base font-bold text-[#1E1B18]">
                        {formatPKR(item.pricePkr)}
                      </span>

                      {!availability.available ? <button
      type="button"
      disabled
      aria-label={`${item.name} is out of stock`}
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EFE9DF] px-4 py-2 text-xs font-bold text-[#8C8275] cursor-not-allowed whitespace-nowrap shrink-0"
    >
                          <span>Unavailable</span>
                        </button> : qtyInCart === 0 ? <button
      type="button"
      onClick={() => onAddToCart(item)}
      aria-label={`Add ${item.name} to bucket`}
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#1E1B18] transition-colors duration-150 hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
    >
                          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Add to Bucket</span>
                        </button> : <div className="inline-flex items-center gap-2 rounded-xl border border-[#F59E0B]/45 bg-[#FEF9C3]/75 p-1">
                          <button
      type="button"
      onClick={() => onUpdateCartQuantity(item.id, -1)}
      aria-label={`Decrease quantity of ${item.name}`}
      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1E1B18] border border-[#E7E0D5] hover:border-[#1E1B18] cursor-pointer"
    >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[20px] text-center font-mono tabular-nums text-xs font-bold text-[#1E1B18]">
                            {qtyInCart}
                          </span>
                          <button
      type="button"
      onClick={() => onUpdateCartQuantity(item.id, 1)}
      aria-label={`Increase quantity of ${item.name}`}
      className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#1E1B18] text-[#FDE047] hover:bg-[#332E29] cursor-pointer"
    >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>}
                    </div>
                  </div>
                </article>;
  })}
          </div>
        </section>

        {
    /* Kitchen Quality Strip */
  }
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 border-t border-[#E7E0D5]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#B45309] border border-[#F59E0B]/30">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1E1B18]">Hand-Breaded Crispy Zingers</h3>
                <p className="mt-1 text-sm text-[#574E42] leading-relaxed">
                  Every fillet is dusted fresh in seasoned maida and fried golden upon your order confirmation.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#15803D] border border-[#25D366]/35">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1E1B18]">Instant WhatsApp Checkout</h3>
                <p className="mt-1 text-sm text-[#574E42] leading-relaxed">
                  Zero account friction. Send your itemized bucket summary directly to our kitchen WhatsApp line.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFE9DF] text-[#1E1B18] border border-[#E7E0D5]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#1E1B18]">Delivery or Express Pickup</h3>
                <p className="mt-1 text-sm text-[#574E42] leading-relaxed">
                  Switch seamlessly between doorstep delivery and 12-minute counter pickup at Gulberg III.
                </p>
              </div>
            </div>
          </div>
        </section>

        {
    /* High-Conversion Editorial CTA Section */
  }
        <section
    id="order-cta"
    aria-labelledby="homepage-cta-heading"
    className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-16 pt-4"
  >
          <div className="relative overflow-hidden rounded-[28px] bg-[#1E1B18] border border-[#342E27] shadow-[0_24px_60px_rgba(30,27,24,0.18)]">
            <div
    aria-hidden="true"
    className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-[#F59E0B]/20 blur-3xl"
  />
            <div
    aria-hidden="true"
    className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#FDE047]/10 blur-3xl"
  />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 p-7 sm:p-10 lg:p-12">
              <div className="lg:col-span-7 flex flex-col">
                <p className="text-xs font-semibold text-[#FDE047] tracking-wide mb-3">
                  Gulberg III Kitchen · Open Daily 11:00 AM – 2:00 AM
                </p>
                <h2
    id="homepage-cta-heading"
    className="font-display font-extrabold tracking-tight text-[#FAF6EC] leading-[1.08]"
    style={{ fontSize: "clamp(1.85rem, 3.3vw, 2.75rem)", textWrap: "balance" }}
  >
                  Hungry Now? Your Hot Crispy Bucket Is 22 Minutes Away.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#D6CEC2] leading-relaxed max-w-xl">
                  Every fillet is dusted fresh and fried golden on confirmation. Order straight to your doorstep with free delivery above PKR 1,000, or grab a 12-minute express pickup.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
    type="button"
    onClick={handleCtaPrimaryOrder}
    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3.5 text-sm font-bold text-[#1E1B18] transition-all duration-200 hover:bg-[#FDE047] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDE047]"
  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {cartCount > 0 ? `Checkout Bucket (${formatPKR(cartSubtotal)})` : featuredBoxDeal ? `Order Zinger Box · ${formatPKR(featuredBoxDeal.pricePkr)}` : "Order Now"}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>

                  <a
    href={quickWhatsappUrl}
    target="_blank"
    rel="noreferrer"
    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-[#20BD5A] hover:-translate-y-0.5 whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Order on WhatsApp</span>
                  </a>

                  <a
    href="tel:+923008421900"
    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-[#1D4ED8] hover:-translate-y-0.5 whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Call Kitchen</span>
                  </a>
                </div>

                <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#B5ABA0]">
                  <span>Free delivery above PKR 1,000</span>
                  <span aria-hidden="true">·</span>
                  <span>Cash on delivery &amp; pickup</span>
                  <span aria-hidden="true">·</span>
                  <span>Live kitchen stock sync</span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#2A2520] shadow-[0_18px_40px_rgba(0,0,0,0.32)]">
                  <img
    src="/assets/food/family-bucket.webp"
    alt="BiteFlow Family Crunch Bucket Deal with twin crispy burgers, golden fries, dips, and chilled drinks"
    width={680}
    height={508}
    loading="eager"
    decoding="sync"
    className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1E1B18]/95 via-[#1E1B18]/55 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#FDE047]">
                        Most Ordered Group Feast · Save PKR 340
                      </p>
                      <p className="font-display text-base font-bold text-white leading-tight mt-0.5">
                        {familyBucketDeal?.name ?? "Family Crunch Bucket Deal"}
                      </p>
                      <p className="font-mono tabular-nums text-xs font-semibold text-[#E5DAC2] mt-0.5">
                        {familyBucketDeal ? formatPKR(familyBucketDeal.pricePkr) : "PKR 2,150"}
                      </p>
                    </div>
                    {familyBucketDeal && <button
    type="button"
    disabled={!familyBucketAvail.available}
    onClick={() => onAddToCart(familyBucketDeal)}
    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${familyBucketAvail.available ? "bg-[#FDE047] text-[#1E1B18] hover:bg-[#F59E0B] cursor-pointer" : "bg-white/15 text-white/50 cursor-not-allowed"}`}
  >
                        <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{familyBucketAvail.available ? "Add Bucket" : "Out of Stock"}</span>
                      </button>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {
    /* Floating Bucket Bar when cart has items */
  }
      {cartCount > 0 && <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 z-30 flex justify-center sm:justify-end pointer-events-none">
          <button
    type="button"
    onClick={onOpenCart}
    className="pointer-events-auto inline-flex items-center gap-4 rounded-2xl bg-[#1E1B18] px-5 py-3 text-sm font-semibold text-[#F7F4EF] shadow-xl border border-white/15 transition-colors hover:bg-[#332E29] cursor-pointer"
  >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#FDE047] shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
            </span>
            <span className="text-white/30">|</span>
            <span className="font-mono tabular-nums text-[#FDE047] font-bold">{formatPKR(cartSubtotal)}</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
              View Bucket <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>}

      <footer className="border-t border-[#E7E0D5] bg-[#EFE9DF]/60">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 py-7 text-xs text-[#6B6359]">
          <p className="font-display font-extrabold text-sm text-[#1E1B18]">BiteFlow Burgers</p>
          <p>MM Alam Road, Gulberg III, Lahore · WhatsApp Kitchen Line: +92 300 8421900</p>
          <p>© {(/* @__PURE__ */ new Date()).getFullYear()} BiteFlow Burgers</p>
        </div>
      </footer>
    </div>;
}
export {
  CustomerWebsite
};
