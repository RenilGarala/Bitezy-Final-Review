import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { restaurantService } from "../config";
import { BiChevronRight, BiPackage } from "react-icons/bi";
import { EmptyState, StatusBadge } from "../components/ui";

const ACTIVE_STATUSES = [
  "placed",
  "accepted",
  "preparing",
  "ready_for_rider",
  "rider_assigned",
  "picked_up",
];

const Orders = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { socket } = useSocket();

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/order/myorder`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setOrders(data.orders || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onOrderUpdate = () => {
      fetchOrders();
    };

    socket.on("order:update", onOrderUpdate);
    socket.on("order:rider_assigned", onOrderUpdate);

    return () => {
      socket.off("order:update", onOrderUpdate);
      socket.off("order:rider_assigned", onOrderUpdate);
    };
  }, [socket]);

  if (loading) {
    return (
      <div className="container-app max-w-4xl space-y-3 py-10">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-28" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={BiPackage}
        title="No orders yet"
        description="When you place an order, you can track it live from here."
        action={
          <button onClick={() => navigate("/")} className="btn btn-primary">
            Order something tasty
          </button>
        }
      />
    );
  }

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter((o) => !ACTIVE_STATUSES.includes(o.status));

  return (
    <div className="container-app max-w-4xl animate-fade-up space-y-10 py-6 sm:py-10">
      <div>
        <p className="eyebrow mb-1">History</p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">My orders</h1>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          Active
          <span className="badge bg-brand-50 text-brand-700">{activeOrders.length}</span>
        </h2>
        {activeOrders.length === 0 ? (
          <p className="text-sm text-ink-muted">No active orders right now.</p>
        ) : (
          activeOrders.map((order) => (
            <OrderRow key={order._id} order={order} active onClick={() => navigate(`/order/${order._id}`)} />
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          Past orders
          <span className="badge bg-gray-100 text-ink-soft">{completedOrders.length}</span>
        </h2>
        {completedOrders.length === 0 ? (
          <p className="text-sm text-ink-muted">Completed orders will appear here.</p>
        ) : (
          completedOrders.map((order) => (
            <OrderRow key={order._id} order={order} onClick={() => navigate(`/order/${order._id}`)} />
          ))
        )}
      </section>
    </div>
  );
};

export default Orders;

const OrderRow = ({
  order,
  onClick,
  active = false,
}: {
  order: IOrder;
  onClick: () => void;
  active?: boolean;
}) => {
  return (
    <button
      type="button"
      className={`card card-hover group w-full cursor-pointer p-4 text-left sm:p-5 ${
        active ? "border-brand-200" : ""
      }`}
      onClick={onClick}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold">{order.restaurantName}</p>
          <p className="text-xs text-ink-muted">
            #{order._id.slice(-6).toUpperCase()} · {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <p className="mt-3 line-clamp-1 text-sm text-ink-soft">
        {order.items.map((item) => `${item.name} × ${item.quauntity}`).join(", ")}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
        <span className="font-extrabold">₹{order.totalAmount}</span>
        <span className="flex items-center gap-1 font-semibold text-brand-700">
          {active ? "Track order" : "View details"}
          <BiChevronRight className="transition group-hover:translate-x-0.5" size={18} />
        </span>
      </div>
    </button>
  );
};
