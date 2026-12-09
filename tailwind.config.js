module.exports = {
  // où chercher les classes à compiler
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#F2F5EF",
        primary: "#1F2A24",
        accent: "#D9531E",
        muted: "#6B766F",
        sage: "#DCE6D5",
      },
    },
  },
};
