import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import { BiChevronRight, BiLogOut, BiMapPin, BiPackage } from "react-icons/bi";
import { CgShoppingCart } from "react-icons/cg";

const Account = () => {
  const { user, logout } = useAppData();

  const firstLetter = user?.name.charAt(0).toUpperCase();

  const navigate = useNavigate();

  const logoutHandler = () => {
    logout();
    navigate("/login");
    toast.success("Logged out successfully");
  };
  const items = [
    { icon: BiPackage, label: "Your orders", desc: "Track active orders and view history", to: "/orders" },
    { icon: BiMapPin, label: "Saved addresses", desc: "Manage where we deliver", to: "/address" },
    { icon: CgShoppingCart, label: "Cart", desc: "Review items before checkout", to: "/cart" },
  ];

  return (
    <div className="container-app max-w-2xl animate-fade-up py-6 sm:py-10">
      <div className="card overflow-hidden">
        <div className="relative bg-gradient-to-br from-brand-500 to-brand-700 px-6 pt-8 pb-14">
          <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-sun-400/30 blur-2xl" />
          <p className="relative text-sm font-medium text-white/80">My account</p>
        </div>
        <div className="-mt-10 flex flex-wrap items-end gap-4 px-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-sun-400 to-brand-500 text-3xl font-extrabold text-white shadow-lift">
            {firstLetter}
          </div>
          <div className="pb-1">
            <h1 className="text-xl font-extrabold">{user?.name}</h1>
            <p className="text-sm text-ink-soft">{user?.email}</p>
          </div>
        </div>

        <nav className="mt-6 divide-y divide-line border-t border-line">
          {items.map((it) => (
            <button
              key={it.to}
              onClick={() => navigate(it.to)}
              className="group flex w-full cursor-pointer items-center gap-4 px-6 py-4 text-left transition hover:bg-cream"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <it.icon size={20} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{it.label}</span>
                <span className="block text-sm text-ink-soft">{it.desc}</span>
              </span>
              <BiChevronRight className="text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand-600" size={20} />
            </button>
          ))}
          <button
            onClick={logoutHandler}
            className="flex w-full cursor-pointer items-center gap-4 px-6 py-4 text-left text-red-600 transition hover:bg-red-50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
              <BiLogOut size={20} />
            </span>
            <span className="font-semibold">Log out</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Account;
