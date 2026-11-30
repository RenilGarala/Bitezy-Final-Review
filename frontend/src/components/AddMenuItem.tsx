import axios from "axios";
import { useState } from "react";
import { restaurantService } from "../config";
import toast from "react-hot-toast";
import { BiUpload } from "react-icons/bi";

const AddMenuItem = ({ onItemAdded }: { onItemAdded: () => void }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setImage(null);
  };

  const handleSubmit = async () => {
    if (!name || !price || !image) {
      toast.error("Name, price and image are required");
      return;
    }

    if (Number(price) <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("file", image);

    try {
      setLoading(true);
      await axios.post(`${restaurantService}/api/item/new`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      toast.success("Item added successfully");
      resetForm();
      onItemAdded();
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to add item");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h2 className="text-lg font-bold">Add a new dish</h2>
        <p className="text-sm text-ink-soft">It will appear on your menu right away.</p>
      </div>
      <div>
        <label htmlFor="i-name" className="label">Dish name</label>
        <input
          id="i-name"
          type="text"
          placeholder="e.g. Paneer Butter Masala"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="i-desc" className="label">Description</label>
        <textarea
          id="i-desc"
          rows={3}
          placeholder="Ingredients, taste, portion size..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="i-price" className="label">Price (₹)</label>
        <input
          id="i-price"
          type="number"
          min={1}
          placeholder="199"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="input"
        />
      </div>

      <label className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-line p-5 transition hover:border-brand-300 hover:bg-brand-50/50">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <BiUpload size={22} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">
            {image ? image.name : "Upload dish photo"}
          </span>
          <span className="block text-xs text-ink-muted">A square photo looks best</span>
        </span>
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => setImage(e.target.files?.[0] || null)}
        />
      </label>

      <button disabled={loading} onClick={handleSubmit} className="btn btn-primary w-full">
        {loading ? "Adding..." : "Add to menu"}
      </button>
    </div>
  );
};

export default AddMenuItem;
