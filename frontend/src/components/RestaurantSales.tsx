import { useEffect, useState } from "react";
import axios from "axios";
import { restaurantService } from "../config";
import type { IOrder } from "../types";

const RestaurantSales = ({ restaurantId }: { restaurantId: string }) => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const { data } = await axios.get(
          `${restaurantService}/api/order/restaurant/${restaurantId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setOrders(data.orders || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load sales");
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, [restaurantId]);

  if (loading)
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
    );
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  const delivered = orders.filter((o) => o.status === "delivered");
  // restaurant earns the food subtotal; delivery & platform fees are not theirs
  const revenue = delivered.reduce((sum, o) => sum + (o.subtotal || 0), 0);
  const avgOrder = delivered.length ? Math.round(revenue / delivered.length) : 0;

  const itemCounts = new Map<string, number>();
  for (const o of delivered) {
    for (const item of o.items) {
      itemCounts.set(item.name, (itemCounts.get(item.name) || 0) + item.quauntity);
    }
  }
  const topItems = [...itemCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const stats = [
    { label: "Paid orders", value: orders.length },
    { label: "Delivered", value: delivered.length },
    { label: "Revenue", value: `₹${revenue}` },
    { label: "Avg. order", value: `₹${avgOrder}` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-gradient-to-br from-white to-cream p-4">
            <p className="text-xs font-medium text-ink-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{s.value}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-3 font-bold">Top selling dishes</h3>
        {topItems.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-muted">
            No delivered orders yet. Your best sellers will show here.
          </p>
        ) : (
          <ul className="space-y-3">
            {topItems.map(([name, qty]) => {
              const max = topItems[0][1];
              return (
                <li key={name} className="text-sm">
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium">{name}</span>
                    <span className="text-ink-soft">{qty} sold</span>
                  </div>
                  <div className="h-2 rounded-full bg-cream">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
                      style={{ width: `${(qty / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default RestaurantSales;
