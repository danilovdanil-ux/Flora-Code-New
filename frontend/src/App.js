import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "@/pages/Landing";
import ModeSelect from "@/pages/ModeSelect";
import BouquetBuilder from "@/pages/BouquetBuilder";
import BouquetResult from "@/pages/BouquetResult";
import FloristMode from "@/pages/FloristMode";

function App() {
  return (
    <div className="App min-h-screen">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/mode" element={<ModeSelect />} />
          <Route path="/build" element={<BouquetBuilder />} />
          <Route path="/result" element={<BouquetResult />} />
          <Route path="/florist" element={<FloristMode />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
