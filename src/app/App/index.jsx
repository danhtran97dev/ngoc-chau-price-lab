import { useEffect } from "react";
import AppRouter from "@/app/router.jsx";
import DialogLayer from "@/components/DialogLayer";
import { closeTopDialog } from "@/components/Modal/dialogStore.js";
import { sessionDirty } from "@/services/storage.js";

export default function App() {
  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape") closeTopDialog();
    }
    function protectSession(event) {
      if (sessionDirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("beforeunload", protectSession);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("beforeunload", protectSession);
    };
  }, []);
  return (
    <>
      <AppRouter />
      <DialogLayer />
    </>
  );
}
