/*
  main.js
  이 파일은 화면의 '동작'을 담당합니다.
  1) 모바일 메뉴 열기/닫기
  2) 스크롤에 따른 헤더 스타일과 현재 메뉴 표시
  3) 요소가 화면에 들어올 때 부드럽게 나타나기
  4) 기술 막대 채우기
  5) 연락 폼 입력값 확인
*/

// HTML이 모두 준비된 뒤에 코드를 실행합니다.
document.addEventListener("DOMContentLoaded", function () {
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = document.querySelectorAll(".nav-list a");
  const sections = document.querySelectorAll("main section[id]");
  const yearEl = document.getElementById("year");
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  // 푸터의 연도를 올해로 자동 입력합니다.
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 모바일 메뉴 ---------- */
  function setMenuOpen(isOpen) {
    siteNav.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    // 메뉴 항목을 누르면 메뉴를 닫습니다.
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    // Esc 키로도 메뉴를 닫을 수 있습니다.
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

    // 화면이 넓어져 데스크톱 메뉴로 바뀌면 모바일 메뉴를 닫습니다.
    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- 맨 위로: 헤더 높이만큼 어긋나지 않게 페이지 맨 위로 이동합니다 ---------- */
  const backToTop = document.getElementById("back-to-top");
  const logoLink = document.querySelector(".logo");

  function scrollToTop(event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", "#home");
    setMenuOpen(false);
  }

  if (backToTop) {
    backToTop.addEventListener("click", scrollToTop);
  }

  if (logoLink) {
    logoLink.addEventListener("click", scrollToTop);
  }

  /* ---------- 스크롤: 헤더 그림자 + 현재 메뉴 ---------- */
  function updateHeader() {
    if (window.scrollY > 8) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }

  function updateActiveNav() {
    let currentId = "home";

    sections.forEach(function (section) {
      const top = section.offsetTop - 120;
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

  /* ---------- 스크롤 등장 효과 ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  const skillBars = document.querySelectorAll(".skill-bar");

  // IntersectionObserver: 요소가 화면에 보이는지 감시합니다.
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");

        // 기술 막대라면 data-level 값만큼 채웁니다.
        if (entry.target.classList.contains("skill-bar")) {
          const level = entry.target.getAttribute("data-level") || "0";
          entry.target.style.setProperty("--level", level + "%");
          entry.target.classList.add("is-filled");
        }

        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.2,
    }
  );

  revealItems.forEach(function (item) {
    observer.observe(item);
  });

  skillBars.forEach(function (bar) {
    observer.observe(bar);
  });

  /* ---------- 연락 폼 검사 ---------- */
  function showStatus(message, type) {
    formStatus.textContent = message;
    formStatus.classList.remove("is-error", "is-ok");
    if (type) {
      formStatus.classList.add(type);
    }
  }

  function isValidEmail(value) {
    // 아주 단순한 이메일 형식 검사입니다.
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      // 페이지가 새로고침되지 않게 막습니다.
      event.preventDefault();

      const nameInput = document.getElementById("name");
      const emailInput = document.getElementById("email");
      const messageInput = document.getElementById("message");

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      nameInput.classList.remove("is-invalid");
      emailInput.classList.remove("is-invalid");
      messageInput.classList.remove("is-invalid");
      nameInput.removeAttribute("aria-invalid");
      emailInput.removeAttribute("aria-invalid");
      messageInput.removeAttribute("aria-invalid");

      if (!name) {
        nameInput.classList.add("is-invalid");
        nameInput.setAttribute("aria-invalid", "true");
        showStatus("이름을 입력해 주세요.", "is-error");
        nameInput.focus();
        return;
      }

      if (!isValidEmail(email)) {
        emailInput.classList.add("is-invalid");
        emailInput.setAttribute("aria-invalid", "true");
        showStatus("올바른 이메일 주소를 입력해 주세요.", "is-error");
        emailInput.focus();
        return;
      }

      if (message.length < 10) {
        messageInput.classList.add("is-invalid");
        messageInput.setAttribute("aria-invalid", "true");
        showStatus("메시지는 10자 이상 적어 주세요.", "is-error");
        messageInput.focus();
        return;
      }

      // 이 사이트에는 서버가 없습니다.
      // 그래서 입력값만 확인한 뒤, 아래 이메일로 직접 보내 달라고 안내합니다.
      showStatus(
        "입력값을 확인했습니다. 실제 전송은 아직 연결되어 있지 않으니 xodnrntrnt29@gmail.com 으로 보내 주세요.",
        "is-ok"
      );
      form.reset();
    });

    // 다시 입력을 시작하면 이전 오류 표시와 안내 문구를 지웁니다.
    ["name", "email", "message"].forEach(function (fieldId) {
      const field = document.getElementById(fieldId);
      field.addEventListener("input", function () {
        field.classList.remove("is-invalid");
        field.removeAttribute("aria-invalid");
        showStatus("");
      });
    });
  }
});
