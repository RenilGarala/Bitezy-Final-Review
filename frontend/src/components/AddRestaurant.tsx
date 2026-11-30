import { useState } from "react";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import axios from "axios";
import { restaurantService } from "../config";
import { BiMapPin, BiUpload } from "react-icons/bi";

interface props {
  fetchMyRestaurant: () => Promise<void>;
}

const AddRestaurant = ({ fetchMyRestaurant }: props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { loadingLocation, location } = useAppData();

  const handleSubmit = async () => {
    if (!name || !image || !phone) {
      toast.error("Name, contact number and image are required");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      toast.error("Contact number must be 10 digits");
      return;
    }

    if (!location) {
      toast.error("Please allow location access to add your restaurant");
      return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("description", description);
    formData.append("latitude", String(location.latitude));
    formData.append("longitude", String(location.longitude));
    formData.append("formattedAddress", location.formattedAddress);
    formData.append("file", image);
    formData.append("phone", phone);

    try {
      setSubmitting(true);
      await axios.post(`${restaurantService}/api/restaurant/new`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      toast.success("Restaurant Added successfully");
      fetchMyRestaurant();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="r-name" className="label">Restaurant name</label>
          <input
            id="r-name"
            type="text"
            placeholder="e.g. The Spice Kitchen"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-phone" className="label">Contact number</label>
          <input
            id="r-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            className="input"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-desc" className="label">Description</label>
          <textarea
            id="r-desc"
            rows={3}
            placeholder="What makes your food special?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-line p-5 transition hover:border-brand-300 hover:bg-brand-50/50">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <BiUpload size={22} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">
            {image ? image.name : "Upload a cover photo"}
          </span>
          <span className="block text-xs text-ink-muted">JPG or PNG, landscape works best</span>
        </span>
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => setImage(e.target.files?.[0] || null)}
        />
      </label>

      <div className="flex items-start gap-3 rounded-xl bg-cream p-4">
        <BiMapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
        <div className="text-sm">
          <p className="font-semibold">Restaurant location</p>
          <p className="text-ink-soft">
            {loadingLocation
              ? "Fetching your location..."
              : location?.formattedAddress || "Location not available – please allow location access"}
          </p>
        </div>
      </div>

      <button className="btn btn-primary w-full" disabled={submitting} onClick={handleSubmit}>
        {submitting ? "Submitting..." : "Submit for verification"}
      </button>
      <p className="text-center text-xs text-ink-muted">
        Our team verifies new restaurants before they appear to customers.
      </p>
    </div>
  );
};

export default AddRestaurant;
