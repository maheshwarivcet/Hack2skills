import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Truck,
  Store,
  MapPin,
  Clock,
  CheckCircle2,
  Tag,
  QrCode,
  Share2,
  Printer,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertCircle,
  Copy,
  Check,
  CreditCard,
  Percent,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CheckoutDetails, FulfillmentMethod, PartyPlan } from '../types';
import { generateTextChecklist, printShoppingList, exportToCSV } from '../utils/exportUtils';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  onUpdateCheckoutDetails: (details: CheckoutDetails) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  plan,
  onUpdateCheckoutDetails,
}) => {
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>(
    plan.checkoutDetails?.fulfillmentMethod || 'delivery'
  );
  const [storeLocation, setStoreLocation] = useState(
    plan.checkoutDetails?.storeLocation || 'CymbalMart Supercenter #402 - 1250 Market Blvd'
  );
  const [deliverySlot, setDeliverySlot] = useState(
    plan.checkoutDetails?.deliverySlot || 'Today (Express 2-Hour) · 4:30 PM - 6:30 PM'
  );
  const [pickupSlot, setPickupSlot] = useState(
    plan.checkoutDetails?.pickupSlot || 'Today (Curbside Bay #4) · 5:00 PM - 6:00 PM'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    plan.checkoutDetails?.deliveryAddress || '742 Evergreen Terrace, San Francisco, CA'
  );
  const [specialInstructions, setSpecialInstructions] = useState(
    plan.checkoutDetails?.specialDeliveryInstructions || 'Please leave bagged ice in shade near front porch.'
  );
  const [cymbalClubId, setCymbalClubId] = useState(
    plan.checkoutDetails?.cymbalClubMemberId || 'CYM-8849-CLUB'
  );
  const [promoCode, setPromoCode] = useState(plan.checkoutDetails?.appliedPromoCode || 'CYMBALPARTY15');
  const [promoApplied, setPromoApplied] = useState(true);
  const [tipPercentage, setTipPercentage] = useState<number>(10);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(plan.checkoutDetails?.orderStatus === 'placed');
  const [orderNumber, setOrderNumber] = useState(
    plan.checkoutDetails?.orderNumber || `CYM-${Math.floor(100000 + Math.random() * 900000)}`
  );
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  // Pricing calculations
  const neededItems = plan.items.filter((i) => !i.purchased);
  const itemsToCheckout = neededItems.length > 0 ? neededItems : plan.items;

  const rawSubtotal = itemsToCheckout.reduce(
    (sum, item) => sum + (item.actualPrice ?? item.estimatedPrice),
    0
  );

  // Cymbal Club Member item discounts
  const memberSavingsTotal = itemsToCheckout.reduce(
    (sum, item) => sum + (item.memberSavings || (item.isCymbalBrand ? 1.5 : 0)),
    0
  );

  // Promo code calculation
  const promoDiscountAmount = promoApplied ? Math.round(rawSubtotal * 0.15 * 100) / 100 : 0;

  // Fulfillment fees
  const deliveryFee = fulfillmentMethod === 'delivery' ? 4.99 : 0;
  const bagFee = 1.00;
  const discountedSubtotal = Math.max(0, rawSubtotal - promoDiscountAmount);
  const estimatedTax = Math.round(discountedSubtotal * 0.0825 * 100) / 100;
  const tipAmount = fulfillmentMethod === 'delivery' ? Math.round((discountedSubtotal * (tipPercentage / 100)) * 100) / 100 : 0;
  const finalTotal = Math.round((discountedSubtotal + deliveryFee + bagFee + estimatedTax + tipAmount) * 100) / 100;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'CYMBALPARTY15' || promoCode.trim().toUpperCase() === 'HOSTPASS' || promoCode.trim().toUpperCase() === 'FREEDELIVERY') {
      setPromoApplied(true);
    } else {
      setPromoApplied(false);
      alert('Invalid promo code. Try "CYMBALPARTY15" for 15% off party orders!');
    }
  };

  const handlePlaceOrder = () => {
    setIsPlacingOrder(true);
    setTimeout(() => {
      setIsPlacingOrder(false);
      setOrderPlaced(true);
      const generatedOrderNum = `CYM-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderNumber(generatedOrderNum);

      onUpdateCheckoutDetails({
        fulfillmentMethod,
        storeLocation,
        deliverySlot: fulfillmentMethod === 'delivery' ? deliverySlot : undefined,
        pickupSlot: fulfillmentMethod === 'curbside_pickup' ? pickupSlot : undefined,
        deliveryAddress: fulfillmentMethod === 'delivery' ? deliveryAddress : undefined,
        specialDeliveryInstructions: specialInstructions,
        appliedPromoCode: promoApplied ? promoCode : undefined,
        promoDiscount: promoDiscountAmount,
        cymbalClubMemberId: cymbalClubId,
        estimatedTax,
        bagFee,
        tipAmount,
        orderNumber: generatedOrderNum,
        orderStatus: 'placed',
        orderPlacedAt: new Date().toISOString(),
      });

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    }, 1200);
  };

  const handleCopyShare = () => {
    const text = generateTextChecklist(plan);
    navigator.clipboard.writeText(`CymbalMart Party Order #${orderNumber} for "${plan.title}":\n\n` + text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        id="cymbal-checkout-modal"
        className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                  CUJ Step 3 · Refine & Checkout
                </span>
                <span className="text-xs text-slate-300 font-medium">CymbalMart Express</span>
              </div>
              <h2 className="text-lg font-bold text-white">
                {orderPlaced ? 'Order Confirmed & Scheduled!' : `Finalize & Checkout "${plan.title}"`}
              </h2>
            </div>
          </div>
          <button
            id="close-checkout-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderPlaced ? (
          /* Order Placed Success Confirmation Screen */
          <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
            <div className="text-center max-w-md mx-auto space-y-3">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">Your Party Order is Placed!</h3>
              <p className="text-sm text-slate-600">
                CymbalMart personal shoppers are assembling your curated party list for{' '}
                <span className="font-semibold text-slate-900">{plan.guestCount} guests</span>.
              </p>
              <div className="inline-flex items-center gap-2 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200 text-xs font-mono font-bold text-slate-800">
                Order #{orderNumber} · Status: In Preparation
              </div>
            </div>

            {/* Order Fulfillment Pass / Barcode Card */}
            <div className="bg-gradient-to-br from-slate-50 to-amber-50/40 rounded-2xl p-5 border border-slate-200 max-w-xl mx-auto space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs uppercase font-bold tracking-wider text-slate-400">Fulfillment Method</div>
                  <div className="text-base font-bold text-slate-900 flex items-center gap-2 mt-0.5">
                    {fulfillmentMethod === 'delivery' && <Truck className="w-4 h-4 text-emerald-600" />}
                    {fulfillmentMethod === 'curbside_pickup' && <Store className="w-4 h-4 text-blue-600" />}
                    {fulfillmentMethod === 'in_store' && <MapPin className="w-4 h-4 text-amber-600" />}
                    <span>
                      {fulfillmentMethod === 'delivery' && '2-Hour Express Delivery to Doorstep'}
                      {fulfillmentMethod === 'curbside_pickup' && 'Free Curbside Pickup (Bay #4)'}
                      {fulfillmentMethod === 'in_store' && 'In-Store Express Pickup Counter'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {fulfillmentMethod === 'delivery' ? deliveryAddress : storeLocation}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs uppercase font-bold tracking-wider text-slate-400">Time Window</div>
                  <div className="text-sm font-bold text-rose-600 mt-0.5">
                    {fulfillmentMethod === 'delivery' ? deliverySlot : pickupSlot}
                  </div>
                </div>
              </div>

              {/* Digital Barcode / QR Section for store pickup or delivery driver */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <QrCode className="w-10 h-10 text-slate-800 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-slate-900">Digital Pickup & Host Pass</div>
                    <div className="text-xs text-slate-500">Scan at curbside or show to delivery driver</div>
                  </div>
                </div>
                <div className="font-mono text-sm font-bold text-slate-700 tracking-widest bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  {orderNumber}
                </div>
              </div>

              {/* Total Paid & Savings Summary */}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm">
                <div>
                  <span className="text-slate-500">Total Paid: </span>
                  <span className="font-extrabold text-slate-900">${finalTotal.toFixed(2)}</span>
                </div>
                <div className="text-emerald-700 font-bold text-xs bg-emerald-100 px-2.5 py-1 rounded-md">
                  Saved ${(memberSavingsTotal + promoDiscountAmount).toFixed(2)} with Cymbal Club!
                </div>
              </div>
            </div>

            {/* Next Steps & Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 max-w-lg mx-auto pt-2">
              <button
                id="copy-share-order-btn"
                onClick={handleCopyShare}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                {copiedLink ? 'Copied Order Summary!' : 'Share List with Co-Host'}
              </button>

              <button
                id="print-order-receipt-btn"
                onClick={() => printShoppingList(plan)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-300 shadow-sm transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print Aisle Route & Receipt
              </button>

              <button
                id="export-order-csv-btn"
                onClick={() => exportToCSV(plan)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-300 shadow-sm transition-colors"
              >
                <Tag className="w-4 h-4" />
                Export CSV for Records
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Config & Review */
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            
            {/* Left Col: Fulfillment & Delivery Configuration (7 cols) */}
            <div className="p-6 space-y-6 lg:col-span-7 overflow-y-auto">
              
              {/* Fulfillment Method Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  1. Choose Fulfillment Method
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('delivery')}
                    className={`p-3 rounded-xl border text-left flex flex-col items-start gap-1 transition-all ${
                      fulfillmentMethod === 'delivery'
                        ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Truck className={`w-4 h-4 ${fulfillmentMethod === 'delivery' ? 'text-rose-600' : 'text-slate-500'}`} />
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">Fast</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">2-Hr Delivery</div>
                    <div className="text-[11px] text-slate-500">$4.99 · Right to door</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('curbside_pickup')}
                    className={`p-3 rounded-xl border text-left flex flex-col items-start gap-1 transition-all ${
                      fulfillmentMethod === 'curbside_pickup'
                        ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Store className={`w-4 h-4 ${fulfillmentMethod === 'curbside_pickup' ? 'text-rose-600' : 'text-slate-500'}`} />
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">FREE</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">Curbside Pickup</div>
                    <div className="text-[11px] text-slate-500">Loaded into trunk</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('in_store')}
                    className={`p-3 rounded-xl border text-left flex flex-col items-start gap-1 transition-all ${
                      fulfillmentMethod === 'in_store'
                        ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <MapPin className={`w-4 h-4 ${fulfillmentMethod === 'in_store' ? 'text-rose-600' : 'text-slate-500'}`} />
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded">In Store</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-1">Aisle Route Mode</div>
                    <div className="text-[11px] text-slate-500">Self shop in aisles</div>
                  </button>
                </div>
              </div>

              {/* Time Window & Details */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-rose-600" />
                    <span>Selected Window & Store</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Guaranteed Slot
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">CymbalMart Location</label>
                    <select
                      value={storeLocation}
                      onChange={(e) => setStoreLocation(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-1 focus:ring-rose-500"
                    >
                      <option value="CymbalMart Supercenter #402 - 1250 Market Blvd">Supercenter #402 (Market Blvd)</option>
                      <option value="CymbalMart Metro #108 - 450 Mission St">Metro Fresh #108 (Mission St)</option>
                      <option value="CymbalMart Westside #215 - 880 Ocean Ave">Westside Express #215 (Ocean Ave)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">
                      {fulfillmentMethod === 'delivery' ? 'Express Delivery Slot' : 'Pickup Slot'}
                    </label>
                    <select
                      value={fulfillmentMethod === 'delivery' ? deliverySlot : pickupSlot}
                      onChange={(e) =>
                        fulfillmentMethod === 'delivery'
                          ? setDeliverySlot(e.target.value)
                          : setPickupSlot(e.target.value)
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-1 focus:ring-rose-500"
                    >
                      <option value="Today (Express 2-Hour) · 4:30 PM - 6:30 PM">Today (Express) · 4:30 PM - 6:30 PM</option>
                      <option value="Today (Evening Slot) · 7:00 PM - 9:00 PM">Today (Evening) · 7:00 PM - 9:00 PM</option>
                      <option value="Tomorrow (Morning Party Prep) · 9:00 AM - 11:00 AM">Tomorrow (Morning) · 9:00 AM - 11:00 AM</option>
                    </select>
                  </div>
                </div>

                {fulfillmentMethod === 'delivery' && (
                  <div className="space-y-2 pt-1 border-t border-slate-200">
                    <div>
                      <label className="block text-slate-500 font-medium text-xs mb-1">Delivery Address</label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 font-medium focus:ring-1 focus:ring-rose-500"
                        placeholder="Street address, City, Zip"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium text-xs mb-1">
                        Host Delivery Notes (e.g., Ice placement, gate code)
                      </label>
                      <input
                        type="text"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 font-medium focus:ring-1 focus:ring-rose-500"
                        placeholder="Leave ice in shaded porch cooler..."
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Cymbal Club Member ID & Promo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-amber-50/50 rounded-xl p-3.5 border border-amber-200">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Cymbal Club Member</span>
                  </div>
                  <input
                    type="text"
                    value={cymbalClubId}
                    onChange={(e) => setCymbalClubId(e.target.value)}
                    className="w-full px-2.5 py-1 bg-white border border-amber-300 rounded-lg text-xs font-mono font-bold text-amber-900"
                    placeholder="CYM-XXXX-CLUB"
                  />
                  <div className="text-[10px] text-amber-700 mt-1 font-medium">
                    Auto-applies member pricing on store brand items
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                    <span>Promo Code</span>
                    {promoApplied && <span className="text-[10px] text-emerald-600 font-bold">15% Off Active</span>}
                  </div>
                  <form onSubmit={handleApplyPromo} className="flex gap-1.5">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="w-full px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold uppercase text-slate-800"
                      placeholder="CYMBALPARTY15"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold"
                    >
                      Apply
                    </button>
                  </form>
                  <div className="text-[10px] text-slate-500 mt-1">Try code <span className="font-semibold text-slate-700">CYMBALPARTY15</span></div>
                </div>
              </div>

              {/* Tip Selection for Delivery */}
              {fulfillmentMethod === 'delivery' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Driver Tip
                  </label>
                  <div className="flex items-center gap-2">
                    {[5, 10, 15, 20].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setTipPercentage(pct)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          tipPercentage === pct
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {pct}% (${Math.round(discountedSubtotal * (pct / 100))})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: Cart Summary & 1-Click Finalize (5 cols) */}
            <div className="p-6 bg-slate-50/60 flex flex-col justify-between lg:col-span-5 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Cart Items ({itemsToCheckout.length})
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    {plan.guestCount} Guests · ${plan.budget} Target Budget
                  </span>
                </div>

                {/* Items scroll list */}
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 bg-white rounded-xl border border-slate-200 p-2.5 space-y-1.5">
                  {itemsToCheckout.slice(0, 8).map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs py-1">
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-slate-900 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {item.quantity} {item.unit} · {item.aisle || 'Grocery'}
                        </div>
                      </div>
                      <div className="font-mono font-bold text-slate-800 shrink-0">
                        ${(item.actualPrice ?? item.estimatedPrice).toFixed(2)}
                      </div>
                    </div>
                  ))}
                  {itemsToCheckout.length > 8 && (
                    <div className="text-[11px] text-center text-slate-400 py-1 italic">
                      + {itemsToCheckout.length - 8} more curated items in cart
                    </div>
                  )}
                </div>

                {/* Financial Line Item Breakdown */}
                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-mono font-medium">${rawSubtotal.toFixed(2)}</span>
                  </div>

                  {memberSavingsTotal > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Cymbal Club Brand Savings</span>
                      <span className="font-mono">-${memberSavingsTotal.toFixed(2)}</span>
                    </div>
                  )}

                  {promoApplied && promoDiscountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Promo (15% Off Party Order)</span>
                      <span className="font-mono">-${promoDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {fulfillmentMethod === 'delivery' && (
                    <div className="flex justify-between">
                      <span>2-Hour Express Delivery</span>
                      <span className="font-mono font-medium">${deliveryFee.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Bag & Prep Packaging Fee</span>
                    <span className="font-mono font-medium">${bagFee.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated Sales Tax</span>
                    <span className="font-mono font-medium">${estimatedTax.toFixed(2)}</span>
                  </div>

                  {fulfillmentMethod === 'delivery' && (
                    <div className="flex justify-between">
                      <span>Courier Tip ({tipPercentage}%)</span>
                      <span className="font-mono font-medium">${tipAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {/* Total Line */}
                  <div className="pt-2 border-t border-slate-300 flex justify-between items-baseline text-sm">
                    <span className="font-bold text-slate-900">Total Order Amount</span>
                    <span className="font-black text-slate-950 font-mono text-base">
                      ${finalTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Target Budget Comparison */}
                  <div className="text-[11px] text-right font-medium">
                    {finalTotal <= plan.budget ? (
                      <span className="text-emerald-700">
                        ✓ ${(plan.budget - finalTotal).toFixed(2)} under your ${plan.budget} budget
                      </span>
                    ) : (
                      <span className="text-amber-700">
                        ⚠ ${(finalTotal - plan.budget).toFixed(2)} over target budget ($${plan.budget})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  id="finalize-and-place-order-btn"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2 transition-all transform active:scale-98 disabled:opacity-50"
                >
                  {isPlacingOrder ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Scheduling CymbalMart Order...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Finalize & Place Order (${finalTotal.toFixed(2)})</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  <span>CymbalMart 100% Freshness Guarantee · Free cancellation up to 1 hr before</span>
                </div>
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
};
