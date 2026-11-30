import { Link, useParams } from "react-router-dom";
import { BiChevronLeft, BiPackage, BiPhone } from "react-icons/bi";
import { MdOutlineDeliveryDining } from "react-icons/md";
import { EmptyState, OrderProgress, PageLoader, Spinner, StatusBadge } from "../components/ui";
import { useSocket } from "../context/SocketContext";
import { useEffect, useState } from "react";
import type { IOrder } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import UserOrderMap from "../components/UserOrderMap";

const OrderPage = () => {
  const { id } = useParams();
  const { socket } = useSocket();

  const [order, setOrder] = useState<IOrder | null>(null);

  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const { data } = await axios.get(`${restaurantService}/api/order/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setOrder(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  useEffect(() => {
    if (!socket) return;

    const onOrderUpdate = () => {
      fetchOrder();
    };

    socket.on("order:update", onOrderUpdate);
    socket.on("order:rider_assigned", onOrderUpdate);

    return () => {
      socket.off("order:update", onOrderUpdate);
      socket.off("order:rider_assigned", onOrderUpdate);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket || !id) return;

    socket.emit("join", `user:${id}`);

    return () => {
      socket.emit("leave", `user:${id}`);
    };
  }, [socket, id]);

  const [riderLocation, setRiderLocation] = useState<[number, number] | null>(
    null
  );

  useEffect(() => {
    if (!socket) return;

    const onRiderLocation = ({ latitude, longitude }: any) => {
      console.log("Rider Location:", latitude, longitude);
      setRiderLocation([latitude, longitude]);
    };

    socket.on("rider:location", onRiderLocation);

    return () => {
      socket.off("rider:location", onRiderLocation);
    };
  }, [socket]);

  if (loading) {
    return <PageLoader label="Loading your order..." />;
  }

  if (!order) {
    return (
      <EmptyState
        icon={BiPackage}
        title="Order not found"
        action={
          <Link to="/orders" className="btn btn-primary">
            Back to my orders
          </Link>
        }
      />
    );
  }

  const tracking = order.status === "rider_assigned" || order.status === "picked_up";

  return (
    <div className="container-app max-w-3xl animate-fade-up space-y-5 py-6 sm:py-10">
      <Link to="/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-brand-700">
        <BiChevronLeft size={18} /> My orders
      </Link>

      <div className="card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              Order #{order._id.slice(-6).toUpperCase()}
            </p>
            <h1 className="text-xl font-extrabold sm:text-2xl">{order.restaurantName}</h1>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <OrderProgress status={order.status} />

        {order.riderName && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-cream p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <MdOutlineDeliveryDining size={22} />
              </span>
              <div>
                <p className="text-xs text-ink-muted">Your rider</p>
                <p className="font-semibold">{order.riderName}</p>
              </div>
            </div>
            {order.riderPhone && (
              <a href={`tel:${order.riderPhone}`} className="btn btn-secondary btn-sm">
                <BiPhone size={16} /> Call rider
              </a>
            )}
          </div>
        )}
      </div>

      {tracking && (
        <div className="card overflow-hidden p-3">
          {riderLocation ? (
            <UserOrderMap
              riderLocation={riderLocation}
              deliveryLocation={[order.deliveryAddress.latitude!, order.deliveryAddress.longitude!]}
            />
          ) : (
            <div className="flex items-center gap-3 p-4 text-sm text-ink-soft">
              <Spinner className="h-4 w-4 text-brand-500" /> Waiting for rider's live location...
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
        <div className="card space-y-2 p-5">
          <h2 className="mb-1 font-bold">Items</h2>
          {order.items.map((item, i) => (
            <div className="flex justify-between gap-3 text-sm" key={i}>
              <span className="text-ink-soft">
                {item.name} <span className="text-ink-muted">× {item.quauntity}</span>
              </span>
              <span className="font-medium">₹{item.price * item.quauntity}</span>
            </div>
          ))}
          <div className="divider my-2" />
          <div className="flex justify-between text-sm text-ink-soft">
            <span>Subtotal</span> <span className="text-ink">₹{order.subtotal}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-soft">
            <span>Delivery fee</span> <span className="text-ink">₹{order.deliveryFee}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-soft">
            <span>Platform fee</span> <span className="text-ink">₹{order.platfromFee}</span>
          </div>
          <div className="flex justify-between pt-1 font-extrabold">
            <span>Total paid</span> <span>₹{order.totalAmount}</span>
          </div>
        </div>

        <div className="card space-y-4 p-5">
          <div>
            <h2 className="mb-1 font-bold">Delivery address</h2>
            <p className="text-sm text-ink-soft">{order.deliveryAddress.fromattedAddress}</p>
            <p className="mt-1 text-sm text-ink-soft">📞 {order.deliveryAddress.mobile}</p>
          </div>
          <div className="divider" />
          <div className="space-y-1 text-sm">
            <p className="flex justify-between">
              <span className="text-ink-soft">Payment</span>
              <span className="font-medium capitalize">{order.paymentMethod}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-ink-soft">Status</span>
              <span className={`font-semibold capitalize ${order.paymentStatus === "paid" ? "text-fresh-600" : "text-sun-600"}`}>
                {order.paymentStatus}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
