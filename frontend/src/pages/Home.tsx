import { Link, useSearchParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import type { IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import RestaurantCard from "../components/RestaurantCard";
import { EmptyState, SectionHeading } from "../components/ui";
import {
  BiCurrentLocation,
  BiMap,
  BiRightArrowAlt,
  BiShieldQuarter,
  BiStore,
  BiTimeFive,
} from "react-icons/bi";

const Home = () => {
  const { location, loadingLocation, city, user } = useAppData();
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search") || "";

  const [restaurants, setRestaurants] = useState<IRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const getDistanceKm = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return +(R * c).toFixed(2);
  };

  const fetchRestaurants = async () => {
    if (!location?.latitude || !location?.longitude) {
      return;
    }

    try {
      setLoading(true);

      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/all`,
        {
          params: {
            latitude: location.latitude,
            longitude: location.longitude,
            search,
          },
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setRestaurants(data.restaurants ?? []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, [location, search]);

  const hero = (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-br from-brand-50 via-cream to-sun-100/60">
      <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-sun-300/40 blur-3xl" />
      <div className="container-app relative grid grid-cols-[minmax(0,1fr)] items-center gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="animate-fade-up space-y-5">
          <span className="badge bg-white text-brand-700 shadow-soft">
            <BiTimeFive /> {location ? `Delivering near ${city}` : "Hot food, delivered fast"}
          </span>
          <h1 className="text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-6xl">
            {user?.name ? `Hungry, ${user.name.split(" ")[0]}?` : "Hungry?"}
            <br />
            <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
              Bitezy has you covered.
            </span>
          </h1>
          <p className="max-w-lg text-base text-ink-soft sm:text-lg">
            Order from the best local kitchens and follow your food live, from
            the stove to your door.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#restaurants" className="btn btn-primary">
              Explore restaurants <BiRightArrowAlt size={18} />
            </a>
            <Link to="/orders" className="btn btn-secondary">
              Track an order
            </Link>
          </div>
        </div>

        <div className="hidden grid-cols-2 gap-4 lg:grid">
          {[
            { icon: BiStore, title: "Local favourites", text: "Hand-picked kitchens nearby" },
            { icon: BiTimeFive, title: "Fast delivery", text: "Hot food, quick doorstep drops" },
            { icon: BiMap, title: "Live tracking", text: "Watch your rider on the map" },
            { icon: BiShieldQuarter, title: "Secure payments", text: "Razorpay & Stripe checkout" },
          ].map((f, i) => (
            <div
              key={f.title}
              className={`card card-hover p-5 ${i % 2 ? "translate-y-6" : ""}`}
            >
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <f.icon size={20} />
              </span>
              <p className="font-bold">{f.title}</p>
              <p className="text-sm text-ink-soft">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  let content: React.ReactNode;

  if (!location && !loadingLocation) {
    content = (
      <EmptyState
        icon={BiCurrentLocation}
        title="Turn on location to find food near you"
        description="Allow location access in your browser, then reload the page to see restaurants that deliver to you."
        action={
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        }
      />
    );
  } else if (loading || !location) {
    content = (
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card overflow-hidden">
            <div className="skeleton aspect-[4/3] rounded-none" />
            <div className="space-y-2 p-4">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (restaurants.length === 0) {
    content = (
      <EmptyState
        icon={BiStore}
        title={search ? `No results for "${search}"` : "No restaurants nearby yet"}
        description={
          search
            ? "Try a different name or clear your search."
            : "We couldn't find open kitchens within 5 km of you. Check back soon!"
        }
      />
    );
  } else {
    content = (
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {restaurants.map((res, i) => {
          const [resLng, resLat] = res.autoLocation.coordinates;

          const distance = getDistanceKm(
            location.latitude,
            location.longitude,
            resLat,
            resLng
          );

          return (
            <div
              key={res._id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            >
              <RestaurantCard
                id={res._id}
                name={res.name}
                image={res.image ?? ""}
                distance={`${distance}`}
                isOpen={res.isOpen}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {!search && hero}
      <section id="restaurants" className="container-app scroll-mt-24 py-10">
        <SectionHeading
          eyebrow={search ? "Search results" : "Near you"}
          title={search ? `Restaurants matching "${search}"` : "Restaurants delivering to you"}
          action={
            !loading && restaurants.length > 0 ? (
              <span className="text-sm font-medium text-ink-muted">
                {restaurants.length} {restaurants.length === 1 ? "place" : "places"}
              </span>
            ) : undefined
          }
        />
        {content}
      </section>
    </>
  );
};

export default Home;
