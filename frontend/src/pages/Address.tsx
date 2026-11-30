import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { restaurantService } from "../config";
import L from "leaflet";
import { LuLocateFixed } from "react-icons/lu";
import { BiHomeAlt, BiLoader, BiMapPin, BiPlus, BiTrash } from "react-icons/bi";
import { useAppData } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
// 🔧 Fix leaflet marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});
interface Address {
  _id: string;
  formattedAddress: string;
  mobile: number;
}
// 📍 Click-to-select location
const LocationPicker = ({
  setLocation,
}: {
  setLocation: (lat: number, lng: number) => void;
}) => {
  useMapEvents({
    click(e) {
      setLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};
// 🎯 Locate me button
const LocateMeButton = ({
  onLocate,
}: {
  onLocate: (lat: number, lng: number) => void;
}) => {
  const map = useMap();
  const locateUser = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        map.flyTo([latitude, longitude], 16, { animate: true });
        onLocate(latitude, longitude);
      },
      () => toast.error("Location permission denied")
    );
  };
  return (
    <button
      type="button"
      onClick={(e) => {
        // don't let the click fall through to the map's click handler
        e.stopPropagation();
        locateUser();
      }}
      className="btn btn-secondary btn-sm absolute top-3 right-3 z-[400]"
    >
      <LuLocateFixed size={16} />
      Use current location
    </button>
  );
};
const AddAddressPage = () => {
  const { location, cart } = useAppData();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  // 📋 Form state
  const [mobile, setMobile] = useState("");
  const [formattedAddress, setFormattedAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  // 🌍 Reverse geocoding
  const fetchFormattedAddress = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      setFormattedAddress(data.display_name || "");
    } catch {
      toast.error("Failed to fetch address");
    }
  };
  const setLocation = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    fetchFormattedAddress(lat, lng);
  };
  // 📡 Fetch addresses
  const fetchAddresses = async () => {
    try {
      const { data } = await axios.get(`${restaurantService}/api/address/all`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setAddresses(data || []);
    } catch {
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAddresses();
  }, []);
  // ➕ Add address
  const addAddress = async () => {
    if (latitude === null || longitude === null || !formattedAddress) {
      toast.error("Please select location on map");
      return;
    }

    if (!/^\d{10}$/.test(mobile)) {
      toast.error("Please enter a valid 10 digit mobile number");
      return;
    }
    try {
      setAdding(true);
      await axios.post(
        `${restaurantService}/api/address/new`,
        {
          formattedAddress,
          mobile,
          latitude,
          longitude,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Address added");
      setMobile("");
      setFormattedAddress("");

      setLatitude(null);
      setLongitude(null);
      fetchAddresses();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed");
    } finally {
      setAdding(false);
    }
  };
  // 🗑 Delete address
  const deleteAddress = async (id: string) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      setDeletingId(id);
      await axios.delete(`${restaurantService}/api/address/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      toast.success("Address deleted");
      fetchAddresses();
    } catch {
      toast.error("Failed to delete address");
    } finally {
      setDeletingId(null);
    }
  };
  return (
    <div className="container-app max-w-5xl animate-fade-up py-6 sm:py-10">
      <p className="eyebrow mb-1">Delivery</p>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Your addresses</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Tap on the map to drop a pin, or use your current location.
      </p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="card space-y-4 p-4 sm:p-5">
          <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-line sm:h-[420px]">
            <MapContainer
              center={[
                latitude ?? location?.latitude ?? 28.6139,
                longitude ?? location?.longitude ?? 77.209,
              ]}
              zoom={13}
              className="h-full w-full"
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <LocationPicker setLocation={setLocation} />
              <LocateMeButton onLocate={setLocation} />
              {latitude && longitude && <Marker position={[latitude, longitude]} />}
            </MapContainer>
          </div>

          {formattedAddress ? (
            <div className="flex items-start gap-2 rounded-xl bg-fresh-50 p-3 text-sm text-fresh-700">
              <BiMapPin className="mt-0.5 shrink-0" size={18} />
              <span>{formattedAddress}</span>
            </div>
          ) : (
            <p className="rounded-xl bg-cream p-3 text-sm text-ink-muted">
              No location selected yet.
            </p>
          )}

          <div>
            <label htmlFor="mobile" className="label">Mobile number</label>
            <input
              id="mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              className="input"
            />
          </div>

          <button disabled={adding} onClick={addAddress} className="btn btn-primary w-full">
            {adding ? <BiLoader className="animate-spin" /> : <BiPlus />}
            Save address
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Saved addresses</h2>
          {loading ? (
            <>
              <div className="skeleton h-20" />
              <div className="skeleton h-20" />
            </>
          ) : addresses.length === 0 ? (
            <div className="card p-6 text-center text-sm text-ink-muted">
              No addresses saved yet.
            </div>
          ) : (
            addresses.map((addr) => (
              <div key={addr._id} className="card flex items-start justify-between gap-3 p-4">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <BiHomeAlt size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold">{addr.formattedAddress}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">📞 {addr.mobile}</p>
                  </div>
                </div>
                <button
                  onClick={() => deleteAddress(addr._id)}
                  disabled={deletingId === addr._id}
                  className="btn-icon shrink-0 hover:border-red-200 hover:text-red-600"
                  aria-label="Delete address"
                >
                  {deletingId === addr._id ? (
                    <BiLoader size={16} className="animate-spin" />
                  ) : (
                    <BiTrash size={16} />
                  )}
                </button>
              </div>
            ))
          )}

          {cart && cart.length > 0 && addresses.length > 0 && (
            <button onClick={() => navigate("/checkout")} className="btn btn-outline w-full">
              Continue to checkout
            </button>
          )}
        </section>
      </div>
    </div>
  );
};

export default AddAddressPage;
