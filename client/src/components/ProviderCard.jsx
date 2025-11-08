// src/components/ProviderCard.jsx
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

export default function ProviderCard({ provider }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/provider/${provider.id}`)}
      className="cursor-pointer bg-base-100 shadow-md rounded-2xl overflow-hidden hover:shadow-xl transition duration-200"
    >
      <img
        src={provider.image}
        alt={provider.name}
        className="w-full h-40 object-cover"
      />
      <div className="p-4 space-y-1">
        <h2 className="font-semibold text-lg">{provider.name}</h2>
        <p className="text-sm text-base-content/70">{provider.category}</p>
        <p className="text-xs text-primary font-medium">{provider.foodType}</p>
        <div className="flex items-center text-xs text-base-content/70 mt-1">
          <FaMapMarkerAlt className="mr-1" />
          {provider.location}
        </div>
      </div>
    </div>
  );
}
