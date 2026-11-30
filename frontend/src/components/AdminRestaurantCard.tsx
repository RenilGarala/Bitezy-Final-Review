import axios from "axios";
import { adminService } from "../config";
import toast from "react-hot-toast";
import { BiCheckShield, BiMapPin, BiPhone } from "react-icons/bi";

const AdminRestaurantCard = ({
  restaurant,
  onVerify,
}: {
  restaurant: any;
  onVerify: () => void;
}) => {
  const verify = async () => {
    try {
      await axios.patch(
        `${adminService}/api/v1/verify/restaurant/${restaurant._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Restaurant verified");
      onVerify();
    } catch (error) {
      toast.error("Failed to verify restaurant");
    }
  };
  return (
    <div className="card card-hover overflow-hidden">
      <img src={restaurant.image} className="aspect-[16/9] w-full object-cover" alt={restaurant.name} />
      <div className="space-y-3 p-5">
        <div>
          <h3 className="font-bold">{restaurant.name}</h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">
            {restaurant.description || "No description"}
          </p>
        </div>
        <div className="space-y-1.5 text-sm text-ink-soft">
          <p className="flex items-center gap-2">
            <BiPhone className="text-brand-500" /> {restaurant.phone}
          </p>
          <p className="flex items-start gap-2">
            <BiMapPin className="mt-0.5 shrink-0 text-brand-500" />
            <span className="line-clamp-2">{restaurant.autoLocation?.formattedAddress || "—"}</span>
          </p>
        </div>
        <button className="btn btn-success w-full" onClick={verify}>
          <BiCheckShield size={18} /> Verify restaurant
        </button>
      </div>
    </div>
  );
};

export default AdminRestaurantCard;
