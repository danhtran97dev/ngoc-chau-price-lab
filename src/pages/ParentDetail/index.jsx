import { useParams } from "react-router-dom";
import { P } from "@/services/catalog.js";
import { ParentDetails } from "@/features/inventory/components/ParentDetails/index.jsx";
import NotFound from "@/pages/NotFound";
export default function ParentDetail() {
  const { id } = useParams();
  return P(id) ? <ParentDetails p={P(id)} /> : <NotFound />;
}
