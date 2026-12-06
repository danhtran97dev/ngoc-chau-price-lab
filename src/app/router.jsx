import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import Overview from "@/pages/Overview";
import Calculator from "@/pages/Calculator";
import Products from "@/pages/Products";
import Inventory from "@/pages/Inventory";
import CreateInventory from "@/pages/CreateInventory";
import Suppliers from "@/pages/Suppliers";
import Groups from "@/pages/Groups";
import SilverSettings from "@/pages/SilverSettings";
import Bands from "@/pages/Bands";
import Rounding from "@/pages/Rounding";
import History from "@/pages/History";
import Data from "@/pages/Data";
import SkuDetail from "@/pages/SkuDetail";
import ParentDetail from "@/pages/ParentDetail";
import NotFound from "@/pages/NotFound";

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="calculator" element={<Calculator />} />
          <Route path="products" element={<Products />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="inventory/create" element={<CreateInventory />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="groups" element={<Groups />} />
          <Route path="settings/silver" element={<SilverSettings />} />
          <Route path="settings/bands" element={<Bands />} />
          <Route path="settings/rounding" element={<Rounding />} />
          <Route path="history" element={<History />} />
          <Route path="data" element={<Data />} />
          <Route path="products/:id" element={<SkuDetail />} />
          <Route path="inventory/:id" element={<ParentDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
