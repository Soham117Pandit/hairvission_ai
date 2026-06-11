/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: { 300:"#efc26b",400:"#e8a83a",500:"#d4891e",600:"#b86a15",900:"#633517" },
        dark:  { 600:"#2a2520",700:"#1e1b18",800:"#141210",900:"#0a0908" },
      },
      fontFamily: { display:["'Playfair Display'","serif"], body:["'DM Sans'","sans-serif"] },
      animation: {
        "fade-in":"fadeIn 0.5s ease-out",
        "slide-up":"slideUp 0.4s ease-out",
        "shimmer":"shimmer 1.5s infinite",
      },
      keyframes: {
        fadeIn:  { "0%":{opacity:0},          "100%":{opacity:1} },
        slideUp: { "0%":{opacity:0,transform:"translateY(20px)"}, "100%":{opacity:1,transform:"translateY(0)"} },
        shimmer: { "0%":{backgroundPosition:"-200% 0"}, "100%":{backgroundPosition:"200% 0"} },
      },
    },
  },
  plugins: [],
};
