import { useParams } from "react-router-dom";
import { S } from "@/services/catalog.js";
import { SkuDetails } from "@/features/sku/components/SkuDetails/index.jsx";
import NotFound from "@/pages/NotFound";
export default function SkuDetail() {
  const { id } = useParams();
  return S(id) ? <SkuDetails s={S(id)} /> : <NotFound />;
}
