import { useEffect, useRef, useState } from "react";
import type { IOrder } from "../types";
import { useSocket } from "../context/SocketContext";
import audio from "../assets/quack.mp3";
import axios from "axios";
import { restaurantService } from "../config";
import OrderCard from "./OrderCard";
import { BiBell } from "react-icons/bi";
import { Spinner } from "./ui";

const ACTIVE_STATUSES = [
  "placed",
  "accepted",
  "preparing",
  "ready_for_rider",
  "rider_assigned",
  "picked_up",
];

const RestaurantOrders = ({ restaurantId }: { restaurantId: string }) => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const { socket } = useSocket();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(audio);
    audioRef.current.load();
  }, []);

  const unlockAudio = () => {
    if (audioRef.current) {
      audioRef.current
        .play()
        .then(() => {
          audioRef.current!.pause();
          audioRef.current!.currentTime = 0;
          setAudioUnlocked(true);
          console.log("Audio unlocked");
        })
        .catch((err) => {
          console.log("Failed to unlock audio: ", err);
        });
    }
  };

  const fetchOrders = async () => {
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
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [restaurantId]);

  useEffect(() => {
    if (!socket) return;

    const onNewOrder = () => {
      console.log("New Order recived socket");

      if (audioUnlocked && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch((err) => {
          console.error("Audio play failed:", err);
        });
      }

      fetchOrders();
    };

    socket.on("order:new", onNewOrder);

    return () => {
      socket.off("order:new", onNewOrder);
    };
  }, [socket, audioUnlocked]);

  useEffect(() => {
    if (!socket) return;

    const onUpdateOrder = () => {
      fetchOrders();
    };

    socket.on("order:rider_assigned", onUpdateOrder);

    return () => {
      socket.off("order:rider_assigned", onUpdateOrder);
    };
  }, [socket]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-ink-soft">
        <Spinner className="h-4 w-4 text-brand-500" /> Loading orders...
      </div>
    );
  }

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completedOrders = orders.filter(
    (o) => !ACTIVE_STATUSES.includes(o.status)
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fresh-500 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-fresh-500" />
            </span>
            Live orders
          </h2>
          <p className="text-sm text-ink-soft">New orders appear here instantly.</p>
        </div>
        {!audioUnlocked ? (
          <button onClick={unlockAudio} className="btn btn-secondary btn-sm">
            <BiBell size={16} /> Enable sound alerts
          </button>
        ) : (
          <span className="badge bg-fresh-50 text-fresh-700">
            <BiBell /> Sound on
          </span>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-ink-soft">Active ({activeOrders.length})</h3>
        {activeOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-muted">
            No active orders. Keep your restaurant open to receive new ones.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeOrders.map((order) => (
              <OrderCard key={order._id} order={order} onStatusUpdate={fetchOrders} />
            ))}
          </div>
        )}
      </div>

      {completedOrders.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer list-none text-sm font-semibold text-ink-soft hover:text-brand-700">
            Completed ({completedOrders.length}) <span className="inline-block transition group-open:rotate-90">›</span>
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
            {completedOrders.map((order) => (
              <OrderCard key={order._id} order={order} onStatusUpdate={fetchOrders} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
};

export default RestaurantOrders;
