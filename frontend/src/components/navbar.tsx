import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import { CgShoppingCart } from "react-icons/cg";
import { BiMapPin, BiSearch, BiMenu, BiX, BiPackage, BiUser } from "react-icons/bi";
import Logo from "./Logo";

const Navbar = () => {
  const { isAuth, city, quauntity, user } = useAppData();
  const currLocation = useLocation();
  const isHomePage = currLocation.pathname === "/";

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isHomePage) return;

    const timer = setTimeout(() => {
      if (search) {
        setSearchParams({ search });
      } else {
        setSearchParams({});
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search, isHomePage]);

  // close the mobile menu on navigation
  useEffect(() => setMenuOpen(false), [currLocation.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-brand-50 hover:text-brand-700"
    }`;

  const searchBox = (
    <div className="flex w-full items-center rounded-2xl border border-line bg-white shadow-soft focus-within:border-brand-300 focus-within:ring-4 focus-within:ring-brand-100">
      <div className="flex max-w-[45%] items-center gap-1.5 border-r border-line py-2.5 pr-3 pl-4 text-ink">
        <BiMapPin className="h-4 w-4 shrink-0 text-brand-500" />
        <span className="truncate text-sm font-medium">{city}</span>
      </div>
      <div className="flex flex-1 items-center gap-2 px-3">
        <BiSearch className="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          type="search"
          aria-label="Search restaurants"
          placeholder="Search restaurants..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-ink-muted"
        />
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Bitezy home" className="shrink-0">
          <Logo />
        </Link>

        {isHomePage && <div className="hidden max-w-xl flex-1 md:block">{searchBox}</div>}

        <nav className="flex items-center gap-1">
          {isAuth && (
            <NavLink to="/orders" className={(p) => `${navLinkClass(p)} hidden md:flex`}>
              <BiPackage size={18} /> Orders
            </NavLink>
          )}

          <Link
            to="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-brand-50 hover:text-brand-600"
            aria-label={`Cart, ${quauntity} items`}
          >
            <CgShoppingCart className="h-6 w-6" />
            {quauntity > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white ring-2 ring-white">
                {quauntity}
              </span>
            )}
          </Link>

          {isAuth ? (
            <Link
              to="/account"
              className="ml-1 hidden items-center gap-2 rounded-full border border-line py-1 pr-3 pl-1 transition hover:border-brand-200 md:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[120px] truncate text-sm font-semibold">
                {user?.name?.split(" ")[0]}
              </span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm ml-1 hidden md:inline-flex">
              Log in
            </Link>
          )}

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-brand-50 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <BiX size={24} /> : <BiMenu size={24} />}
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div className="animate-fade-up border-t border-line bg-white md:hidden">
          <nav className="container-app flex flex-col gap-1 py-3">
            {isAuth ? (
              <>
                <NavLink to="/" end className={navLinkClass}>
                  <BiSearch size={18} /> Restaurants
                </NavLink>
                <NavLink to="/orders" className={navLinkClass}>
                  <BiPackage size={18} /> My orders
                </NavLink>
                <NavLink to="/address" className={navLinkClass}>
                  <BiMapPin size={18} /> Addresses
                </NavLink>
                <NavLink to="/account" className={navLinkClass}>
                  <BiUser size={18} /> Account
                </NavLink>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Log in
              </Link>
            )}
          </nav>
        </div>
      )}

      {isHomePage && <div className="container-app pb-3 md:hidden">{searchBox}</div>}
    </header>
  );
};

export default Navbar;
