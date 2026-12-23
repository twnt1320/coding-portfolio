/*
  main.js
  코모레비 홈페이지의 동작을 담당합니다.
  1) 모바일 메뉴
  2) 메뉴 분류
  3) 사진 갤러리 크게 보기
  4) 오늘 영업시간 표시
  5) 예약 문의 창과 입력값 확인
*/

document.addEventListener("DOMContentLoaded", function () {
  const header = document.getElementById("site-header");
  const banner = document.querySelector(".demo-banner");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = document.querySelectorAll(".nav-list a");
  const sections = document.querySelectorAll("main section[id]");
  const yearEl = document.getElementById("year");

  // 안내 문구가 두 줄이 되어도 헤더가 그 아래에 붙도록 실제 높이를 기록합니다.
  function syncBannerHeight() {
    if (!banner) {
      return;
    }

    document.documentElement.style.setProperty("--banner-h", banner.offsetHeight + "px");
  }

  syncBannerHeight();
  window.addEventListener("resize", syncBannerHeight);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncBannerHeight);
  }

  // 푸터의 연도를 올해로 넣습니다.
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 모바일 메뉴 ---------- */
  function setMenuOpen(isOpen) {
    if (!siteNav || !navToggle) {
      return;
    }

    siteNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    // 메뉴 바깥을 누르면 닫습니다.
    document.addEventListener("click", function (event) {
      const menuIsOpen = navToggle.getAttribute("aria-expanded") === "true";
      if (!menuIsOpen) {
        return;
      }

      const clickedInsideMenu = siteNav.contains(event.target);
      const clickedToggle = navToggle.contains(event.target);
      if (!clickedInsideMenu && !clickedToggle) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- 스크롤하면 헤더 선을 보이고, 현재 구역 메뉴를 표시합니다 ---------- */
  function updateHeader() {
    if (!header) {
      return;
    }

    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function updateActiveNav() {
    let currentId = "";

    sections.forEach(function (section) {
      const top = section.offsetTop - 160;
      if (window.scrollY >= top) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      link.classList.toggle("is-active", href === "#" + currentId);
    });
  }

  window.addEventListener("scroll", function () {
    updateHeader();
    updateActiveNav();
  });

  updateHeader();
  updateActiveNav();

  /* ---------- 메뉴 분류: 전체 / 코스 / 요리 / 곁들임 ---------- */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const menuItems = document.querySelectorAll(".menu-item");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.getAttribute("data-filter");

      filterButtons.forEach(function (item) {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
      });

      menuItems.forEach(function (menuItem) {
        const category = menuItem.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        menuItem.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* ---------- 갤러리: 사진을 누르면 크게 보여 줍니다 ---------- */
  const galleryButtons = document.querySelectorAll(".gallery-item");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let galleryIndex = 0;
  let lastGalleryButton = null;

  // 갤러리 버튼 안의 사진과 글자를 모아 둡니다.
  const galleryPhotos = Array.from(galleryButtons).map(function (button) {
    const image = button.querySelector("img");
    const caption = button.querySelector("span");
    return {
      src: image.getAttribute("src"),
      alt: image.getAttribute("alt"),
      caption: caption.textContent,
    };
  });

  function showGalleryPhoto(index) {
    const total = galleryPhotos.length;
    galleryIndex = (index + total) % total;
    const photo = galleryPhotos[galleryIndex];

    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
    lightboxCaption.textContent = photo.caption;
  }

  function openLightbox(index, opener) {
    lastGalleryButton = opener;
    showGalleryPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    document.body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    document.body.classList.remove("lightbox-open");
    if (lastGalleryButton) {
      lastGalleryButton.focus();
    }
  }

  galleryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const index = Number(button.getAttribute("data-gallery-index"));
      openLightbox(index, button);
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-close-lightbox]").forEach(function (closer) {
      closer.addEventListener("click", closeLightbox);
    });

    lightboxPrev.addEventListener("click", function () {
      showGalleryPhoto(galleryIndex - 1);
    });

    lightboxNext.addEventListener("click", function () {
      showGalleryPhoto(galleryIndex + 1);
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) {
        return;
      }

      if (event.key === "Escape") {
        closeLightbox();
      }

      if (event.key === "ArrowLeft") {
        showGalleryPhoto(galleryIndex - 1);
      }

      if (event.key === "ArrowRight") {
        showGalleryPhoto(galleryIndex + 1);
      }
    });
  }

  /* ---------- 영업시간: 오늘 요일을 표시합니다 ---------- */
  const today = new Date().getDay(); // 0은 일요일, 1은 월요일
  const todayRow = document.querySelector('.hours-table tr[data-day="' + today + '"]');
  const hoursToday = document.getElementById("hours-today");
  const dayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

  if (todayRow) {
    todayRow.classList.add("is-today");
  }

  if (hoursToday && todayRow) {
    const hourParts = todayRow.querySelectorAll("td span");
    const todayHours = hourParts.length
      ? Array.from(hourParts).map(function (part) { return part.textContent; }).join(" · ")
      : todayRow.querySelector("td").textContent;
    hoursToday.textContent = "오늘은 " + dayNames[today] + "입니다. " + todayHours;
  }

  /* ---------- 예약 문의 창 ---------- */
  const reserveDialog = document.getElementById("reserve-dialog");
  const reserveForm = document.getElementById("reserve-form");
  const formStatus = document.getElementById("form-status");
  const dateInput = document.getElementById("guest-date");
  const openButtons = document.querySelectorAll("[data-open-reserve]");
  const closeButtons = document.querySelectorAll("[data-close-reserve]");
  const timeSelect = document.getElementById("guest-time");
  let lastReserveButton = null;

  function updateDateMin() {
    if (!dateInput) {
      return;
    }

    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    dateInput.min = now.getFullYear() + "-" + month + "-" + day;
  }

  // 오늘 이전 날짜는 고를 수 없게 합니다.
  updateDateMin();

  function getWeekday(dateValue) {
    const parts = dateValue.split("-");
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.getDay();
  }

  // 영업시간과 마지막 주문 시각에 맞는 예약 시간만 고를 수 있게 합니다.
  function allowedTimes(dateValue) {
    if (!dateValue) {
      return ["11:30", "12:30", "13:30", "17:30", "18:30", "19:30"];
    }

    const weekday = getWeekday(dateValue);
    if (weekday === 1) {
      return [];
    }

    // 주말은 12:00에 문을 열므로 11:30은 선택할 수 없습니다.
    if (weekday === 0 || weekday === 6) {
      return ["12:30", "13:30", "17:30", "18:30", "19:30"];
    }

    return ["11:30", "12:30", "13:30", "17:30", "18:30", "19:30"];
  }

  function refreshTimeOptions() {
    if (!timeSelect) {
      return;
    }

    const allowed = allowedTimes(dateInput ? dateInput.value : "");
    Array.from(timeSelect.options).forEach(function (option) {
      if (!option.value) {
        return;
      }

      option.disabled = allowed.indexOf(option.value) === -1;
    });

    if (timeSelect.value && allowed.indexOf(timeSelect.value) === -1) {
      timeSelect.value = "";
    }

    const hint = document.getElementById("time-hint");
    if (!hint) {
      return;
    }

    const weekday = dateInput && dateInput.value ? getWeekday(dateInput.value) : -1;
    if (weekday === 0 || weekday === 6) {
      hint.textContent = "주말은 12:00에 문을 열어 11:30을 선택할 수 없습니다.";
    } else if (weekday === 1) {
      hint.textContent = "월요일은 정기 휴무입니다.";
    } else {
      hint.textContent = "";
    }
  }

  refreshTimeOptions();

  if (dateInput) {
    dateInput.addEventListener("change", refreshTimeOptions);
  }

  function openReserveDialog(event) {
    lastReserveButton = event.currentTarget;
    setMenuOpen(false);
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.classList.remove("is-ok", "is-error");
    }
    refreshTimeOptions();
    if (reserveDialog && typeof reserveDialog.showModal === "function") {
      reserveDialog.showModal();
      document.getElementById("guest-name").focus();
    }
  }

  function closeReserveDialog() {
    if (reserveDialog && reserveDialog.open) {
      reserveDialog.close();
    }

    if (lastReserveButton) {
      lastReserveButton.focus();
    }
  }

  openButtons.forEach(function (button) {
    button.addEventListener("click", openReserveDialog);
  });

  closeButtons.forEach(function (button) {
    button.addEventListener("click", closeReserveDialog);
  });

  // 예약 창 바깥의 어두운 배경을 누르면 닫습니다.
  if (reserveDialog) {
    reserveDialog.addEventListener("click", function (event) {
      if (event.target === reserveDialog) {
        closeReserveDialog();
      }
    });

    reserveDialog.addEventListener("close", function () {
      if (lastReserveButton) {
        lastReserveButton.focus();
      }
    });
  }

  function setFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
  }

  function clearErrors() {
    setFieldError("guest-name", "name-error", "");
    setFieldError("guest-phone", "phone-error", "");
    setFieldError("guest-date", "date-error", "");
    setFieldError("guest-time", "time-error", "");
    setFieldError("guest-count", "count-error", "");
    formStatus.textContent = "";
    formStatus.classList.remove("is-ok", "is-error");
  }

  function isValidPhone(value) {
    // 숫자만 남긴 뒤, 9자리에서 11자리인지 확인합니다.
    const digits = value.replace(/[^0-9]/g, "");
    return digits.length >= 9 && digits.length <= 11;
  }

  function isMonday(dateValue) {
    // 날짜 문자열은 시간대 차이로 요일이 밀리지 않게 나누어 읽습니다.
    return getWeekday(dateValue) === 1;
  }

  if (reserveForm) {
    reserveForm.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors();

      const name = document.getElementById("guest-name").value.trim();
      const phone = document.getElementById("guest-phone").value.trim();
      const date = document.getElementById("guest-date").value;
      const time = document.getElementById("guest-time").value;
      const count = document.getElementById("guest-count").value;
      let firstInvalid = null;

      if (!name) {
        setFieldError("guest-name", "name-error", "이름을 입력해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-name");
      }

      if (!isValidPhone(phone)) {
        setFieldError("guest-phone", "phone-error", "연락 가능한 전화번호를 입력해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-phone");
      }

      if (!date) {
        setFieldError("guest-date", "date-error", "희망 날짜를 선택해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-date");
      } else if (dateInput.min && date < dateInput.min) {
        setFieldError("guest-date", "date-error", "오늘 이후의 날짜를 선택해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-date");
      } else if (isMonday(date)) {
        setFieldError("guest-date", "date-error", "월요일은 정기 휴무입니다. 다른 날짜를 선택해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-date");
      }

      if (!time) {
        setFieldError("guest-time", "time-error", "희망 시간을 선택해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-time");
      } else if (date && allowedTimes(date).indexOf(time) === -1) {
        setFieldError("guest-time", "time-error", "선택한 날짜의 영업시간에 맞는 시간을 골라 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-time");
      }

      if (!count) {
        setFieldError("guest-count", "count-error", "인원을 선택해 주세요.");
        firstInvalid = firstInvalid || document.getElementById("guest-count");
      }

      if (firstInvalid) {
        formStatus.textContent = "입력하지 않았거나 확인할 내용이 있습니다.";
        formStatus.classList.add("is-error");
        firstInvalid.focus();
        formStatus.scrollIntoView({ block: "nearest" });
        return;
      }

      // 서버가 없으므로 실제 예약은 보내지 않습니다.
      formStatus.textContent =
        name + " 님, 문의 내용을 확인했습니다. 가상 음식점이라 실제 예약은 접수되지 않습니다.";
      formStatus.classList.add("is-ok");
      reserveForm.reset();
      updateDateMin();
      refreshTimeOptions();
      formStatus.scrollIntoView({ block: "nearest" });
    });

    reserveForm.addEventListener("input", function () {
      formStatus.textContent = "";
      formStatus.classList.remove("is-ok", "is-error");
    });
  }
});
