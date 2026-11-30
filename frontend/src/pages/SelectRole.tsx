import { useState } from "react";
import { useAppData } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { authService } from "../config";
import toast from "react-hot-toast";
import type { IconType } from "react-icons";
import { BiDish, BiStore } from "react-icons/bi";
import { MdOutlineDeliveryDining } from "react-icons/md";
import Logo from "../components/Logo";

type Role = "customer" | "rider" | "seller" | null;
const SelectRole = () => {
  const [role, setRole] = useState<Role>(null);
  const [saving, setSaving] = useState(false);
  const { setUser } = useAppData();
  const navigate = useNavigate();

  const roles: Role[] = ["customer", "rider", "seller"];

  const addRole = async () => {
    setSaving(true);
    try {
      const { data } = await axios.put(
        `${authService}/api/auth/add/role`,
        { role },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      localStorage.setItem("token", data.token);
      setUser(data.user);

      navigate("/", { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
      console.log(error);
    } finally {
      setSaving(false);
    }
  };
  const roleInfo: Record<string, { title: string; desc: string; icon: IconType }> = {
    customer: { title: "Order food", desc: "Browse restaurants and get food delivered", icon: BiDish },
    rider: { title: "Deliver with Bitezy", desc: "Earn by delivering orders near you", icon: MdOutlineDeliveryDining },
    seller: { title: "Partner your restaurant", desc: "List your menu and receive orders", icon: BiStore },
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-lg animate-fade-up">
        <div className="mb-8 flex justify-center">
          <Logo size="lg" />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold">How will you use Bitezy?</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Choose a role to personalise your experience. This can't be changed later.
          </p>

          <div className="mt-6 space-y-3" role="radiogroup">
            {roles.map((r) => {
              const info = roleInfo[r as string];
              const active = role === r;
              const Icon = info.icon;
              return (
                <button
                  key={r}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setRole(r)}
                  className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                    active
                      ? "border-brand-500 bg-brand-50 shadow-soft"
                      : "border-line bg-white hover:border-brand-200"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      active ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600"
                    }`}
                  >
                    <Icon size={24} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold">{info.title}</span>
                    <span className="block text-sm text-ink-soft">{info.desc}</span>
                  </span>
                  <span
                    className={`h-5 w-5 shrink-0 rounded-full border-2 transition ${
                      active ? "border-brand-600 bg-brand-600 ring-4 ring-brand-100" : "border-line"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button disabled={!role || saving} onClick={addRole} className="btn btn-primary mt-6 w-full">
            {saving ? "Saving..." : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectRole;
