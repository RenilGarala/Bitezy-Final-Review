import { useNavigate } from "react-router-dom";
import { BiTimeFive, BiMapPin } from "react-icons/bi";

type props = {
  id: string;
  image: string;
  name: string;
  distance: string;
  isOpen: boolean;
};

const RestaurantCard = ({ id, image, name, distance, isOpen }: props) => {
  const navigate = useNavigate();
  // rough ETA: prep time + ~4 min per km
  const eta = Math.round(20 + Number(distance) * 4);

  return (
    <button
      type="button"
      className="group card card-hover w-full cursor-pointer overflow-hidden text-left"
      onClick={() => navigate(`/restaurant/${id}`)}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-50">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
            !isOpen ? "grayscale" : ""
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <span
          className={`badge absolute top-3 left-3 shadow-soft ${
            isOpen ? "bg-white text-fresh-700" : "bg-ink/80 text-white"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-fresh-500" : "bg-white/70"}`} />
          {isOpen ? "Open" : "Closed"}
        </span>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="truncate text-base font-bold transition group-hover:text-brand-700">
          {name}
        </h3>
        <div className="flex items-center gap-3 text-xs font-medium text-ink-soft">
          <span className="flex items-center gap-1">
            <BiMapPin className="text-brand-500" size={14} /> {distance} km
          </span>
          <span className="h-1 w-1 rounded-full bg-line" />
          <span className="flex items-center gap-1">
            <BiTimeFive className="text-brand-500" size={14} /> {eta}–{eta + 10} min
          </span>
        </div>
      </div>
    </button>
  );
};

export default RestaurantCard;
