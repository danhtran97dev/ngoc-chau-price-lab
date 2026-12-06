import ActiveDialog from "@/components/ActiveDialog";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  useDialogs,
  useNotification,
  closeTopDialog,
  toast,
} from "@/components/Modal/dialogStore.js";
import Modal from "@/components/Modal";

export default function DialogLayer() {
  const { modal, confirmation } = useDialogs();
  const notification = useNotification();
  useEffect(() => {
    if (!modal) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [Boolean(modal)]);

  async function confirm() {
    closeTopDialog();
    try {
      await confirmation.callback();
    } catch (error) {
      toast(error.message, true);
    }
  }

  return (
    <>
      <div id="notifications" aria-live="polite">
        {notification && (
          <div className={"toast " + (notification.bad ? "bad" : "")}>
            {notification.message}
          </div>
        )}
      </div>
      {modal &&
        createPortal(
          <ActiveDialog key={modal.id} modal={modal} />,
          document.body,
        )}
      {confirmation &&
        createPortal(
          <div className="modal-wrap" style={{ zIndex: 26 }}>
            <Modal
              title={confirmation.title}
              narrow
              footer={
                <>
                  <button type="button" onClick={closeTopDialog}>
                    Hủy
                  </button>
                  <button type="button" className="primary" onClick={confirm}>
                    Xác nhận
                  </button>
                </>
              }
            >
              {confirmation.body}
            </Modal>
          </div>,
          document.body,
        )}
    </>
  );
}
