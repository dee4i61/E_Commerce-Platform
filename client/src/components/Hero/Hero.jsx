import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";

export default function HeroSection() {
  const [loading, setLoading] = useState(true);

  const user = useSelector((state) => state.user.user);
  // console.log("user", user);

  // Simulate loading on initial render
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-b from-green-50 via-emerald-50 to-lime-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-500 mx-auto mb-4"></div>
          <p className="text-green-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background:
          "linear-gradient(to right, #cffafe 0%,  #ffffff 100%, #cffafe 100%)",
      }}
      className="min-h-screen flex items-center pt-8 md:pt-0 px-4 md:px-12 "
    >
      <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center">
        {/* Left side content */}
        <div className="w-full md:w-1/2 mb-8 md:mb-0">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-indigo-900 mb-6">
            Dilbahar’s:
            <br />
            Timeless Taste,
            <br />
            Heartfelt Moments
          </h1>

          <p className="text-teal-600 text-lg md:text-xl mb-8">
            Crafted for every generation. Sweetened by tradition. Trusted by
            millions.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/products"
              className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-6 py-3 rounded-lg font-bold text-lg flex items-center shadow-lg hover:shadow-xl transition-all duration-200"
            >
              Discover Delights
            </Link>
          </div>
        </div>

        {/* Right side image */}
        <div className="w-full max-w-[400px] mx-auto md:w-1/2 flex justify-center md:justify-end ">
          <img
            src="/hero2.png"
            alt="Dilbahar's Family"
            className="w-full mx-auto h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
