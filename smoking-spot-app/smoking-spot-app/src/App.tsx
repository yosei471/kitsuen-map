import { Route, Routes } from "react-router-dom";
import { MapPage } from "./pages/MapPage";
import { PostSpotPage } from "./pages/PostSpotPage";
import { SpotDetailPage } from "./pages/SpotDetailPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<MapPage />} />
      <Route path="/post" element={<PostSpotPage />} />
      <Route path="/spots/:id" element={<SpotDetailPage />} />
    </Routes>
  );
}
