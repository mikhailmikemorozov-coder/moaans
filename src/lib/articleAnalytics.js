// Only the public slug goes into goal parameters, never a query, a form value or a contact.
export function articleSlug(path) {
  return /^\/blog\/([a-z0-9-]+)\/?$/.exec(path)?.[1];
}

// Both conditions must be met on this page view. Background tabs don't earn time.
export function watchArticle(article, onRead) {
  let remaining = 30_000;
  let started;
  let timer;
  let reached = false;

  function stop() {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
  }

  function measure() {
    if (document.hidden) return;
    const { top, height } = article.getBoundingClientRect();
    if (height > 0 && window.innerHeight >= top + height * 0.9) reached = true;
    if (reached && remaining <= 0) {
      stop();
      onRead();
    }
  }

  function visibility() {
    if (document.hidden) {
      if (started !== undefined) remaining -= performance.now() - started;
      started = undefined;
      clearTimeout(timer);
      return;
    }
    started = performance.now();
    if (remaining > 0) {
      timer = setTimeout(() => {
        remaining = 0;
        measure();
      }, remaining);
    }
    measure();
  }

  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  visibility();
  return stop;
}
