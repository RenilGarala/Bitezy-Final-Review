import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { utilsService } from "../config";
import toast from "react-hot-toast";
import { BiCheckCircle, BiErrorCircle, BiLoader } from "react-icons/bi";
import { useAppData } from "../context/AppContext";

type Status = "verifying" | "success" | "failed";

const OrderSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { fetchCart } = useAppData();

  const sessionId = params.get("session_id");
  const [status, setStatus] = useState<Status>(
    sessionId ? "verifying" : "failed"
  );
  const verifiedRef = useRef(false);

  useEffect(() => {
    // guard against StrictMode double-invocation
    if (!sessionId || verifiedRef.current) return;
    verifiedRef.current = true;

    const verifyPayment = async () => {
      try {
        await axios.post(`${utilsService}/api/payment/stripe/verify`, {
          sessionId,
        });

        setStatus("success");
        toast.success("Payment successful 🎉");
        // the payment consumer clears the cart asynchronously
        setTimeout(() => fetchCart(), 1500);
      } catch (error) {
        console.log(error);
        setStatus("failed");
        toast.error("Stripe verification failed");
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="card w-full max-w-md animate-fade-up space-y-4 p-8 text-center">
        {status === "verifying" && (
          <>
            <BiLoader size={48} className="mx-auto animate-spin text-brand-400" />
            <p className="text-ink-soft">Verifying your payment...</p>
          </>
        )}

        {status === "success" && (
          <>
            <BiCheckCircle size={64} className="mx-auto text-fresh-500" />
            <h1 className="text-2xl font-extrabold">
              Payment Successful 🎉
            </h1>
            <p className="text-sm text-ink-soft">
              Your order has been placed successfully
            </p>
          </>
        )}

        {status === "failed" && (
          <>
            <BiErrorCircle size={64} className="mx-auto text-red-500" />
            <h1 className="text-2xl font-extrabold">
              Payment not verified
            </h1>
            <p className="text-sm text-ink-soft">
              If money was deducted, it will reflect in your orders shortly.
            </p>
          </>
        )}

        {status !== "verifying" && (
          <div className="space-y-2 pt-2">
            <button
              className="btn btn-primary w-full"
              onClick={() => navigate("/orders")}
            >
              Your orders
            </button>
            <button
              className="btn btn-secondary w-full"
              onClick={() => navigate("/")}
            >
              Order more
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderSuccess;
