import { Link } from "react-router-dom";
import { FiInstagram, FiTwitter, FiFacebook } from "react-icons/fi";
import Logo from "./Logo";

const Footer = () => (
  <footer className="mt-16 border-t border-line bg-white">
    <div className="container-app grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-3 lg:col-span-2">
        <Logo />
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
          Your favourite local restaurants, delivered hot and fresh. Real-time
          tracking from kitchen to doorstep.
        </p>
        <div className="flex gap-2 pt-2">
          {[FiInstagram, FiTwitter, FiFacebook].map((Icon, i) => (
            <span
              key={i}
              className="btn-icon"
              aria-hidden="true"
            >
              <Icon size={16} />
            </span>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-bold">Explore</h4>
        <ul className="space-y-2 text-sm text-ink-soft">
          <li><Link className="hover:text-brand-600" to="/">Restaurants</Link></li>
          <li><Link className="hover:text-brand-600" to="/orders">My orders</Link></li>
          <li><Link className="hover:text-brand-600" to="/cart">Cart</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-bold">Account</h4>
        <ul className="space-y-2 text-sm text-ink-soft">
          <li><Link className="hover:text-brand-600" to="/account">Profile</Link></li>
          <li><Link className="hover:text-brand-600" to="/address">Saved addresses</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-line">
      <p className="container-app py-5 text-xs text-ink-muted">
        © {new Date().getFullYear()} Bitezy. Made with care for food lovers.
      </p>
    </div>
  </footer>
);

export default Footer;
