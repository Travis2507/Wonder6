document.addEventListener("DOMContentLoaded", () => {
  const modalEl = document.getElementById("authModal");
  const authModal = modalEl && window.bootstrap ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;

  const authForm = document.getElementById("authForm");
  const formTitle = document.getElementById("formTitle");
  const submitBtn = document.getElementById("submitBtn");
  const switchBtn = document.getElementById("switchBtn");
  const switchText = document.getElementById("switchText");
  const confirmBox = document.getElementById("confirmBox");
  const confirmPassword = document.getElementById("confirmPassword");
  const loginOptions = document.getElementById("loginOptions");
  const passwordInput = document.getElementById("password");
  const emailInput = document.getElementById("email");
  const authAlert = document.getElementById("authAlert");
  const forgotLink = document.getElementById("forgotLink");

  let isSignUp = false;

  function showAlert(message, type = "danger") {
    if (!authAlert) return;
    authAlert.textContent = message;
    authAlert.className = `alert alert-${type} py-2 px-3 small`;
  }

  function clearAlert() {
    if (!authAlert) return;
    authAlert.className = "alert d-none py-2 px-3 small";
    authAlert.textContent = "";
  }

  // 1. Close (X) button inside modal
  const closeBtn = modalEl ? modalEl.querySelector(".custom-close") : null;
  if (closeBtn && authModal) {
    closeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      authModal.hide();
    });
  }

  // 2. Toggle between LOG IN and SIGN UP
  if (switchBtn) {
    switchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      isSignUp = !isSignUp;
      clearAlert();

      formTitle.textContent = isSignUp ? "SIGN UP" : "LOG IN";
      submitBtn.textContent = isSignUp ? "CREATE ACCOUNT" : "LOG IN";
      switchText.textContent = isSignUp ? "Already have an account?" : "Don't have an account?";
      switchBtn.textContent = isSignUp ? "LOG IN" : "SIGN UP";

      confirmBox.classList.toggle("d-none", !isSignUp);
      confirmPassword.required = isSignUp;
      passwordInput.autocomplete = isSignUp ? "new-password" : "current-password";
      loginOptions.classList.toggle("d-none", isSignUp);
    });
  }

  // 3. Forgot password link
  if (forgotLink) {
    forgotLink.addEventListener("click", (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!email) {
        showAlert("Enter your email address first to reset your password.", "warning");
        emailInput.focus();
        return;
      }
      showAlert(`Password reset instructions sent to ${email} (demo).`, "info");
    });
  }

  // 4. Eye icon (show / hide password)
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;

      const icon = btn.querySelector("i");
      const isHidden = target.type === "password";
      target.type = isHidden ? "text" : "password";

      if (icon) {
        icon.className = isHidden ? "bi bi-eye-slash" : "bi bi-eye";
      }
    });
  });

  // 5. Form submit validation
  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      clearAlert();

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      const confirm = confirmPassword.value;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAlert("Please enter a valid email address.");
        emailInput.focus();
        return;
      }

      if (password.length < 6) {
        showAlert("Password must be at least 6 characters long.");
        passwordInput.focus();
        return;
      }

      if (isSignUp && password !== confirm) {
        showAlert("Passwords do not match.");
        confirmPassword.focus();
        return;
      }

      showAlert(
        isSignUp ? `Account created for ${email}!` : `Welcome back, ${email}!`,
        "success"
      );
    });
  }

  // 6. Menu button & Search button in navbar
  const menuBtn = document.querySelector(".menu-btn");
  const searchBtn = document.querySelector(".search-btn");

  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      let navDrawer = document.getElementById("quickNavDrawer");
      if (!navDrawer) {
        navDrawer = document.createElement("div");
        navDrawer.id = "quickNavDrawer";
        navDrawer.className = "bg-dark text-white p-3 position-fixed top-0 start-0 h-100 shadow";
        navDrawer.style.cssText = "width: 240px; z-index: 1050;";
        navDrawer.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-3">
            <strong>WONDER 6</strong>
            <button type="button" class="btn-close btn-close-white" id="closeDrawer"></button>
          </div>
          <ul class="list-unstyled d-flex flex-column gap-2">
            <li><a href="index.html" class="text-white text-decoration-none">Home</a></li>
            <li><a href="Genre.html" class="text-white text-decoration-none">Browse by Genre</a></li>
            <li><a href="Loginpage.html" class="text-white text-decoration-none">Login</a></li>
          </ul>
        `;
        document.body.appendChild(navDrawer);
        document.getElementById("closeDrawer").addEventListener("click", () => {
          navDrawer.classList.add("d-none");
        });
      } else {
        navDrawer.classList.toggle("d-none");
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      let searchBar = document.getElementById("quickSearchBar");
      if (!searchBar) {
        searchBar = document.createElement("div");
        searchBar.id = "quickSearchBar";
        searchBar.className = "bg-dark p-2 position-fixed start-50 translate-middle-x shadow rounded";
        searchBar.style.cssText = "top: 72px; z-index: 1040; width: min(90vw, 420px);";
        searchBar.innerHTML = `
          <form class="d-flex gap-2" id="quickSearchForm">
            <input type="search" class="form-control form-control-sm" placeholder="Search movies..." required>
            <button type="submit" class="btn btn-sm btn-success">Go</button>
          </form>
        `;
        document.body.appendChild(searchBar);
        document.getElementById("quickSearchForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const query = e.target.querySelector("input").value.trim();
          if (query) {
            window.location.href = `Genre.html?search=${encodeURIComponent(query)}`;
          }
        });
      } else {
        searchBar.classList.toggle("d-none");
      }
    });
  }
});
