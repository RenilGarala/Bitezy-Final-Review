import axios from "axios";
import { useEffect, useState } from "react";
import { adminService } from "../config";
import AdminRestaurantCard from "../components/AdminRestaurantCard";
import RiderAdmin from "../components/RiderAdmin";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import DashboardShell from "../components/DashboardShell";
import { EmptyState, PageLoader } from "../components/ui";
import { BiCheckDouble, BiStore } from "react-icons/bi";
import { MdOutlineDeliveryDining } from "react-icons/md";

const Admin = () => {
  const [restaurant, setRestaurant] = useState<any[]>([]);
  const [riders, setRiders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"restaurant" | "rider">("restaurant");
  const { logout } = useAppData();

  const fetchData = async () => {
    try {
      const { data } = await axios.get(
        `${adminService}/api/v1/admin/restaurant/pending`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const response = await axios.get(
        `${adminService}/api/v1/admin/rider/pending`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setRestaurant(data.restaurants || []);
      setRiders(response.data.riders || []);
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const logoutHandler = () => {
    logout();
    toast.success("Logged out successfully");
  };

  if (loading) {
    return <PageLoader label="Loading admin panel..." />;
  }

  const tabs = [
    { key: "restaurant" as const, label: "Restaurants", count: restaurant.length, icon: BiStore },
    { key: "rider" as const, label: "Riders", count: riders.length, icon: MdOutlineDeliveryDining },
  ];

  return (
    <DashboardShell
      title="Verification queue"
      subtitle="Review and approve new partners before they go live on Bitezy."
      roleLabel="Admin"
      onLogout={logoutHandler}
    >
      <div className="mb-6 grid grid-cols-2 gap-4 sm:max-w-md">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`card cursor-pointer p-4 text-left transition ${
              tab === t.key ? "border-brand-400 ring-4 ring-brand-100" : "hover:border-brand-200"
            }`}
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
              <t.icon size={18} className="text-brand-600" /> {t.label}
            </span>
            <span className="mt-1 block text-3xl font-extrabold">{t.count}</span>
            <span className="text-xs text-ink-muted">pending</span>
          </button>
        ))}
      </div>

      {tab === "restaurant" &&
        (restaurant.length === 0 ? (
          <div className="card">
            <EmptyState icon={BiCheckDouble} title="All caught up" description="No restaurants waiting for verification." />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {restaurant.map((r) => (
              <AdminRestaurantCard key={r._id} restaurant={r} onVerify={fetchData} />
            ))}
          </div>
        ))}

      {tab === "rider" &&
        (riders.length === 0 ? (
          <div className="card">
            <EmptyState icon={BiCheckDouble} title="All caught up" description="No riders waiting for verification." />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {riders.map((r) => (
              <RiderAdmin key={r._id} rider={r} onVerify={fetchData} />
            ))}
          </div>
        ))}
    </DashboardShell>
  );
};

export default Admin;
