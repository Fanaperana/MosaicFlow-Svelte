/** Grows a textarea to its content, so a card shows all of its text without an inner scrollbar. */
export function autosize(el: HTMLTextAreaElement) {
  const fit = () => {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  fit();
  el.addEventListener('input', fit);
  const observer = new ResizeObserver(fit);
  observer.observe(el);
  return {
    update: fit,
    destroy() {
      el.removeEventListener('input', fit);
      observer.disconnect();
    },
  };
}
