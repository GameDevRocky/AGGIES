// src/pages/ClientHomePage.jsx
import { useState, useEffect, useMemo } from "react";
import ProducerCard from "../components/ProducerCard.jsx";
import FilterBar from "../components/FilterBar.jsx";
import providersData from "../data/Providers.json";
import { useAuth } from "../context/AuthContext";
import { FaSearch, FaMapMarkerAlt } from "react-icons/fa";
import { useChat } from "../hooks/ai"

const ClientHomePage = () => {
  const [providers, setProviders] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const { getRecommendations } = useChat();

  useEffect(() => {
    const helper = async () => {
      await getRecommendations();
    };
    helper();
  }, [])
  

  useEffect(() => {
    setProviders(providersData);
  }, []);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      const matchesFilter =
        selectedFilter === "All" ||
        p.foodType.toLowerCase().includes(selectedFilter.toLowerCase()) ||
        p.category.toLowerCase().includes(selectedFilter.toLowerCase());

      const matchesSearch = p.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [providers, selectedFilter, searchTerm]);

  return (
    <div className="min-h-screen bg-base-200">
      {/* Header Section */}
      <header className="sticky top-0 z-30 bg-base-200 pb-3 shadow-sm">
        <div className="px-4 pt-3">
          {/* Location & Greeting */}
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-sm text-base-content/70">
              <FaMapMarkerAlt className="text-primary" />
              Greensboro, NC
            </span>
            <h1 className="text-2xl font-bold text-primary">
              Guilford County Eats
            </h1>
            <p className="text-xs text-base-content/60">
              Welcome, {user?.data?.firstName || "Guest"} — explore local food
              options near you.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-4 relative">
            <FaSearch className="absolute left-3 top-3 text-base-content/60" />
            <input
              type="text"
              placeholder="Search for a provider or food type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input outline-0 input-bordered w-full pl-10 rounded-full bg-base-100"
            />
          </div>

          {/* Filter Bar */}
          <div className="mt-4">
            <FilterBar selected={selectedFilter} onSelect={setSelectedFilter} />
          </div>
        </div>
      </header>

      {/* Featured Section (optional placeholder) */}
      <section className="px-4 mt-6">
        <h2 className="text-lg font-semibold mb-3 text-base-content">
          Featured in Guilford County
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.slice(0, 3).map((p) => (
            <ProducerCard key={p.id} provider={p} />
          ))}
        </div>
      </section>

      {/* All Providers */}
      <section className="px-4 mt-10 pb-10">
        <h2 className="text-lg font-semibold mb-3 text-base-content">
          All Providers
        </h2>
        {filteredProviders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProviders.map((p) => (
              <ProducerCard key={p.id} provider={p} />
            ))}
          </div>
        ) : (
          <p className="text-center text-base-content/60 mt-16">
            No results found for "{searchTerm}".
          </p>
        )}
      </section>
    </div>
  );
};

export default ClientHomePage;
