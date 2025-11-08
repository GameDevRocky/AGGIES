import React, { useEffect } from "react";
import { FaUtensils, FaHandsHelping, FaMapMarkedAlt } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";

const Home = () => {
  const { user } = useAuth();
  const nav = useNavigate();

  return (
    <>


      <div className="hero min-h-screen bg-base-200 relative justify-end items-end overflow-hidden">
        {/* Background Image */}
        <video
        src="bg-video.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover"
        />


        {/* Hero Content */}
        <div className="hero-overlay bg-base-300/5 bg-opacity-30"></div>
        <div className="hero-content text-center relative z-10 bg-linear-to-t from-black ">
          <div className="max-w-xl">
            <h1 className="text-5xl font-extrabold text-neutral-content drop-shadow-lg">
              Ending Food Insecurity, One Meal at a Time
            </h1>
            <p className="py-6 text-lg text-neutral-content">
              We connect those who can’t qualify for SNAP benefits with
              restaurants, groceries, and food drives—funded by corporate
              partners who care. Together, we’re closing the hunger gap.
            </p>
            <button onClick={() => nav("/producers") } className="btn btn-primary btn-wide">
              Find Food Near You
            </button>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div className="hero py-16">
        <div className="hero-content text-center">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-bold text-primary mb-4">
              Our Mission
            </h2>
            <p className="text-lg leading-relaxed">
              Millions of Americans are ineligible for SNAP but still face
              hunger. FoodBridge bridges that gap—connecting communities with
              food providers and creating sustainable partnerships with
              businesses that care.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-base-200 py-16">
        <h2 className="text-4xl font-bold text-center text-primary mb-10">
          How It Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6 md:px-12">
          {[
              {
                  icon: <FaUtensils className="text-4xl text-primary" />,
                  title: "Partner Providers",
                  text: "Restaurants, groceries, and food drives register on our platform to share available food.",
                },
                {
                    icon: <FaHandsHelping className="text-4xl text-primary" />,
                    title: "Funded by Corporations",
                    text: "Businesses invest in food access programs that directly impact local communities.",
                },
                {
                    icon: <FaMapMarkedAlt className="text-4xl text-primary" />,
                    title: "Accessible Locations",
                    text: "Users find nearby food sources through our interactive Google Maps integration.",
                },
            ].map(({ icon, title, text }, i) => (
                <div
                key={i}
                className="card  shadow-lg hover:shadow-xl transition duration-300"
                >
              <div className="card-body items-center text-center space-y-3">
                {icon}
                <h3 className="card-title text-xl font-semibold">{title}</h3>
                <p className="text-sm text-neutral-600">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="hero from-base-200 to-base-100 py-24 px-6">
  <div className="hero-content text-center flex flex-col items-center max-w-2xl justify-center">
    <h2 className="text-5xl font-extrabold text-primary mb-6">
      Join the Movement
    </h2>
    <p className="text-lg text-base-content/80 mb-10 leading-relaxed">
      Whether you need assistance or want to make a difference, we’re here to
      build stronger, more connected communities together.
    </p>
    <div className="flex flex-col sm:flex-row gap-4 justify-center w-full items-center">
      <button className="btn btn-primary btn-wide shadow-md hover:shadow-lg transition-all duration-200">
        Get Help
      </button>
      <button className="btn btn-outline btn-success text-primary btn-wide shadow-md hover:shadow-lg transition-all duration-200">
        Partner With Us
      </button>
    </div>
  </div>
</div>


      {/* Footer */}
      <footer className="footer footer-center bg-neutral text-neutral-content p-6">
        <p className="font-semibold italic">
          “Together, we can make hunger a thing of the past.”
        </p>
        <p>© {new Date().getFullYear()} — Powered by FoodBridge</p>
      </footer>
    </>
  );
};

export default Home;
