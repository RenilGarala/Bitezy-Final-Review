import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import { ORDER_ACTIONS } from "../utils/orderflow";
import axios from "axios";
import { restaurantService } from "../config";
import toast from "react-hot-toast";
import { Spinner, StatusBadge } from "./ui";

interface props {
  order: IOrder;
  onStatusUpdate?: () => void;
}

const OrderCard = ({ order, onStatusUpdate }: props) => {
  const [loading, setLoading] = useState(false);
  const [retryVisible, setRetryVisible] = useState(false);

  const actions = ORDER_ACTIONS[order.status] || [];

  useEffect(() => {
    if (order.status !== "ready_for_rider") {
      setRetryVisible(false);
      return;
    }

    const timer = setTimeout(() => {
      setRetryVisible(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, [order.status]);

  const updateStatus = async (status: string) => {
    try {
      setLoading(true);
      setRetryVisible(false);
      await axios.put(
        `${restaurantService}/api/order/${order._id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Order updated");
      onStatusUpdate?.();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="rounded-2xl border border-line bg-white p-4 transition hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold">#{order._id.slice(-6).toUpperCase()}</p>
          <p className="text-xs text-ink-muted">
            {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ul className="mt-3 space-y-1 text-sm">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between gap-2">
            <span className="text-ink-soft">{item.name}</span>
            <span className="font-semibold">× {item.quauntity}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
        <span className="text-ink-soft">Total</span>
        <span className="font-extrabold">₹{order.totalAmount}</span>
      </div>

      {order.riderName && (
        <p className="mt-2 text-xs text-ink-soft">
          Rider: <span className="font-semibold text-ink">{order.riderName}</span>
        </p>
      )}

      {order.paymentStatus === "paid" && actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {actions.map((status) => (
            <button
              key={status}
              disabled={loading}
              onClick={() => updateStatus(status)}
              className="btn btn-primary btn-sm flex-1"
            >
              Mark as {status.replaceAll("_", " ")}
            </button>
          ))}
        </div>
      )}

      {order.status === "ready_for_rider" && (
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
          <Spinner className="h-3 w-3 text-brand-500" /> Looking for a nearby rider...
        </p>
      )}

      {order.status === "ready_for_rider" && retryVisible && (
        <button
          className="btn btn-outline btn-sm mt-2 w-full"
          onClick={() => updateStatus("ready_for_rider")}
        >
          Notify riders again
        </button>
      )}
    </div>
  );
};

export default OrderCard;
