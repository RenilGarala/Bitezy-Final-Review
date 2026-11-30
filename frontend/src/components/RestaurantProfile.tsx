import { useState } from "react";
import type { IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import toast from "react-hot-toast";
import { BiEdit, BiMapPin, BiPowerOff, BiSave } from "react-icons/bi";

interface props {
  restaurant: IRestaurant;
  isSeller: boolean;
  onUpdate: (restaurant: IRestaurant) => void;
}

const RestaurantProfile = ({ restaurant, isSeller, onUpdate }: props) => {
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(restaurant.name);
  const [description, setDescription] = useState(restaurant.description);
  const [isOpen, setIsOpen] = useState(restaurant.isOpen);
  const [loading, setLoading] = useState(false);

  const toggleOpenStatus = async () => {
    try {
      const { data } = await axios.put(
        `${restaurantService}/api/restaurant/status`,
        { status: !isOpen },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success(data.message);
      setIsOpen(data.restaurant.isOpen);
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const saveChanges = async () => {
    try {
      setLoading(true);
      const { data } = await axios.put(
        `${restaurantService}/api/restaurant/edit`,
        { name, description },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success(data.message);
      onUpdate(data.restaurant);
      setEditMode(false);
    } catch (error) {
      console.log(error);
      toast.error("Failed to update");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="relative h-48 w-full bg-brand-50 sm:h-64">
        {restaurant.image && (
          <img src={restaurant.image} alt={restaurant.name} className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute right-0 bottom-0 left-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
          <div className="min-w-0 text-white">
            <span
              className={`badge mb-2 ${isOpen ? "bg-fresh-500 text-white" : "bg-white/90 text-ink"}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {isOpen ? "Open now" : "Closed"}
            </span>
            {editMode ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input max-w-sm text-lg font-bold"
                aria-label="Restaurant name"
              />
            ) : (
              <h1 className="truncate text-2xl font-extrabold text-white sm:text-3xl">
                {restaurant.name}
              </h1>
            )}
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
              <BiMapPin className="shrink-0" />
              <span className="line-clamp-1">
                {restaurant.autoLocation.formattedAddress || "Location unavailable"}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {editMode ? (
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input"
            aria-label="Restaurant description"
          />
        ) : (
          <p className="text-sm leading-relaxed text-ink-soft">
            {restaurant.description || "No description added yet."}
          </p>
        )}

        {isSeller && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-ink-muted">
              Partner since {new Date(restaurant.createdAt).toLocaleDateString()}
              {!restaurant.isVerified && (
                <span className="badge ml-2 bg-sun-100 text-sun-600">Pending verification</span>
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              {editMode ? (
                <>
                  <button onClick={() => setEditMode(false)} className="btn btn-ghost btn-sm">
                    Cancel
                  </button>
                  <button onClick={saveChanges} disabled={loading} className="btn btn-dark btn-sm">
                    <BiSave size={16} /> {loading ? "Saving..." : "Save"}
                  </button>
                </>
              ) : (
                <button onClick={() => setEditMode(true)} className="btn btn-secondary btn-sm">
                  <BiEdit size={16} /> Edit details
                </button>
              )}
              <button
                onClick={toggleOpenStatus}
                className={`btn btn-sm ${isOpen ? "btn-outline" : "btn-success"}`}
              >
                <BiPowerOff size={16} />
                {isOpen ? "Close restaurant" : "Open restaurant"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantProfile;
