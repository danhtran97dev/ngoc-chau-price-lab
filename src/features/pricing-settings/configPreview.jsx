import { ConfigPreview } from "./components/ConfigPreview/index.jsx";
import { mockApi } from "@/services/mockApi.js";
import { requestRefresh } from "@/app/navigation.js";
import { ActionButton } from "@/components/ActionButton";
import { planConfig } from "@/features/pricing-settings/applyConfig.js";
import { assert, clone } from "@/utils/format.js";
import { db } from "@/services/storage.js";
import {
  openModal,
  closeModal,
  toast,
} from "@/components/Modal/dialogStore.js";
export function configModal(next, label) {
  const plan = planConfig(next);
  const version = db.settings.version;
  const proposal = clone(next);
  let pending = false;
  async function apply() {
    if (pending || plan.blocking.length) return;
    pending = true;
    try {
      assert(
        version === db.settings.version,
        "Cấu hình đã đổi, cần xem trước lại.",
      );
      await mockApi.applyPricingSettings(proposal, label);
      closeModal();
      requestRefresh();
      toast("Đã áp dụng cấu hình và lưu lịch sử.");
    } catch (error) {
      toast(error.message, true);
    } finally {
      pending = false;
    }
  }
  openModal(
    "Xem trước thay đổi cấu hình",
    <ConfigPreview plan={plan} />,
    <>
      <ActionButton
        label="Hủy"
        action="close-modal"
        options={{
          onClick: closeModal,
        }}
      />{" "}
      <ActionButton
        label="Xác nhận áp dụng"
        action="config-apply"
        className="primary"
        options={{
          disabled: !!plan.blocking.length,
          onClick: apply,
        }}
      />
    </>,
  );
}
