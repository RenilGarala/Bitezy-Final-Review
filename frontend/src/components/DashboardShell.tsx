import type { ReactNode } from "react";
import { BiLogOut } from "react-icons/bi";
import Logo from "./Logo";
import { useAppData } from "../context/AppContext";

interface Props {
  title: string;
  subtitle?: string;
  roleLabel: string;
  onLogout: () => void;
  children: ReactNode;
}

/** Shared top bar + layout for seller, rider and admin workspaces. */
const DashboardShell = ({ title, subtitle, roleLabel, onLogout, children }: Props) => {
  const { user } = useAppData();
  const initial = user?.name?.charAt(0).toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
        <div className="container-app flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <span className="badge hidden bg-brand-50 text-brand-700 sm:inline-flex">
              {roleLabel}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user?.name}</p>
              <p className="text-xs text-ink-muted">{user?.email}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">
              {initial}
            </span>
            <button onClick={onLogout} className="btn btn-ghost btn-sm" aria-label="Log out">
              <BiLogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-app animate-fade-up py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
};

export default DashboardShell;
