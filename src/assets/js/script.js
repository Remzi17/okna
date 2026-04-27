import "./scripts/init.js";
import "./components.js";

//
//
//
//
// Общие скрипты

// Слайдер типов пленок
if (document.querySelector(".types-container")) {
  let typesSlider = new Swiper(".types-container", {
    loop: true,
    // freeMode: {
    //   enabled: true,
    //   momentum: true,
    //   momentumRatio: 1,
    //   momentumVelocityRatio: 1,
    // },
    resistanceRatio: 0,
    navigation: {
      nextEl: ".types__next",
      prevEl: ".types__prev",
    },
    keyboard: {
      enabled: true,
      onlyInViewport: false,
    },
    speed: 500,
    spaceBetween: 20,
    breakpoints: {
      1: {
        slidesPerView: "auto",
      },
      992: {
        slidesPerView: 3,
      },
      1700: {
        slidesPerView: 4,
      },
    },
  });
}

// Переключение слайдов
document.addEventListener("DOMContentLoaded", () => {
  const sliders = document.querySelectorAll("[data-slider]");

  if (!sliders.length) return;

  sliders.forEach((slider) => {
    const wrapper = slider.querySelector("[data-slider-wrapper]");
    const btnNext = slider.querySelector("[data-slider-next]");
    const btnPrev = slider.querySelector("[data-slider-prev]");
    const items = slider.querySelectorAll("[data-slider-item]");

    if (!wrapper || !btnNext || !btnPrev || items.length < 2) return;

    let currentIndex = 0;
    let isAnimating = false;
    let isResizing = false;
    let resizeTimeout;
    let scrollTimeout;

    const getItemWidthWithGap = () => {
      if (!items.length) return 0;
      const style = getComputedStyle(wrapper);
      const gap = parseInt(style.columnGap || style.gap || "0");
      return items[0].offsetWidth + gap;
    };

    const getMaxScroll = () => wrapper.scrollWidth - wrapper.clientWidth;

    const getTargetLeft = (index) => {
      if (index < 0 || index >= items.length) return wrapper.scrollLeft;
      const item = items[index];
      const wrapperRect = wrapper.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      return wrapper.scrollLeft + (itemRect.left - wrapperRect.left);
    };

    const ease = (t) => 1 - Math.pow(1 - t, 3);

    const animateScroll = (to, duration = 300) => {
      const start = wrapper.scrollLeft;
      const change = to - start;
      const startTime = performance.now();

      isAnimating = true;
      wrapper.style.scrollSnapType = "none";

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = ease(progress);

        wrapper.scrollLeft = start + change * eased;

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          wrapper.scrollLeft = Math.round(to);
          requestAnimationFrame(() => {
            wrapper.style.scrollSnapType = "x mandatory";
            isAnimating = false;
            updateButtons();
          });
        }
      };

      requestAnimationFrame(animate);
    };

    const updateButtons = () => {
      const maxScroll = getMaxScroll();
      const tolerance = 1;

      btnPrev.disabled = wrapper.scrollLeft <= tolerance;
      btnNext.disabled = wrapper.scrollLeft >= maxScroll - tolerance;
    };

    btnNext.addEventListener("click", () => {
      if (isAnimating || currentIndex >= items.length - 1) return;

      const nextIndex = currentIndex + 1;
      let target = getTargetLeft(nextIndex);

      const maxScroll = getMaxScroll();
      if (target > maxScroll) {
        target = maxScroll;
      }

      currentIndex = nextIndex;

      const willReachEnd = target >= maxScroll - 1;
      if (willReachEnd) {
        btnNext.disabled = true;
      }

      btnPrev.disabled = false;

      animateScroll(target);
    });

    btnPrev.addEventListener("click", () => {
      if (isAnimating || currentIndex <= 0) return;

      const prevIndex = currentIndex - 1;
      let target = getTargetLeft(prevIndex);

      target = Math.max(0, target);

      currentIndex = prevIndex;

      const willReachStart = target <= 1;
      if (willReachStart) {
        btnPrev.disabled = true;
      }

      btnNext.disabled = false;

      animateScroll(target);
    });

    wrapper.addEventListener("scroll", () => {
      if (isAnimating || isResizing) return;

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const itemWidthWithGap = getItemWidthWithGap();
        if (itemWidthWithGap === 0) return;

        let newIndex = Math.round(wrapper.scrollLeft / itemWidthWithGap);
        newIndex = Math.max(0, Math.min(newIndex, items.length - 1));

        currentIndex = newIndex;
        updateButtons();
      }, 80);
    });

    window.addEventListener("resize", () => {
      isResizing = true;
      clearTimeout(resizeTimeout);

      resizeTimeout = setTimeout(() => {
        const maxScroll = getMaxScroll();
        let target = getTargetLeft(currentIndex);
        if (target > maxScroll) target = maxScroll;

        wrapper.scrollLeft = Math.round(target);

        isResizing = false;
        updateButtons();
      }, 120);
    });

    updateButtons();
  });
});

