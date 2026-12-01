/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mp: {
          navy: "#0B1E3B",
          saffron: "#E86A17",
          emerald: "#0F766E",
          gold: "#D97706"
        }
      }
    },
  },
  plugins: [],
};
