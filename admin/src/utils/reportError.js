export function reportError(notify, setError, message) {
  setError(message);
  notify(message, "error");
}