// Калькулятор
document.addEventListener("DOMContentLoaded", () => {
  const calc = document.querySelector(".calc");
  if (!calc) return;

  const steps = calc.querySelectorAll(".calc__step");
  const progressItems = calc.querySelectorAll(".calc__progress-item");
  const nextBtn = calc.querySelector(".calc__next");
  const prevBtn = calc.querySelector(".calc__prev");
  const stepCount = calc.querySelector(".calc__step-count");

  let currentStep = 0;

  const totalSteps = steps.length;
  const visibleSteps = totalSteps;

  function goToStep(index) {
    if (index < 0 || index >= totalSteps) return;

    steps.forEach((step, i) => {
      step.classList.toggle("is-active", i === index);
    });

    currentStep = index;

    updateNav();
    updateProgress();
  }

  function updateNav() {
    const nav = calc.querySelector(".calc__nav");

    if (currentStep === totalSteps - 1) {
      nav.style.display = "none";
      return;
    } else {
      nav.style.display = "";
    }

    if (currentStep < visibleSteps) {
      stepCount.textContent = `Шаг ${currentStep + 1}/${visibleSteps - 1}`;
    } else {
      stepCount.textContent = "";
    }

    if (currentStep === 0) {
      prevBtn.style.display = "none";
    } else {
      prevBtn.style.display = "";
    }

    if (currentStep === totalSteps - 1) {
      nextBtn.style.display = "none";
    } else {
      nextBtn.style.display = "";
    }
  }

  function updateProgress() {
    progressItems.forEach((item, i) => {
      item.classList.remove("is-active", "is-completed");

      if (i < currentStep) {
        item.classList.add("is-completed");
      } else if (i === currentStep) {
        item.classList.add("is-active");
      }
    });
  }

  function validateStep() {
    if (currentStep >= visibleSteps) return true;

    const step = steps[currentStep];
    const inputs = step.querySelectorAll('input[type="radio"], input[type="checkbox"]');

    if (!inputs.length) return true;

    let checked = false;

    inputs.forEach((input) => {
      if (input.checked) checked = true;
    });

    return checked;
  }

  function getCalcData() {
    const data = new FormData();
    const steps = calc.querySelectorAll(".calc__step");

    steps.forEach((step, index) => {
      const titleEl = step.querySelector(".calc__step-title");
      if (!titleEl) return;

      const question = titleEl.textContent.trim();

      if (step.querySelector("form")) {
        return;
      }

      const checked = step.querySelector("input:checked");

      if (!checked) {
        return;
      }

      let answer = "";

      const label = checked.closest(".calc__option");
      if (label) {
        const textEl = label.querySelector(".calc__option-title");
        if (textEl) {
          answer = textEl.textContent.trim();
        }
      }

      if (!answer) {
        answer = checked.value;
      }

      data.append(`quiz[${index}][question]`, question);
      data.append(`quiz[${index}][answer]`, answer);
    });

    const form = calc.querySelector(".calc__form form");

    if (form) {
      const formData = new FormData(form);

      formData.forEach((value, key) => {
        data.append(key, value);
      });
    }

    return data;
  }

  async function sendCalcForm() {
    if (calc.classList.contains("sending")) return;

    const data = getCalcData();

    if (!data) {
      return false;
    }

    calc.classList.add("sending");

    try {
      const response = await fetch("/mail.php", {
        method: "POST",
        body: data,
      });

      if (!response.ok) {
        console.error("Ошибка отправки");
        return false;
      }

      return true;
    } catch (err) {
      console.error("Ошибка сети:", err);
      return false;
    } finally {
      calc.classList.remove("sending");
    }
  }

  nextBtn.addEventListener("click", async () => {
    const step = steps[currentStep];
    const form = step.querySelector("form");

    if (form) {
      if (!form.checkValidity()) {
        form.reportValidity();
        step.classList.add("is-error");
        return;
      }

      step.classList.remove("is-error");

      const success = await sendCalcForm();

      if (!success) return;

      goToStep(currentStep + 1);
      return;
    }

    if (!validateStep()) {
      step.classList.add("is-error");
      return;
    }

    step.classList.remove("is-error");

    goToStep(currentStep + 1);
  });

  prevBtn.addEventListener("click", () => {
    goToStep(currentStep - 1);
  });

  calc.addEventListener("input", (e) => {
    const step = steps[currentStep];

    if (step.querySelector("form")) {
      step.classList.remove("is-error");
    }
  });

  calc.addEventListener("change", (e) => {
    const input = e.target;
    const step = steps[currentStep];

    if (!input.classList.contains("calc__option-input")) return;

    step.classList.remove("is-error");

    setTimeout(() => {
      if (currentStep < visibleSteps) {
        goToStep(currentStep + 1);
      }
    }, 200);
  });

  goToStep(0);
});

// Активные тултипы для до/после
document.addEventListener("DOMContentLoaded", () => {
  const splitviews = document.querySelectorAll("[data-splitview]");

  if (!splitviews.length) return;

  splitviews.forEach((slider) => {
    const resizer = slider.querySelector("[data-splitview-arrow]");
    const tooltips = slider.querySelectorAll(".application-tooltip__item");

    if (!resizer || !tooltips.length) return;

    const updateTooltips = () => {
      const sliderRect = slider.getBoundingClientRect();
      const resizerRect = resizer.getBoundingClientRect();

      const lineX = resizerRect.left - sliderRect.left;

      let current = null;
      let max = -Infinity;

      tooltips.forEach((tooltip) => {
        const rect = tooltip.querySelector(".application-tooltip__item-circle").getBoundingClientRect();
        const tooltipCenter = rect.left - sliderRect.left + rect.width * 0.01;

        if (lineX >= tooltipCenter && tooltipCenter > max) {
          max = tooltipCenter;
          current = tooltip;
        }
      });

      tooltips.forEach((tooltip) => {
        if (window.innerWidth <= 991) {
          tooltip.classList.toggle("active", tooltip === current);
        } else {
          const rect = tooltip.querySelector(".application-tooltip__item-circle").getBoundingClientRect();
          const tooltipCenter = rect.left - sliderRect.left + rect.width * 0.01;

          if (lineX >= tooltipCenter) {
            tooltip.classList.add("active");
          } else {
            tooltip.classList.remove("active");
          }
        }
      });
    };

    document.addEventListener("mousemove", updateTooltips);
    document.addEventListener("touchmove", updateTooltips);

    window.addEventListener("resize", updateTooltips);

    updateTooltips();
  });
});
