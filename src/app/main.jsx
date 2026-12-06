import { createRoot } from "react-dom/client";
import App from "@/app/App";
import { mockApi } from "@/services/mockApi.js";
import "@/styles/base.css";
import "@/styles/workspace.css";
import "@/features/sku/components/SkuEditorDialog/style.css";
import "@/features/sku/components/SkuForm/style.css";
import "@/layouts/AdminLayout/style.css";
import "@/components/DialogLayer/style.css";
import "@/features/pricing/components/CostPair/style.css";
import "@/features/pricing/components/PriceBreakdown/style.css";
import "@/features/pricing/components/PriceComparison/style.css";
import "@/features/pricing/components/SaleListNote/style.css";
import "@/features/pricing/components/PreviousSale/style.css";
import "@/features/pricing/components/CurrentSale/style.css";
import "@/features/products/components/ProductResults/style.css";

async function bootstrap() {
  await mockApi.getSnapshot();
  createRoot(document.getElementById("root")).render(<App />);
}
bootstrap();
