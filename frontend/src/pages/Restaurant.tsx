import { useEffect, useState } from "react";
import type { IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import AddRestaurant from "../components/AddRestaurant";
import RestaurantProfile from "../components/RestaurantProfile";
import MenuItems from "../components/MenuItems";
import AddMenuItem from "../components/AddMenuItem";
import RestaurantOrders from "../components/RestaurantOrders";
import RestaurantSales from "../components/RestaurantSales";
import DashboardShell from "../components/DashboardShell";
import { PageLoader } from "../components/ui";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import type { IconType } from "react-icons";
import { BiBarChartAlt2, BiFoodMenu, BiPlusCircle } from "react-icons/bi";

type SellerTab = "menu" | "add-item" | "sales";

const Restaurant = () => {
  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SellerTab>("menu");

  const fetchMyRestaurant = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/my`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setRestaurant(data.restaurant || null);

      if (data.token) {
        // token now carries restaurantId -> reload so the socket joins the restaurant room
        localStorage.setItem("token", data.token);
        window.location.reload();
        return;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRestaurant();
  }, []);

  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);

  const fetchMenuItems = async (restaurantId: string) => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/item/all/${restaurantId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setMenuItems(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (restaurant?._id) {
      fetchMenuItems(restaurant._id);
    }
  }, [restaurant]);

  const { logout } = useAppData();

  // Seller logout also closes the restaurant so customers can't order
  const logoutHandler = async () => {
    try {
      await axios.put(
        `${restaurantService}/api/restaurant/status`,
        { status: false },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
    } catch (error) {
      console.log(error);
    }
    logout();
    toast.success("Logged out successfully");
  };

  if (loading) return <PageLoader label="Loading your restaurant..." />;

  if (!restaurant) {
    return (
      <DashboardShell
        title="Partner with Bitezy"
        subtitle="Tell us about your restaurant to start receiving orders."
        roleLabel="Restaurant partner"
        onLogout={logoutHandler}
      >
        <AddRestaurant fetchMyRestaurant={fetchMyRestaurant} />
      </DashboardShell>
    );
  }

  const tabs: { key: SellerTab; label: string; icon: IconType }[] = [
    { key: "menu", label: "Menu", icon: BiFoodMenu },
    { key: "add-item", label: "Add item", icon: BiPlusCircle },
    { key: "sales", label: "Sales", icon: BiBarChartAlt2 },
  ];

  return (
    <DashboardShell
      title={`Welcome back 👋`}
      subtitle="Manage live orders, your menu and sales in one place."
      roleLabel="Restaurant partner"
      onLogout={logoutHandler}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="space-y-6">
          <RestaurantProfile restaurant={restaurant} onUpdate={setRestaurant} isSeller={true} />
        </div>

        <div className="card p-5 sm:p-6">
          <RestaurantOrders restaurantId={restaurant._id} />
        </div>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-line p-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                tab === t.key
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-soft hover:bg-cream hover:text-ink"
              }`}
            >
              <t.icon size={18} /> {t.label}
              {t.key === "menu" && (
                <span className="badge bg-white px-2 py-0.5 text-ink-soft">{menuItems.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {tab === "menu" && (
            <MenuItems
              items={menuItems}
              onItemDeleted={() => fetchMenuItems(restaurant._id)}
              isSeller={true}
            />
          )}
          {tab === "add-item" && (
            <AddMenuItem onItemAdded={() => fetchMenuItems(restaurant._id)} />
          )}
          {tab === "sales" && <RestaurantSales restaurantId={restaurant._id} />}
        </div>
      </div>
    </DashboardShell>
  );
};

export default Restaurant;
