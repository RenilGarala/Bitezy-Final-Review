import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BiChevronLeft, BiStore, BiTimeFive } from "react-icons/bi";
import { EmptyState, PageLoader, SectionHeading } from "../components/ui";
import type { IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../config";
import RestaurantProfile from "../components/RestaurantProfile";
import MenuItems from "../components/MenuItems";

const RestaurantPage = () => {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null);
  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRestaurant = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setRestaurant(data || null);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/item/all/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setMenuItems(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchRestaurant();
      fetchMenuItems();
    }
  }, [id]);

  if (loading) {
    return <PageLoader label="Loading restaurant..." />;
  }

  if (!restaurant) {
    return (
      <EmptyState
        icon={BiStore}
        title="Restaurant not found"
        description="It may have been removed or the link is incorrect."
        action={
          <Link to="/" className="btn btn-primary">
            Back to restaurants
          </Link>
        }
      />
    );
  }
  return (
    <div className="container-app animate-fade-up space-y-8 py-6 sm:py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-brand-700">
        <BiChevronLeft size={18} /> All restaurants
      </Link>

      <RestaurantProfile restaurant={restaurant} onUpdate={setRestaurant} isSeller={false} />

      {!restaurant.isOpen && (
        <div className="flex items-center gap-3 rounded-2xl border border-sun-300 bg-sun-100 px-4 py-3 text-sm font-medium text-sun-600">
          <BiTimeFive size={18} /> This restaurant is closed right now. You can browse the menu,
          but checkout opens when they're back.
        </div>
      )}

      <section>
        <SectionHeading eyebrow="Menu" title="What's cooking" action={
          menuItems.length > 0 ? (
            <span className="text-sm font-medium text-ink-muted">{menuItems.length} dishes</span>
          ) : undefined
        } />
        <MenuItems isSeller={false} items={menuItems} onItemDeleted={() => {}} />
      </section>
    </div>
  );
};

export default RestaurantPage;
