import axios from "axios";
import type { IOrder } from "../types";
import { riderService } from "../config";
import toast from "react-hot-toast";
import { BiMapPin, BiPhone, BiStore } from "react-icons/bi";
import { StatusBadge } from "./ui";

interface Props {
  order: IOrder;
  onStatusUpdate: () => void;
}

const RiderCurrentOrder = ({ order, onStatusUpdate }: Props) => {
  const updateStatus = async () => {
    try {
      await axios.put(
        `${riderService}/api/rider/order/update/${order._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Order status updated");
      onStatusUpdate();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };
  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-ink-muted">Current order</p>
          <h2 className="font-bold">#{order._id.slice(-6).toUpperCase()}</h2>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ol className="space-y-3 text-sm">
        <li className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <BiStore size={14} />
          </span>
          <div>
            <p className="text-xs text-ink-muted">Pickup</p>
            <p className="font-semibold">{order.restaurantName}</p>
          </div>
        </li>
        <li className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fresh-50 text-fresh-600">
            <BiMapPin size={14} />
          </span>
          <div>
            <p className="text-xs text-ink-muted">Drop</p>
            <p className="font-semibold">{order.deliveryAddress.fromattedAddress}</p>
          </div>
        </li>
      </ol>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-cream p-3">
          <p className="text-xs text-ink-muted">Order total</p>
          <p className="font-bold">₹{order.totalAmount}</p>
        </div>
        <div className="rounded-xl bg-fresh-50 p-3">
          <p className="text-xs text-fresh-700">Your earning</p>
          <p className="font-bold text-fresh-700">₹{order.riderAmount}</p>
        </div>
      </div>

      {order.deliveryAddress.mobile && (
        <a href={`tel:${order.deliveryAddress.mobile}`} className="btn btn-secondary w-full">
          <BiPhone size={16} /> Call customer · {order.deliveryAddress.mobile}
        </a>
      )}

      {order.status === "rider_assigned" && (
        <button onClick={() => updateStatus()} className="btn btn-primary w-full">
          I've picked up the order
        </button>
      )}

      {order.status === "picked_up" && (
        <button onClick={() => updateStatus()} className="btn btn-success w-full">
          Mark as delivered
        </button>
      )}
    </div>
  );
};

export default RiderCurrentOrder;
