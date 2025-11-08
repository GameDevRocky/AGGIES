import { useState, useEffect, useMemo } from "react";
import ProducerCard from "../components/ProducerCard";
import FilterBar from "../components/FilterBar";
import { useAuth } from "../context/AuthContext";
import { FaSearch, FaMapMarkerAlt } from "react-icons/fa";
import { useDB } from "../hooks/db";
import { useChat } from "../hooks/ai";
import ChatBot from "../components/ChatBot";

const ClientHomePage = () => {
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const { producers } = useDB();
  const { getRecommendations } = useChat();

  useEffect(() => {
    const helper = async () => {
      await getRecommendations();
    };
    helper();
  }, [])

  useEffect(() => {
    console.log("Loaded producers:", producers);
  }, [producers]);

  const filteredProducers = useMemo(() => {
    if (!Array.isArray(producers) || producers.length === 0) return [];

    const term = searchTerm.toLowerCase();

    return producers.filter((p) => {
      const name = p?.name?.toLowerCase() || "";
      const category = p?.category?.toLowerCase() || "";
      const description = p?.description?.toLowerCase() || "";

      // ✅ Match selected filter
      const matchesFilter =
        selectedFilter === "All" ||
        category.includes(selectedFilter.toLowerCase());

      // ✅ Match search term across multiple fields
      const matchesSearch =
        name.includes(term) || category.includes(term) || description.includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [producers, selectedFilter, searchTerm]);

  // ✅ Loading fallback
  if (!producers) {
    return <h1 className="text-center mt-10">Loading...</h1>;
  }

  return (
    <div className="min-h-screen bg-base-200 relative">
      <ChatBot/>
      {/* Header Section */}
      <header className="sticky top-18 z-10 bg-base-200 pb-3 shadow-sm">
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
              Welcome, {user?.displayName || "Guest"} — explore local food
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

      {/* Featured Section */}
      <section className="px-4 mt-6">
        <h2 className="text-lg font-semibold mb-3 text-base-content">
          Featured in Guilford County
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducers.slice(0, 3).map((p) => (
            <ProducerCard key={ p.producerID} producer={p} />
          ))}
        </div>
      </section>

      {/* All Producers */}
      <section className="px-4 mt-10 pb-10">
        <h2 className="text-lg font-semibold mb-3 text-base-content">
          All Producers
        </h2>
        {filteredProducers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducers.map((p) => (
              <ProducerCard key={p.producerID} producer={p} />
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
