## Packages
recharts | For visualizing sleep stages (Hypnogram) and signals
date-fns | For formatting dates and durations
framer-motion | For smooth page transitions and micro-interactions
lucide-react | For beautiful icons (already in base, but noting usage)

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["Inter", "sans-serif"],
  display: ["Plus Jakarta Sans", "sans-serif"],
}
Authentication uses Replit Auth (redirect to /api/login)
File uploads use FormData via POST /api/upload
Dark mode support is required
