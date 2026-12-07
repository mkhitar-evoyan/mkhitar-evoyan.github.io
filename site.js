const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    nav.classList.toggle("open", !isOpen);
  });

  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("open");
    });
  });
}

const tabList = document.querySelector(".project-tabs");
const projectTabs = [...document.querySelectorAll("[data-project-tab]")];
const projectPanels = [...document.querySelectorAll("[data-project-panel]")];

function activateProject(id, updateHash = false) {
  const activeTab = projectTabs.find((tab) => tab.dataset.projectTab === id);
  if (!activeTab) return;

  projectTabs.forEach((tab) => {
    const selected = tab === activeTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle("is-active", selected);
  });

  projectPanels.forEach((panel) => {
    const selected = panel.dataset.projectPanel === id;
    panel.hidden = !selected;
    panel.classList.toggle("is-active", selected);
    panel.setAttribute("aria-hidden", String(!selected));
  });

  if (updateHash && window.location.hash !== "#" + id) {
    window.history.replaceState(null, "", "#" + id);
  }
}

if (tabList && projectTabs.length && projectPanels.length) {
  projectTabs.forEach((tab) => {
    tab.addEventListener("click", () => activateProject(tab.dataset.projectTab, true));
  });

  tabList.addEventListener("keydown", (event) => {
    const currentIndex = projectTabs.indexOf(document.activeElement);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % projectTabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + projectTabs.length) % projectTabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = projectTabs.length - 1;
    else return;

    event.preventDefault();
    projectTabs[nextIndex].focus();
    activateProject(projectTabs[nextIndex].dataset.projectTab, true);
  });

  const activateFromHash = () => {
    const id = window.location.hash.slice(1);
    if (projectTabs.some((tab) => tab.dataset.projectTab === id)) activateProject(id);
  };

  activateFromHash();
  window.addEventListener("hashchange", activateFromHash);
  window.addEventListener("popstate", activateFromHash);
}

document.querySelectorAll("[data-slideshow]").forEach((gallery) => {
  const slides = [...gallery.querySelectorAll(".gallery-slide")];
  const dots = gallery.querySelector("[data-slide-dots]");
  const caption = gallery.querySelector("[data-current-caption]");
  const count = gallery.querySelector("[data-slide-count]");
  const previous = gallery.querySelector("[data-slide-prev]");
  const next = gallery.querySelector("[data-slide-next]");
  if (!slides.length) return;

  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.hidden = !active;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });

    const label = slides[activeIndex].dataset.caption || ("Photo " + (activeIndex + 1));
    if (caption) caption.textContent = label;
    if (count) count.textContent = String(activeIndex + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");

    [...(dots?.children || [])].forEach((dot, dotIndex) => {
      dot.setAttribute("aria-pressed", String(dotIndex === activeIndex));
    });
  };

  if (dots && slides.length > 1) {
    dots.replaceChildren();
    slides.forEach((slide, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "gallery-dot";
      dot.setAttribute("aria-label", "Show photo " + (index + 1) + ": " + (slide.dataset.caption || ""));
      dot.setAttribute("aria-pressed", "false");
      dot.addEventListener("click", () => showSlide(index));
      dots.append(dot);
    });
  } else if (dots) {
    dots.hidden = true;
  }

  if (slides.length < 2) {
    if (previous) previous.hidden = true;
    if (next) next.hidden = true;
  } else {
    previous?.addEventListener("click", () => showSlide(activeIndex - 1));
    next?.addEventListener("click", () => showSlide(activeIndex + 1));

    gallery.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") showSlide(activeIndex - 1);
      if (event.key === "ArrowRight") showSlide(activeIndex + 1);
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
      slides.forEach((slide) => {
        const image = slide.querySelector("img");
        if (image) image.loading = "eager";
      });

      window.setInterval(() => {
        const panel = gallery.closest("[data-project-panel]");
        const paused = document.hidden || panel?.hidden || gallery.matches(":hover") || gallery.contains(document.activeElement);
        if (!paused) showSlide(activeIndex + 1);
      }, 3000);
    }
  }

  showSlide(activeIndex);
});
