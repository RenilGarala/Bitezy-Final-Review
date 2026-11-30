import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useState } from "react";
import type { ICart, IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import toast from "react-hot-toast";
import { VscLoading } from "react-icons/vsc";
import { BiMinus, BiPlus } from "react-icons/bi";
import { TbTrash } from "react-icons/tb";
import { CgShoppingCart } from "react-icons/cg";
import { EmptyState } from "../components/ui";

const Cart = () => {
  const { cart, subTotal, quauntity, fetchCart } = useAppData();
  const navigate = useNavigate();

  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const [clearingCart, setClearingCart] = useState(false);

  if (!cart || cart.length === 0) {
    return (
      <EmptyState
        icon={CgShoppingCart}
        title="Your cart is empty"
        description="Looks like you haven't added anything yet. Explore restaurants near you."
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

  const platfromFee = 7;

  const grandTotal = subTotal + deliveryFee + platfromFee;

  const increaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId);
      await axios.put(
        `${restaurantService}/api/cart/inc`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      await fetchCart();
    } catch (error) {
      toast.error("something went wrong");
    } finally {
      setLoadingItemId(null);
    }
  };

  const decreaseQty = async (itemId: string) => {
    try {
      setLoadingItemId(itemId);
      await axios.put(
        `${restaurantService}/api/cart/dec`,
        { itemId },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      await fetchCart();
    } catch (error) {
      toast.error("something went wrong");
    } finally {
      setLoadingItemId(null);
    }
  };

  const clearCart = async () => {
    const confirm = window.confirm("Are you sure you want to clear you cart?");
    if (!confirm) return;
    try {
      setClearingCart(true);
      await axios.delete(`${restaurantService}/api/cart/clear`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      await fetchCart();
    } catch (error) {
      toast.error("something went wrong");
    } finally {
      setClearingCart(false);
    }
  };

  const checkout = () => {
    navigate("/checkout");
  };
  return (
    <div className="container-app animate-fade-up py-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">Your order</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Cart</h1>
        </div>
        <button onClick={clearCart} disabled={clearingCart} className="btn btn-ghost btn-sm">
          <TbTrash size={16} /> {clearingCart ? "Clearing..." : "Clear cart"}
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <div className="card flex items-center gap-4 p-4">
            <img src={restaurant.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0">
              <h2 className="truncate font-bold">{restaurant.name}</h2>
              <p className="truncate text-sm text-ink-soft">
                {restaurant.autoLocation.formattedAddress}
              </p>
            </div>
          </div>

          <div className="card divide-y divide-line">
            {cart.map((cartItem: ICart) => {
              const item = cartItem.itemId as IMenuItem;
              const isLoading = loadingItemId === item._id;

              return (
                <div key={item._id} className="flex items-center gap-4 p-4">
                  <img src={item.image} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20" />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{item.name}</h3>
                    <p className="text-sm text-ink-soft">₹{item.price} each</p>
                    <p className="mt-1 font-bold sm:hidden">₹{item.price * cartItem.quauntity}</p>
                  </div>

                  <div className="flex items-center gap-1 rounded-full border border-line bg-cream p-1">
                    <button
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink transition hover:bg-white hover:text-brand-600 disabled:opacity-40"
                      disabled={isLoading}
                      onClick={() => decreaseQty(item._id)}
                      aria-label={`Decrease ${item.name}`}
                    >
                      {isLoading ? <VscLoading size={14} className="animate-spin" /> : <BiMinus size={16} />}
                    </button>
                    <span className="w-6 text-center text-sm font-bold">{cartItem.quauntity}</span>
                    <button
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink transition hover:bg-white hover:text-brand-600 disabled:opacity-40"
                      disabled={isLoading}
                      onClick={() => increaseQty(item._id)}
                      aria-label={`Increase ${item.name}`}
                    >
                      {isLoading ? <VscLoading size={14} className="animate-spin" /> : <BiPlus size={16} />}
                    </button>
                  </div>

                  <p className="hidden w-20 text-right font-bold sm:block">
                    ₹{item.price * cartItem.quauntity}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Bill details</h2>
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
            <span className="text-ink">₹{platfromFee}</span>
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

          <button onClick={checkout} className="btn btn-primary w-full" disabled={!restaurant.isOpen}>
            {!restaurant.isOpen ? "Restaurant is closed" : "Proceed to checkout"}
          </button>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
