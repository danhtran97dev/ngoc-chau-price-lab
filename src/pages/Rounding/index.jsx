import { RangeSettings } from "@/features/pricing-settings/components/RangeSettings/index.jsx";
import { roundingPreference } from "@/features/pricing-settings/roundingPreference.js";
export default function Rounding() {
  return <RangeSettings kind={roundingPreference} />;
}
