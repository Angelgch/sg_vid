import { Route, Routes } from "react-router-dom";
import Layout from "./layouts/Layout.jsx";
import Home from "./pages/Home.jsx";
import Legal from "./pages/Legal.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="aviso" element={<Legal />} />
      </Route>
    </Routes>
  );
}
