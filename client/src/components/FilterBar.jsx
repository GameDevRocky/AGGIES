// src/components/FilterBar.jsx
import React from "react";

const filters = [
  { key: "All", icon: "🛍️" },
  { key: "Grocery", icon: "🛒" },
  { key: "Healthy", icon: "🥗" },
  { key: "Prepared Meals", icon: "🍱" },
  { key: "Organic", icon: "🍃" },
];

export default function FilterBar({ selected, onSelect }) {
  return (
    <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide">
      {filters.map(({ key, icon }) => (
        <button
          key={key}
          onClick={() => onSelect(key)}
          className={`flex-shrink-0 px-4 py-2 rounded-full border transition-colors whitespace-nowrap 
            ${selected === key
              ? "bg-primary text-primary-content border-primary"
              : "bg-base-100 border-base-300 text-base-content"
            }`}
        >
          <span className="mr-2">{icon}</span>
          {key}
        </button>
      ))}
    </div>
  );
}
