import { useState } from "react";
import type { IMenuItem } from "../types";
import { FiEyeOff } from "react-icons/fi";
import { BsCartPlus, BsEye } from "react-icons/bs";
import { BiFoodMenu, BiTrash } from "react-icons/bi";
import { EmptyState } from "./ui";
import { VscLoading } from "react-icons/vsc";
import axios from "axios";
import { restaurantService } from "../config";
import toast from "react-hot-toast";
import { useAppData } from "../context/AppContext";

interface MenuItemsProps {
  items: IMenuItem[];
  onItemDeleted: () => void;
  isSeller: boolean;
}

const MenuItems = ({ items, onItemDeleted, isSeller }: MenuItemsProps) => {
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);

  const handleDelete = async (itemId: string) => {
    const confirm = window.confirm("Are you sure you want to delete this item");
    if (!confirm) return;

    try {
      await axios.delete(`${restaurantService}/api/item/${itemId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      toast.success("Item deleted");
      onItemDeleted();
    } catch (error) {
      console.log(error);
      toast.error("Failed to delete item");
    }
  };

  const toggleAvailiblity = async (itemId: string) => {
    try {
      const { data } = await axios.put(
        `${restaurantService}/api/item/status/${itemId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success(data.message);
      onItemDeleted();
    } catch (error) {
      console.log(error);
      toast.error("Failed to update status");
    }
  };

  const { fetchCart } = useAppData();

  const addToCart = async (restaurantId: string, itemId: string) => {
    try {
      setLoadingItemId(itemId);

      const { data } = await axios.post(
        `${restaurantService}/api/cart/add`,
        {
          restaurantId,
          itemId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success(data.message);
      fetchCart();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoadingItemId(null);
    }
  };
  if (items.length === 0) {
    return (
      <EmptyState
        icon={BiFoodMenu}
        title={isSeller ? "Your menu is empty" : "No dishes yet"}
        description={
          isSeller
            ? "Add your first dish from the “Add item” tab."
            : "This restaurant hasn't added its menu yet."
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const isLoading = loadingItemId === item._id;

        return (
          <div
            className={`group card flex gap-4 p-3 transition hover:shadow-lift ${
              !item.isAvailable ? "opacity-75" : ""
            }`}
            key={item._id}
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:h-28 sm:w-28">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                  !item.isAvailable ? "grayscale" : ""
                }`}
              />
              {!item.isAvailable && (
                <span className="absolute inset-0 flex items-center justify-center bg-ink/60 text-[11px] font-semibold text-white">
                  Sold out
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
              <div>
                <h3 className="truncate font-bold">{item.name}</h3>
                {item.description && (
                  <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{item.description}</p>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-base font-extrabold">₹{item.price}</p>

                {isSeller ? (
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => toggleAvailiblity(item._id)}
                      className="btn-icon"
                      title={item.isAvailable ? "Mark as sold out" : "Mark as available"}
                      aria-label={item.isAvailable ? "Mark as sold out" : "Mark as available"}
                    >
                      {item.isAvailable ? <BsEye size={16} /> : <FiEyeOff size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="btn-icon hover:border-red-200 hover:text-red-600"
                      title="Delete item"
                      aria-label="Delete item"
                    >
                      <BiTrash size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    disabled={!item.isAvailable || isLoading}
                    onClick={() => addToCart(item.restaurantId, item._id)}
                    className="btn btn-outline btn-sm"
                    aria-label={`Add ${item.name} to cart`}
                  >
                    {isLoading ? (
                      <VscLoading size={14} className="animate-spin" />
                    ) : (
                      <BsCartPlus size={14} />
                    )}
                    Add
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MenuItems;
