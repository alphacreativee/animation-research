document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis();

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  ScrollTrigger.normalizeScroll(true);
  revealClipImage();
  directionImage();
});
function revealClipImage() {
  document.querySelectorAll(".reveal-animation").forEach((element) => {
    if (element.dataset.scriptInitialized) return;
    element.dataset.scriptInitialized = "true";

    const imageItems = document.querySelectorAll(".reveal-image-item");
    const itemsArray = Array.from(imageItems);

    itemsArray.forEach((item, index) => {
      item.style.zIndex = itemsArray.length - index;
    });
    itemsArray.slice(1).forEach((item) => {
      gsap.set(item, {
        clipPath: "inset(0 0 0 0)",
      });
    });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".reveal-animation",
        start: "top top",
        end: `+=${window.innerHeight * (itemsArray.length - 1)}px`,
        // markers: true,
        pin: true,
        scrub: true,
      },
    });

    itemsArray.forEach((item, index) => {
      tl.to(itemsArray[index - 1], {
        clipPath: "inset(0 0 100% 0)",
        ease: "power1.inOut",
        duration: 1,
      });
    });
  });
}
function directionImage() {
  const ITEM_HEIGHT = 500;
  const GAP = 40;
  const NUM_ITEMS = 3;
  const scrollDistance = ITEM_HEIGHT * (NUM_ITEMS - 1) - GAP;

  document.querySelectorAll(".direction-cols").forEach((section) => {
    const scrollConfig = {
      trigger: section,
      start: "top top",
      end: "+=200%",
      invalidateOnRefresh: true,
    };

    const contentsItem = section.querySelectorAll(".change-content-item");
    const itemsContentArray = Array.from(contentsItem);
    const total = itemsContentArray.length;
    let currentIndex = 0;

    gsap.set(itemsContentArray.slice(1), { opacity: 0 });

    function showItem(index) {
      if (index === currentIndex) return;

      // Kill animation đang chạy dở của 2 item liên quan
      gsap.killTweensOf(itemsContentArray[currentIndex]);
      gsap.killTweensOf(itemsContentArray[index]);

      gsap.to(itemsContentArray[currentIndex], { opacity: 0, duration: 0.3 });
      gsap.to(itemsContentArray[index], {
        opacity: 1,
        duration: 0.5,
        delay: 0.3,
      });

      currentIndex = index;
    }

    ScrollTrigger.create({
      ...scrollConfig,
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const index = Math.min(Math.floor(self.progress * total), total - 1);
        showItem(index);
      },
    });

    const animations = [
      {
        target: section.querySelector(
          ".direction-col:first-child .direction-list-image",
        ),
        vars: { y: scrollDistance },
      },
      {
        target: section.querySelector(
          ".direction-col:last-child .direction-list-image",
        ),
        vars: { y: -scrollDistance },
      },
      {
        target: section.querySelectorAll(".direction-col .direction-item img"),
        vars: { xPercent: -10 },
      },
    ];

    animations.forEach(({ target, vars }) => {
      gsap.to(target, {
        ...vars,
        ease: "none",
        scrollTrigger: { ...scrollConfig, scrub: 1 },
      });
    });
  });
}
