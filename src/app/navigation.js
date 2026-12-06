let navigate;
let revision = 0;
const listeners = new Set();

export function setNavigator(fn) {
  navigate = fn;
  return () => {
    if (navigate === fn) navigate = undefined;
  };
}

export function navigateTo(path) {
  navigate(path);
}

export function go(path) {
  if ((window.location.hash.slice(1) || "/overview") === path) requestRefresh();
  else navigateTo(path);
}

export function subscribeToRefresh(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPageRevision() {
  return revision;
}

export function requestRefresh() {
  revision++;
  for (const listener of listeners) listener();
}
