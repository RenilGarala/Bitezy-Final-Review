import { useEffect, useState } from "react";
import { useAppData } from "../context/AppContext";
import axios from "axios";
import { restaurantService, utilsService } from "../config";
import { useNavigate } from "react-router-dom";
import type { ICart, IMenuItem, IRestaurant } from "../types";
import toast from "react-hot-toast";
import {
  BiCartAlt,
  BiCreditCard,
  BiLoader,
  BiLockAlt,
  BiMapPin,
  BiPlus,
} from "react-icons/bi";
import { EmptyState } from "../components/ui";

interface Address {
  _id: string;
  formattedAddress: string;
  mobile: number;
}

const Checkout = () => {
  const { cart, subTotal, quauntity } = useAppData();

  const [addresses, setAddresses] = useState<Address[]>([]);

  const [selectedAddressId, setselectedAddressId] = useState<string | null>(
    null
  );

  const [loadingAddress, setLoadingAddress] = useState(true);

  const [loadingRazorpay, setLoadingRazorpay] = useState(false);
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!cart || cart.length === 0) {
        setLoadingAddress(false);
        return;
      }

      try {
        const { data } = await axios.get(
          `${restaurantService}/api/address/all`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setAddresses(data || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingAddress(false);
      }
    };

    fetchAddresses();
  }, [cart]);

  if (!cart || cart.length === 0) {
    return (
      <EmptyState
        icon={BiCartAlt}
        title="Nothing to check out"
        description="Your cart is empty. Add some dishes first."
        action={
          <button onClick={() => navigate("/")} className="btn btn-primary">
            Browse restaurants
          </button>
        }
      />
    );
  }

  const restaurant = cart[0].restaurantId as IRestaurant;

  const deliveryFee = subTotal < 250 ? 49 : 0;

  const platformFee = 7;

  const grandTotal = subTotal + deliveryFee + platformFee;

  const createOrder = async (paymentMethod: "razorpay" | "stripe") => {
    if (!selectedAddressId) return null;

    setCreatingOrder(true);
    try {
      const { data } = await axios.post(
        `${restaurantService}/api/order/new`,
        {
          paymentMethod,
          addressId: selectedAddressId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create Order");
      return null;
    } finally {
      setCreatingOrder(false);
    }
  };

  const payWithRazorpay = async () => {
    try {
      setLoadingRazorpay(true);

      const order = await createOrder("razorpay");
      if (!order) return;

      const { orderId, amount } = order;

      const { data } = await axios.post(`${utilsService}/api/payment/create`, {
        orderId,
      });

      const { razorpayOrderId, key } = data;

      const options = {
        key,
        amount: amount * 100,
        currency: "INR",
        name: "Bitezy",
        description: "Food Order Payment",
        order_id: razorpayOrderId,

        handler: async (response: any) => {
          try {
            await axios.post(`${utilsService}/api/payment/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            });

            toast.success("Payment successfull 🎉");
            navigate("/paymentsuccess/" + response.razorpay_payment_id);
          } catch (error) {
            toast.error("Payment verification failed");
          }
        },
        theme: {
          color: "#E23744",
        },
      };

      const RazorpayCheckout = (window as any).Razorpay;
      if (!RazorpayCheckout) {
        toast.error("Razorpay failed to load. Check your connection.");
        return;
      }

      const razorpay = new RazorpayCheckout(options);
      razorpay.on("payment.failed", () => {
        toast.error("Payment failed. Your cart is still saved.");
      });
      razorpay.open();
    } catch (error: any) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Payment Failed please refresh page"
      );
    } finally {
      setLoadingRazorpay(false);
    }
  };

  const payWithStripe = async () => {
    try {
      setLoadingStripe(true);
      const order = await createOrder("stripe");
      if (!order) return;

      const { orderId } = order;

      try {
        const { data } = await axios.post(
          `${utilsService}/api/payment/stripe/create`,
          {
            orderId,
          }
        );

        if (data.url) {
          window.location.href = data.url;
        } else {
          toast.error("failed to create payment session");
        }
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Payment Failed");
      }
    } catch (error) {
      console.log(error);
      toast.error("Payment failed");
    } finally {
      setLoadingStripe(false);
    }
  };
  return (
    <div className="container-app animate-fade-up py-6 sm:py-10">
      <p className="eyebrow mb-1">Almost there</p>
      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">Checkout</h1>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs text-white">1</span>
                Delivery address
              </h2>
              <button onClick={() => navigate("/address")} className="btn btn-ghost btn-sm">
                <BiPlus size={16} /> Add new
              </button>
            </div>

            {loadingAddress ? (
              <div className="space-y-3">
                <div className="skeleton h-16" />
                <div className="skeleton h-16" />
              </div>
            ) : addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-brand-200 bg-brand-50 p-5 text-center">
                <p className="text-sm text-ink-soft">No saved address yet.</p>
                <button onClick={() => navigate("/address")} className="btn btn-primary btn-sm mt-3">
                  Add delivery address
                </button>
              </div>
            ) : (
              <div className="space-y-3" role="radiogroup">
                {addresses.map((add) => {
                  const active = selectedAddressId === add._id;
                  return (
                    <label
                      key={add._id}
                      className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition ${
                        active ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        className="mt-1 accent-brand-600"
                        checked={active}
                        onChange={() => setselectedAddressId(add._id)}
                      />
                      <BiMapPin className="mt-0.5 shrink-0 text-brand-500" size={18} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{add.formattedAddress}</p>
                        <p className="mt-0.5 text-xs text-ink-soft">📞 {add.mobile}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs text-white">2</span>
              Payment
            </h2>
            {!selectedAddressId && (
              <p className="mb-3 text-sm text-ink-muted">Select a delivery address to continue.</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                disabled={!selectedAddressId || loadingRazorpay || creatingOrder}
                onClick={payWithRazorpay}
                className="btn btn-primary w-full py-3.5"
              >
                {loadingRazorpay ? <BiLoader size={18} className="animate-spin" /> : <BiCreditCard size={18} />}
                Pay with Razorpay
              </button>

              <button
                disabled={!selectedAddressId || loadingStripe || creatingOrder}
                onClick={payWithStripe}
                className="btn btn-dark w-full py-3.5"
              >
                {loadingStripe ? <BiLoader size={18} className="animate-spin" /> : <BiCreditCard size={18} />}
                Pay with Stripe
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
              <BiLockAlt /> Payments are processed securely. Your cart is kept until payment succeeds.
            </p>
          </section>
        </div>

        <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            <img src={restaurant.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
            <div className="min-w-0">
              <h3 className="truncate font-bold">{restaurant.name}</h3>
              <p className="truncate text-xs text-ink-soft">{restaurant.autoLocation.formattedAddress}</p>
            </div>
          </div>
          <div className="divider" />

          {cart.map((cartItem: ICart) => {
            const item = cartItem.itemId as IMenuItem;

            return (
              <div className="flex justify-between gap-3 text-sm" key={cartItem._id}>
                <span className="text-ink-soft">
                  {item.name} <span className="text-ink-muted">× {cartItem.quauntity}</span>
                </span>
                <span className="font-medium">₹{item.price * cartItem.quauntity}</span>
              </div>
            );
          })}

          <div className="divider" />

          <div className="flex justify-between text-sm text-ink-soft">
            <span>Item total ({quauntity})</span>
            <span className="text-ink">₹{subTotal}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-soft">
            <span>Delivery fee</span>
            <span className={deliveryFee === 0 ? "font-semibold text-fresh-600" : "text-ink"}>
              {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
            </span>
          </div>
          <div className="flex justify-between text-sm text-ink-soft">
            <span>Platform fee</span>
            <span className="text-ink">₹{platformFee}</span>
          </div>

          {subTotal < 250 && (
            <div className="rounded-xl bg-fresh-50 px-3 py-2 text-xs font-medium text-fresh-700">
              Add ₹{250 - subTotal} more for free delivery
            </div>
          )}

          <div className="divider" />
          <div className="flex justify-between text-base font-extrabold">
            <span>To pay</span>
            <span>₹{grandTotal}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
