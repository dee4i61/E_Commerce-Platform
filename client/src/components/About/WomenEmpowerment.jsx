"use client";
import React from "react";

const WomenEmpowerment = () => {
  const sections = [
    {
      id: 1,
      title: "Empowering Women, Enriching Communities",
      content: `
      <p>At Dilbahar’s, we firmly believe that progress is most sustainable when it is inclusive. 
      Honoring India’s timeless tradition of women craftsmanship while embracing a future-focused mindset, 
      we are proud that over <b> 70% of our workforce comprises talented women </b> from nearby villages.</p>
      
      <p>These incredible women bring not only skill and dedication, but also a unique sense of warmth, 
      discipline, and attention to quality that reflects in every product we craft.</p>
    `,
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop",
    },
    {
      id: 2,
      title: "Opportunity Beyond Employment",
      content: `
      <p>To foster an environment of dignity, safety, and growth, we have enabled:</p>
      <ul>
        <li>✅ <b>Dedicated cab transportation</b> for women who travel from distant villages, ensuring safe, reliable commuting every day.</li>
        <li>✅ <b>Equal skill-development opportunities</b> to upskill and scale their earning potential.</li>
        <li>✅ <b>A respectful, inclusive workplace culture</b> rooted in empathy and professional growth.</li>
      </ul>
    `,
      image:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop",
    },
    {
      id: 3,
      title: "Creating Social Impact at the Grassroots",
      content: `
      <p>Every woman who joins our workforce multiplies her impact:</p>
      <ul>
        <li>• She contributes to her household income,</li>
        <li>• Inspires financial independence,</li>
        <li>• Drives education access for children,</li>
        <li>• And transforms her community’s perception of women at work.</li>
      </ul>
      <p>This isn’t just employment — it’s empowerment with purpose.</p>
    `,
      image:
        "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=800&h=600&fit=crop",
    },
    {
      id: 4,
      title: "Crafted by Strong Hands, Guided by Strong Values",
      content: `
      <p>As custodians of a brand with legacy, we remain humble yet ambitious. 
      We continue to innovate our processes, modernize our operations, and think outside the box — without losing sight of the traditions that shaped us.</p>
      <p>Our women are the backbone of what we produce, and their stories are woven into every jar, every candy, every batch that leaves our factory.</p>
    `,
      image:
        "https://images.unsplash.com/photo-1594736797933-d0bc48d12d0a?w=800&h=600&fit=crop",
    },
    {
      id: 5,
      title: "Together, We Rise",
      content: `
      <p>From rural homes to global shelves, their journey symbolizes resilience, progress, and pride.</p>
      <p>And we are committed to expanding this initiative — building pathways for more women to learn, earn, and lead.</p>
      <p><b>Because when women rise, communities transform.</b><br/>
      <b>And when communities transform, a nation accelerates.</b></p>
    `,
      image:
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&h=600&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 mt-25">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Women Empowerment
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Celebrating strength, resilience, and the limitless potential of
            women worldwide
          </p>
        </div>

        <div className="space-y-24">
          {sections.map((section, index) => {
            const isOdd = section.id % 2 === 1;

            return (
              <div
                key={section.id}
                className="group transition-all duration-700 hover:scale-[1.02] opacity-0 animate-fade-in"
                style={{
                  animationDelay: `${index * 0.2}s`,
                  animationFillMode: "forwards",
                }}
              >
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-500">
                  <div
                    className={`flex flex-col ${
                      isOdd ? "lg:flex-row" : "lg:flex-row-reverse"
                    } min-h-[400px]`}
                  >
                    {/* Image Section */}
                    <div className="lg:w-1/2 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-pink-600/20 to-purple-600/20 z-10"></div>
                      <img
                        src={section.image}
                        alt={section.title}
                        className="w-full h-64 lg:h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/10 z-20"></div>
                    </div>

                    {/* Text Content Section */}
                    <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
                      <div className="space-y-6">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {section.id}
                          </div>
                          <div className="h-px bg-gradient-to-r from-pink-500 to-purple-600 flex-1"></div>
                        </div>

                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                          {section.title}
                        </h2>

                        <div
                          className="text-lg text-gray-600 leading-relaxed"
                          dangerouslySetInnerHTML={{__html: section.content}}
                        ></div>

                        {/* <div className="pt-4">
                          <button className="group/btn bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95">
                            Explore More
                            <span className="inline-block ml-2 transition-transform duration-300 group-hover/btn:translate-x-1">
                              →
                            </span>
                          </button>
                        </div> */}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </div>
  );
};

export default WomenEmpowerment;
