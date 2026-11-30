import { useEffect, useRef, useState } from "react";
import { useAppData } from "../context/AppContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { riderService } from "../config";
import toast from "react-hot-toast";
import { BiUpload } from "react-icons/bi";
import type { IOrder } from "../types";
import audio from "../assets/faaah.mp3";
import RiderOrderRequest from "../components/RiderOrderRequest";
import RiderCurrentOrder from "../components/RiderCurrentOrder";
import RiderOrderMap from "../components/RiderOrderMap";
import DashboardShell from "../components/DashboardShell";
import { EmptyState, PageLoader } from "../components/ui";
import { MdOutlineDeliveryDining } from "react-icons/md";
import {
  BiBell,
  BiCheckShield,
  BiInfoCircle,
  BiPowerOff,
  BiTimeFive,
} from "react-icons/bi";

interface IRider {
  _id: string;
  phoneNumber: string;
  aadharNumber: string;
  drivingLicenseNumber: string;
  picture: string;
  isVerified: boolean;
  isAvailble: boolean;
}

const RiderDashboard = () => {
  const { user, logout } = useAppData();
  const { socket } = useSocket();

  const [profile, setProfile] = useState<IRider | null>(null);
  const [loading, setLoading] = useState(true);

  const [toggling, setToggling] = useState(false);

  const [incomingOrders, setIncomingOrders] = useState<string[]>([]);
  const [currentOrder, setCurrentOrder] = useState<IOrder | null>(null);

  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(audio);
    audioRef.current.preload = "auto";
  }, []);

  const unlockAudio = async () => {
    try {
      if (!audioRef.current) return;
      await audioRef.current.play();
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setAudioUnlocked(true);
      toast.success("Sound Enabled");
    } catch (error) {
      toast.error("Tap again to enable sound");
    }
  };

  useEffect(() => {
    if (!socket) return;

    const onOrderAvailable = ({ orderId }: { orderId: string }) => {
      setIncomingOrders((prev) =>
        prev.includes(orderId) ? prev : [...prev, orderId]
      );

      if (audioUnlocked && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }

      setTimeout(() => {
        setIncomingOrders((prev) => prev.filter((id) => id !== orderId));
      }, 10000);
    };

    socket.on("order:available", onOrderAvailable);

    return () => {
      socket.off("order:available", onOrderAvailable);
    };
  }, [socket, audioUnlocked]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`${riderService}/api/rider/myprofile`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setProfile(data || null);
    } catch (error) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "rider") fetchProfile();
    else setLoading(false);
  }, [user]);

  const fetchCurrentOrder = async () => {
    try {
      const { data } = await axios.get(
        `${riderService}/api/rider/order/current`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setCurrentOrder(data.order || null);
    } catch (error) {
      console.log(error);
      setCurrentOrder(null);
    }
  };

  useEffect(() => {
    fetchCurrentOrder();
  }, []);

  // Refresh the active order when the restaurant/customer side changes it
  useEffect(() => {
    if (!socket) return;
    const refresh = () => fetchCurrentOrder();
    socket.on("order:rider_assigned", refresh);
    return () => {
      socket.off("order:rider_assigned", refresh);
    };
  }, [socket]);

  const geoErrorMessage = (err: GeolocationPositionError) =>
    err.code === err.PERMISSION_DENIED
      ? "Location permission denied. Please allow location access."
      : "Unable to get your location. Please try again.";

  const toggleAvailiblity = async () => {
    if (!navigator.geolocation) {
      toast.error("Location Access Required");
      return;
    }

    setToggling(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        await axios.patch(
          `${riderService}/api/rider/toggle`,
          {
            isAvailble: !profile?.isAvailble,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        toast.success(
          profile?.isAvailble ? "You are offline" : "You are online"
        );
        fetchProfile();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Something went wrong");
      } finally {
        setToggling(false);
      }
    },
    (err) => {
      toast.error(geoErrorMessage(err));
      setToggling(false);
    });
  };

  const [phoneNumber, setPhoneNumber] = useState("");
  const [aadharNumber, setaadharNumber] = useState("");
  const [drivingLicenseNumber, setDrivingLicenseNumber] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!navigator.geolocation) {
      toast.error("Location Access Required");
      return;
    }

    if (!phoneNumber || !aadharNumber || !drivingLicenseNumber || !image) {
      toast.error("All fields and your photo are required");
      return;
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      toast.error("Contact number must be 10 digits");
      return;
    }

    if (!/^\d{12}$/.test(aadharNumber)) {
      toast.error("Aadhar number must be 12 digits");
      return;
    }

    setSubmitting(true);

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const formData = new FormData();

      formData.append("phoneNumber", phoneNumber);
      formData.append("aadharNumber", aadharNumber);
      formData.append("drivingLicenseNumber", drivingLicenseNumber);
      formData.append("latitude", pos.coords.latitude.toString());
      formData.append("longitude", pos.coords.longitude.toString());

      if (image) {
        formData.append("file", image);
      }

      try {
        const { data } = await axios.post(
          `${riderService}/api/rider/new`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        toast.success(data.message);
        fetchProfile();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Something went wrong");
      } finally {
        setSubmitting(false);
      }
    },
    (err) => {
      toast.error(geoErrorMessage(err));
      setSubmitting(false);
    });
  };

  const logoutHandler = () => {
    logout();
    toast.success("Logged out successfully");
  };

  if (user?.role !== "rider") {
    return (
      <EmptyState icon={MdOutlineDeliveryDining} title="You are not registered as a rider" />
    );
  }

  if (loading) {
    return <PageLoader label="Loading rider details..." />;
  }

  if (!profile)
    return (
      <DashboardShell
        title="Become a Bitezy rider"
        subtitle="Complete your profile. Our team will verify it before you can go online."
        roleLabel="Delivery partner"
        onLogout={logoutHandler}
      >
        <div className="card mx-auto max-w-xl space-y-5 p-6 sm:p-8">
          <div>
            <label htmlFor="rd-phone" className="label">Contact number</label>
            <input
              id="rd-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="rd-aadhar" className="label">Aadhaar number</label>
            <input
              id="rd-aadhar"
              type="text"
              inputMode="numeric"
              maxLength={12}
              placeholder="12-digit Aadhaar number"
              value={aadharNumber}
              onChange={(e) => setaadharNumber(e.target.value.replace(/\D/g, ""))}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="rd-dl" className="label">Driving licence number</label>
            <input
              id="rd-dl"
              type="text"
              placeholder="e.g. GJ01 20230001234"
              value={drivingLicenseNumber}
              onChange={(e) => setDrivingLicenseNumber(e.target.value)}
              className="input"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-line p-5 transition hover:border-brand-300 hover:bg-brand-50/50">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <BiUpload size={22} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                {image ? image.name : "Upload your photo"}
              </span>
              <span className="block text-xs text-ink-muted">A clear, front-facing photo</span>
            </span>
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setImage(e.target.files?.[0] || null)}
            />
          </label>

          <button className="btn btn-primary w-full" disabled={submitting} onClick={handleSubmit}>
            {submitting ? "Submitting..." : "Submit for verification"}
          </button>
        </div>
      </DashboardShell>
    );

  return (
    <DashboardShell
      title={currentOrder ? "Delivery in progress" : profile.isAvailble ? "You're online" : "You're offline"}
      subtitle={
        currentOrder
          ? "Head to the restaurant, then deliver to the customer."
          : profile.isAvailble
          ? "Stay near a restaurant hotspot to receive delivery requests."
          : "Go online to start receiving delivery requests."
      }
      roleLabel="Delivery partner"
      onLogout={logoutHandler}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="card p-5 text-center">
            <img
              src={profile.picture}
              className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-brand-50"
              alt={user?.name}
            />
            <p className="mt-3 text-lg font-bold">{user?.name}</p>
            <p className="text-sm text-ink-soft">{profile.phoneNumber}</p>

            <div className="mt-3 flex justify-center gap-2">
              <span
                className={`badge ${
                  profile.isVerified ? "bg-fresh-50 text-fresh-700" : "bg-sun-100 text-sun-600"
                }`}
              >
                {profile.isVerified ? <BiCheckShield /> : <BiTimeFive />}
                {profile.isVerified ? "Verified" : "Pending verification"}
              </span>
              <span
                className={`badge ${
                  profile.isAvailble ? "bg-fresh-50 text-fresh-700" : "bg-gray-100 text-ink-soft"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {profile.isAvailble ? "Online" : "Offline"}
              </span>
            </div>

            {!profile.isVerified && (
              <p className="mt-4 rounded-xl bg-sun-100 p-3 text-sm text-sun-600">
                Your profile is awaiting admin verification.
              </p>
            )}

            {profile.isVerified && !currentOrder && (
              <button
                onClick={toggleAvailiblity}
                disabled={toggling}
                className={`btn mt-5 w-full ${profile.isAvailble ? "btn-dark" : "btn-success"}`}
              >
                <BiPowerOff size={18} />
                {toggling ? "Updating..." : profile.isAvailble ? "Go offline" : "Go online"}
              </button>
            )}
          </div>

          <div className="card flex items-start gap-3 p-4 text-sm text-ink-soft">
            <BiInfoCircle className="mt-0.5 shrink-0 text-brand-500" size={18} />
            <p>
              Stay within <b className="text-ink">500 m</b> of a restaurant (a hotspot) while
              online to receive orders.
            </p>
          </div>

          {!audioUnlocked ? (
            <button onClick={unlockAudio} className="btn btn-secondary w-full">
              <BiBell size={16} /> Enable sound alerts
            </button>
          ) : (
            <p className="flex items-center justify-center gap-2 text-sm font-medium text-fresh-700">
              <BiBell /> Sound alerts on
            </p>
          )}
        </aside>

        <section className="space-y-4">
          {profile.isAvailble && incomingOrders.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Incoming requests</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {incomingOrders.map((id) => (
                  <RiderOrderRequest
                    key={id}
                    orderId={id}
                    onAccepted={() => {
                      fetchProfile();
                      fetchCurrentOrder();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {currentOrder ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 [&>*]:min-w-0">
              <RiderCurrentOrder order={currentOrder} onStatusUpdate={fetchCurrentOrder} />
              <div className="card overflow-hidden p-3">
                <RiderOrderMap order={currentOrder} />
              </div>
            </div>
          ) : (
            incomingOrders.length === 0 && (
              <div className="card">
                <EmptyState
                  icon={MdOutlineDeliveryDining}
                  title={profile.isAvailble ? "Waiting for orders..." : "No active delivery"}
                  description={
                    profile.isAvailble
                      ? "New delivery requests near you will pop up here."
                      : profile.isVerified
                      ? "Go online to start receiving delivery requests."
                      : "Once verified, you can go online and start earning."
                  }
                />
              </div>
            )
          )}
        </section>
      </div>
    </DashboardShell>
  );
};

export default RiderDashboard;
