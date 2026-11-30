import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../config";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";
import { useAppData } from "../context/AppContext";
import Logo from "../components/Logo";
import { Spinner } from "../components/ui";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { setUser, setIsAuth } = useAppData();

  const responseGoogle = async (authResult: any) => {
    if (!authResult?.code) {
      console.log("Google auth error:", authResult);
      toast.error(
        authResult?.error_description ||
          authResult?.error ||
          "Google sign-in was cancelled or failed"
      );
      return;
    }

    setLoading(true);
    try {
      const result = await axios.post(`${authService}/api/auth/login`, {
        code: authResult["code"],
      });

      localStorage.setItem("token", result.data.token);
      toast.success(result.data.message);
      setLoading(false);
      setUser(result.data.user);
      setIsAuth(true);
      navigate("/");
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || "Problem while login");
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    onNonOAuthError: (err) => {
      console.log("Google popup error:", err);
      if (err.type === "popup_failed_to_open") {
        toast.error(
          "Popup was blocked. Allow popups for localhost:5173 and try again."
        );
      } else if (err.type === "popup_closed") {
        toast.error("Google sign-in window was closed before finishing.");
      } else {
        toast.error("Could not open Google sign-in. Try Chrome.");
      }
    },
    flow: "auth-code",
  });
  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-sun-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <Logo size="lg" light />
        <div className="relative space-y-6">
          <h2 className="text-5xl leading-[1.05] font-extrabold text-white">
            Cravings,
            <br />
            delivered in a bite.
          </h2>
          <p className="max-w-md text-lg text-white/85">
            Discover the best restaurants around you and track every order live,
            from kitchen to doorstep.
          </p>
          <div className="flex flex-wrap gap-3">
            {["Live order tracking", "Secure payments", "Local favourites"].map((t) => (
              <span key={t} className="rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur">
                {t}
              </span>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-white/70">© {new Date().getFullYear()} Bitezy</p>
      </div>

      {/* Sign-in panel */}
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="mb-10 flex justify-center lg:hidden">
            <Logo size="lg" />
          </div>
          <div className="card p-8">
            <h1 className="text-2xl font-extrabold">Welcome to Bitezy</h1>
            <p className="mt-1.5 text-sm text-ink-soft">
              Log in or create an account to start ordering.
            </p>

            <button
              onClick={() => googleLogin()}
              disabled={loading}
              className="btn btn-secondary mt-8 w-full py-3.5"
            >
              {loading ? <Spinner className="h-5 w-5 text-brand-500" /> : <FcGoogle size={20} />}
              {loading ? "Signing you in..." : "Continue with Google"}
            </button>

            <p className="mt-6 text-center text-xs leading-relaxed text-ink-muted">
              By continuing, you agree to our{" "}
              <span className="font-medium text-brand-700">Terms of Service</span> and{" "}
              <span className="font-medium text-brand-700">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
