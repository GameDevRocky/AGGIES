// src/components/ProducerCard.jsx
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

export default function ProducerCard({ producer }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/producers/${producer.producerID}`)}
      className="cursor-pointer bg-base-100 shadow-md rounded-2xl overflow-hidden hover:shadow-xl transition duration-200"
    >
      <img
        src={producer.imgLink}
        alt={producer.name}
        className="w-full h-40 object-cover"
      />
      <div className="p-4 space-y-1">
        <h2 className="font-semibold text-lg">{producer.name}</h2>
        <p className="text-sm text-base-content/70">{producer.category}</p>
        <div className="flex items-center text-xs text-base-content/70 mt-1">
          <FaMapMarkerAlt className="mr-1" />
          {producer.location}
        </div>
      </div>
    </div>
  );
}
