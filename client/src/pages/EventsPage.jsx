import { useState, useEffect, useMemo } from "react";
import eventsData from "../data/events.json";
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaUtensils } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    // Only show free food–related events
    const filtered = eventsData.filter(
      (e) =>
        e.category.toLowerCase().includes("food") ||
        e.title.toLowerCase().includes("food") ||
        e.description.toLowerCase().includes("meal") ||
        e.description.toLowerCase().includes("giveaway")
    );
    setEvents(filtered);
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesCategory =
        selectedCategory === "All" || e.category === selectedCategory;
      const matchesSearch = e.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [events, selectedCategory, searchTerm]);

  const categories = [
    { name: "All", icon: "🍎" },
    { name: "Food Drives", icon: "🥫" },
    { name: "Farmers Markets", icon: "🥕" },
    { name: "Community Meals", icon: "🍽️" },
    { name: "Nutrition Workshops", icon: "🥦" },
  ];

  return (
    <div className="min-h-screen bg-base-100">
      {/* ---- Hero Banner ---- */}
      <div className="relative w-full h-[380px] md:h-[420px] bg-base-200 rounded-none overflow-hidden">
        <img
          src="/images/community.png"
          alt="Free Food Events"
          className="object-cover w-full h-full"
        />
        <div className="absolute inset-0 bg-black/40"></div>

        <div className="absolute inset-0 flex flex-col items-start justify-center px-8 md:px-20 text-white">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight max-w-2xl drop-shadow-md">
            THIS MONTH, MAKE IT A{" "}
            <span className="text-warning bg-white/10 px-2 rounded-md">
              MEAL TO SHARE
            </span>
          </h1>
          <p className="mt-3 text-lg max-w-md text-white/80">
            Discover local free meals, food drives, and community cookouts in
            Guilford County.
          </p>
          <button className="btn mt-5 btn-warning text-lg font-semibold rounded-full shadow-md hover:scale-105 transition">
            Find Free Food Events
          </button>
        </div>
      </div>

      {/* ---- Category Icons ---- */}
      <div className="flex flex-wrap justify-center gap-6 py-8 border-b border-base-300 bg-base-100">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setSelectedCategory(cat.name)}
            className={`flex flex-col items-center gap-2 transition ${
              selectedCategory === cat.name
                ? "text-primary font-semibold"
                : "text-base-content/70"
            }`}
          >
            <div
              className={`w-16 h-16 flex items-center justify-center border-2 rounded-full text-2xl ${
                selectedCategory === cat.name
                  ? "border-primary bg-primary/10"
                  : "border-base-300"
              }`}
            >
              {cat.icon}
            </div>
            <span className="text-sm">{cat.name}</span>
          </button>
        ))}
      </div>

      {/* ---- Search Bar ---- */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        <div className="relative">
          <FaSearch className="absolute left-4 top-3 text-base-content/60" />
          <input
            type="text"
            placeholder="Search free food events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input w-full pl-10 pr-4 py-2 rounded-full bg-base-200 border border-base-300 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* ---- Event Grid ---- */}
      <div className="px-4 md:px-10 py-10">
        <h2 className="text-2xl font-bold mb-6 text-primary">
          Upcoming Free Food Events in Guilford County
        </h2>
        {filteredEvents.length === 0 ? (
          <p className="text-center text-base-content/60 mt-10">
            No events found right now. Check back soon!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                onClick={() => navigate(`/events/${ev.id}`)}
                className="bg-base-100 border border-base-300 hover:shadow-xl rounded-2xl overflow-hidden cursor-pointer transition"
              >
                <div className="relative w-full h-44 overflow-hidden">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                  <span className="absolute top-3 left-3 bg-success text-white text-xs px-3 py-1 rounded-full">
                    Free Admission
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-lg line-clamp-2">
                    {ev.title}
                  </h3>
                  <p className="text-sm text-base-content/70 mt-1">
                    <FaCalendarAlt className="inline mr-1 text-primary" />
                    {ev.dateLabel || ev.date}
                  </p>
                  <p className="text-sm text-base-content/70 flex items-center mt-1">
                    <FaMapMarkerAlt className="mr-2 text-primary" />
                    {ev.location.split(",")[0]}
                  </p>
                  <p className="text-sm mt-2 font-medium text-success">
                    Free Community Event
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="text-center text-base-content/50 text-sm pb-10">
        Powered by Guilford County Eats © 2025
      </footer>
    </div>
  );
}
