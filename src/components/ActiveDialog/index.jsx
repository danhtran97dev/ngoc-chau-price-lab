import { closeModal } from "@/components/Modal/dialogStore.js";
import Modal from "@/components/Modal";

export default function ActiveDialog({ modal }) {
  const headerActions = (
    <>
      <button
        type="button"
        className="small"
        data-action="close-modal"
        aria-label="Đóng"
        onClick={closeModal}
      >
        ✕
      </button>
    </>
  );
  if (modal.custom) return <div className="modal-wrap">{modal.body}</div>;
  return (
    <div className="modal-wrap">
      <Modal {...modal} headerActions={headerActions}>
        {modal.body}
      </Modal>
    </div>
  );
}
