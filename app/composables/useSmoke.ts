const storageKey = "smoke";

export function useSmoke() {
  const enabled = useState("smoke-enabled", () => false);

  function restore() {
    enabled.value = localStorage.getItem(storageKey) !== "off";
  }

  function toggle() {
    enabled.value = !enabled.value;
    localStorage.setItem(storageKey, enabled.value ? "on" : "off");
  }

  return { enabled, restore, toggle };
}
