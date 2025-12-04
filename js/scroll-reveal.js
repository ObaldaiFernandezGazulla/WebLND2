// scroll reveal: handles elements already visible at load + IntersectionObserver

(function () {
  const revealClass = "reveal";
  const activeClass = "reveal-active";

  function elementIsInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
      rect.top <= (window.innerHeight || document.documentElement.clientHeight) - 20 &&
      rect.bottom >= 0
    );
  }

  function onIntersect(entries, observer) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add(activeClass);
        observer.unobserve(entry.target);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const nodes = Array.from(document.querySelectorAll(`.${revealClass}`));
    if (!nodes.length) return;

    // First: reveal elements that are already in viewport (important on load)
    nodes.forEach(el => {
      if (elementIsInViewport(el)) {
        el.classList.add(activeClass);
      }
    });

    // Now set up observer for the rest (if supported)
    if (!("IntersectionObserver" in window)) {
      // fallback: reveal all
      nodes.forEach(el => el.classList.add(activeClass));
      return;
    }

    const observer = new IntersectionObserver(onIntersect, {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.12
    });

    nodes.forEach(el => {
      if (!el.classList.contains(activeClass)) {
        observer.observe(el);
      }
    });

    // Also reveal on resize in case layout changed
    window.addEventListener("resize", function () {
      nodes.forEach(el => {
        if (!el.classList.contains(activeClass) && elementIsInViewport(el)) {
          el.classList.add(activeClass);
        }
      });
    });
  });
})();
