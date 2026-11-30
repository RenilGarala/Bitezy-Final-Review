import { useNavigate, useParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect } from "react";
import { BiCheckCircle } from "react-icons/bi";
import { BsArrowRight } from "react-icons/bs";

const PaymentSuccess = () => {
  const { paymentId } = useParams<{ paymentId: string }>();
  const navigate = useNavigate();

  const { fetchCart } = useAppData();

  useEffect(() => {
    // payment consumer clears the cart asynchronously after verification
    const timer = setTimeout(() => fetchCart(), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md animate-fade-up space-y-5 p-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-fresh-50 ring-8 ring-fresh-50/50">
          <BiCheckCircle size={48} className="text-fresh-500" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">Payment successful</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Your order is placed 🎉 The restaurant has been notified.
          </p>
        </div>

        {paymentId && (
          <div className="rounded-xl bg-cream p-3 text-left">
            <p className="text-xs font-medium text-ink-muted">Payment ID</p>
            <p className="font-mono text-sm break-all text-ink">{paymentId}</p>
          </div>
        )}

        <div className="grid gap-2 pt-1">
          <button className="btn btn-primary w-full" onClick={() => navigate("/orders")}>
            Track your order <BsArrowRight size={16} />
          </button>
          <button className="btn btn-secondary w-full" onClick={() => navigate("/")}>
            Order more
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
