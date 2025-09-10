# LLM App Google Maps Frontend

A React + TypeScript application that connects a local LLM (Large Language Model) backend to Google Maps, allowing users to search for places and get directions interactively.

## Features

- Search for places using natural language queries (e.g., "Where to eat ramen near me?")
- Displays results with address, distance, and estimated travel time
- Interactive Google Maps view for each result, including route polyline
- Uses browser geolocation for origin
- Chakra UI for modern, responsive design

## Tech Stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) for fast development
- [Chakra UI](https://chakra-ui.com/) for UI components
- [@react-google-maps/api](https://react-google-maps-api-docs.netlify.app/) for Google Maps integration
- [@mapbox/polyline](https://github.com/mapbox/polyline) for route decoding

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- A running backend API at `http://localhost:3000/api/search` that accepts search requests
- Google Maps API Key

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file and set:

```
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_JWT_TOKEN=your_jwt_token
```

### Running the App

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Usage

- Enter a query in the search box (e.g., "Best coffee shops near me")
- Allow location access for accurate directions
- View results and routes on the embedded Google Maps
- Click "Open in Maps" to view in Google Maps

## Scripts

- `dev`: Start development server
- `build`: Build for production
- `lint`: Run ESLint
- `preview`: Preview production build

## License

MIT

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
# LLM_Local_Google_maps_frontend
