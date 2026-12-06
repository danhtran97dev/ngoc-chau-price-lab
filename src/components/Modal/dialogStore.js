import { storageOK } from "@/services/storage.js";
import { useSyncExternalStore } from "react";

let dialogs = {};
let notification = null;
let timer;
let revision = 0;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function updateDialogs(next) {
  dialogs = next;
  for (const listener of listeners) listener();
}

function setNotification(value) {
  notification = value;
  for (const listener of listeners) listener();
}

export function useDialogs() {
  return useSyncExternalStore(subscribe, () => dialogs);
}

export function useNotification() {
  return useSyncExternalStore(subscribe, () => notification);
}

export function toast(message, bad = false) {
  if (!bad && !storageOK)
    message += " · Chỉ lưu trong phiên; xuất JSON trước khi đóng trang.";
  setNotification({ message, bad });
  clearTimeout(timer);
  timer = setTimeout(() => setNotification(null), 5000);
}

export function closeModal() {
  if (dialogs.modal || dialogs.confirmation) updateDialogs({});
}

export function closeTopDialog() {
  if (dialogs.confirmation) updateDialogs({ modal: dialogs.modal });
  else closeModal();
}

export function openModal(title, body, footer, narrow = false, options = {}) {
  updateDialogs({
    modal: { id: ++revision, title, body, footer, narrow, ...options },
  });
}

export function confirmation(title, body, callback) {
  updateDialogs({ ...dialogs, confirmation: { title, body, callback } });
}
