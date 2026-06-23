/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066cc',
        secondary: '#00a3ff',
        error: '#d32f2f',
        warning: '#ffa500',
        success: '#4caf50',
      },
    },
  },
  plugins: [],
}
