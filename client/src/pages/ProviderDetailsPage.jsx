// src/pages/ProviderDetailsPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import providersData from "../data/Providers.json";
import productsData from "../data/products.json"; // optional
import { FaArrowLeft, FaStar, FaMapMarkerAlt } from "react-icons/fa";

export default function ProviderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const found = providersData.find((p) => p.id === Number(id));
    setProvider(found);
    setProducts(productsData.filter((item) => item.providerId === Number(id)));
  }, [id]);

  if (!provider)
    return <p className="text-center mt-20">Provider not found.</p>;
` `
  return (
    <div className="min-h-screen bg-base-200">
      {/* --- Top Section --- */}
      <div className="relative w-full h-60 md:h-72">
        <img
          src={provider.image}
          alt={provider.name}
          className="object-cover w-full h-full"
        />

        {/* Overlay buttons */}
        <div className="absolute top-3 left-3 flex gap-2">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-circle btn-sm bg-base-100/80 border-none"
          >
            <FaArrowLeft />
          </button>
        </div>
      </div>

      {/* --- Info Section --- */}
      <div className="bg-base-100 p-4 rounded-t-3xl -mt-5 relative z-10 shadow-md">
        <h1 className="text-xl font-bold">{provider.name}</h1>

        <div className="flex items-center text-sm text-base-content/70 mt-1">
          <FaStar className="text-yellow-400 mr-1" /> 4.6
          <span className="mx-1">•</span> {provider.category}
        </div>

        <div className="flex items-center text-sm text-base-content/70 mt-1">
          <FaMapMarkerAlt className="text-primary mr-1" />
          {provider.location}
        </div>

        {/* Google Maps Embed */}
        <div className="mt-4 w-full h-48 rounded-xl overflow-hidden">
          <iframe
            title="map"
            width="100%"
            height="100%"
            loading="lazy"
            allowFullScreen
            style={{ border: 0 }}
            src={`https://www.google.com/maps?q=${encodeURIComponent(
              provider.location
            )}&output=embed`}
          ></iframe>
        </div>
      </div>

      {/* --- Products Section --- */}
      <div className="px-4 mt-6 pb-10">
        <h2 className="text-lg font-semibold mb-4">Available Items</h2>

        {products.length > 0 ? (
          <div className="space-y-4">
            {products.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center bg-base-100 p-3 rounded-xl shadow-sm hover:shadow-md transition"
              >
                <div className="flex-1 pr-4">
                  <h3 className="font-semibold text-base">{item.name}</h3>
                  <p className="text-sm text-base-content/70 line-clamp-2">
                    {item.description}
                  </p>
                  {item.promo && (
                    <span className="text-xs bg-error text-white px-2 py-0.5 rounded-md mt-1 inline-block">
                      {item.promo}
                    </span>
                  )}
                </div>
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-base-content/60 text-center">
            No items available yet.
          </p>
        )}
      </div>
    </div>
  );
}
