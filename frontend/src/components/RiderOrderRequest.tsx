import { useEffect, useRef, useState } from "react";
import { riderService } from "../config";
import axios from "axios";
import toast from "react-hot-toast";

interface Props {
  orderId: string;
  onAccepted: () => void;
}

const RiderOrderRequest = ({ orderId, onAccepted }: Props) => {
  const [accepting, setAccepting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10);

  // Keep latest callback without restarting the countdown on every parent render
  const onAcceptedRef = useRef(onAccepted);
  useEffect(() => {
    onAcceptedRef.current = onAccepted;
  }, [onAccepted]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) onAcceptedRef.current();
  }, [secondsLeft]);

  const acceptOrder = async () => {
    setAccepting(true);
    try {
      await axios.post(
        `${riderService}/api/rider/accept/${orderId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      toast.success("Order Accepted");
      onAccepted();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
      onAccepted();
    } finally {
      setAccepting(false);
    }
  };
  return (
    <div className="card animate-fade-up space-y-3 border-2 border-fresh-500/40 p-4">
      <div className="flex items-center justify-between">
        <span className="badge bg-fresh-50 text-fresh-700">New delivery request</span>
        <span className="text-xs font-bold text-brand-700">{secondsLeft}s</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-cream">
        <div
          className="h-full rounded-full bg-brand-500 transition-all duration-1000 ease-linear"
          style={{ width: `${(secondsLeft / 10) * 100}%` }}
        />
      </div>
      <p className="text-sm text-ink-soft">
        Order <b className="text-ink">#{orderId.slice(-6).toUpperCase()}</b>
      </p>
      <button
        disabled={accepting || secondsLeft === 0}
        onClick={acceptOrder}
        className="btn btn-success w-full"
      >
        {accepting ? "Accepting..." : "Accept order"}
      </button>
    </div>
  );
};

export default RiderOrderRequest;
