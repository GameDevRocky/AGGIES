import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import eventsData from "../data/events.json";
import { FaArrowLeft, FaMapMarkerAlt, FaCalendarAlt, FaBookmark } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useDB } from "../hooks/db";
import ChatBot from "../components/ChatBot";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const { user } = useAuth();
  const { events, loading } = useDB();

  useEffect(() => {
    const found = eventsData.find((e) => e.id === Number(id));
    setEvent(found);

    if (found && user) {
      const saved = JSON.parse(localStorage.getItem(`savedEvents_${user.uid}`)) || [];
      setIsSaved(saved.some((ev) => ev.id === found.id));
    }
  }, [id, user]);

  useEffect(() => {
    if (loading || events.length === 0) return;
    
    const event = events.find(e => {return e.eventID === id});
    setEvent(event);

    if (event && user) {
      const saved = JSON.parse(localStorage.getItem(`savedEvents_${user.uid}`)) || [];
      setIsSaved(saved.some((ev) => ev.eventID === event.eventID));
    }
  }, [events]);

  const toggleSave = () => {
    if (!user) {
      alert("Please log in to save events.");
      return;
    }

    const key = `savedEvents_${user.uid}`;
    const saved = JSON.parse(localStorage.getItem(key)) || [];

    let updated;
    if (isSaved) {
      updated = saved.filter((ev) => ev.id !== event.id);
    } else {
      updated = [...saved, event];
    }

    localStorage.setItem(key, JSON.stringify(updated));
    setIsSaved(!isSaved);
  };

  if (!event)
    return <p className="text-center mt-20 text-base-content/70">Event not found.</p>;

  function formatEventDate(date, sep="•") {
    return `${new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(date)} ${sep} ${new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date)}`;
  }

  return (
    <div className="min-h-screen bg-base-100">
      <ChatBot/>
      {/* --- Hero Banner --- */}
      <div className="relative w-full h-[400px] md:h-[500px]">
        <img
          src={event.imgLink}
          alt={event.name}
          className="object-cover w-full h-full brightness-90"
        />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-5 left-5 btn btn-circle btn-sm bg-base-100/80 border-none"
        >
          <FaArrowLeft />
        </button>

        {/* Overlay title text */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
          <h1 className="text-3xl md:text-4xl font-bold">{event.name}</h1>
          <p className="text-sm md:text-base mt-2 opacity-90">{event.location}</p>
          <p className="text-sm opacity-80">
            {formatEventDate(new Date(event.date))}
          </p>
        </div>
      </div>

      {/* --- Event Info Section --- */}
      <div className="max-w-5xl mx-auto px-4 md:px-10 mt-6">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left side: event details */}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">{event.name}</h2>
              <button
                onClick={toggleSave}
                className={`btn btn-sm rounded-full ${
                  isSaved ? "btn-secondary" : "btn-outline"
                }`}
              >
                <FaBookmark className="mr-1" />
                {isSaved ? "Saved" : "Save"}
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm text-base-content/70 mt-3">
              <div className="flex items-center">
                <FaMapMarkerAlt className="text-primary mr-2" />
                {event.location}
              </div>
              <div className="flex items-center">
                <FaCalendarAlt className="text-primary mr-2" />
                {formatEventDate(new Date(event.date))}
              </div>
            </div>

            <p className="mt-4 text-base-content leading-relaxed">
              {event.description}
            </p>

            {/* Map */}
            <div className="mt-6 w-full h-60 rounded-xl overflow-hidden shadow-md">
              <iframe
                title="map"
                width="100%"
                height="100%"
                loading="lazy"
                allowFullScreen
                style={{ border: 0 }}
                src={`https://www.google.com/maps?q=${encodeURIComponent(
                  event.location
                )}&output=embed`}
              ></iframe>
            </div>
          </div>

          {/* Right side: "Get Tickets" style card */}
          <div className="w-full md:w-80 bg-base-200 rounded-xl shadow-md p-5 self-start sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary">🎟️ Tickets</h3>
              <span className="text-base font-bold">${event.price || "Free"}</span>
            </div>
            <p className="text-sm text-base-content/70 mt-1">
              {formatEventDate(new Date(event.date),"at")}
            </p>

            <button className="btn btn-primary w-full mt-4 rounded-full text-lg">
              Subscribe
            </button>

            <div className="divider my-4"></div>
            <p className="text-xs text-base-content/60">
              Hosted by <span className="font-semibold">{event.host || "Community Partner"}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 mb-20 text-center text-base-content/50 text-sm">
        Powered by BeSmart Events © 2025
      </div>
    </div>
  );
}
