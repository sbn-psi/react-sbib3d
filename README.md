# SBIB 3D

A React + Three.js frontend client for the Small Bodies Image Browser (SBIB) API, designed to display footprint data on 3D models of celestial bodies.

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for React Three Fiber

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
sbib3d/
├── src/
│   ├── components/     # React components
│   │   └── Scene.tsx   # Main 3D scene component
│   ├── App.tsx         # Root component
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── index.html          # HTML template
├── package.json        # Dependencies
├── tsconfig.json       # TypeScript config
└── vite.config.ts      # Vite config
```

## Next Steps

1. Set up API service to connect to `sbib-api` backend
2. Implement 3D model loading (OBJ/MTL files)
3. Implement footprint coordinate conversion and projection
4. Add UI controls for selecting targets and images
5. Implement spatial orientation handling for different target bodies
