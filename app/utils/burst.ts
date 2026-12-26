export const burstEvent = "smoke-burst";

export function burstFrom(element: Element) {
  const area = element.getBoundingClientRect();
  const detail = { x: area.left + area.width / 2, y: area.top + area.height / 2 };
  window.dispatchEvent(new CustomEvent(burstEvent, { detail }));
}
