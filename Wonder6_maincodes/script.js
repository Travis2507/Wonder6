document.addEventListener("DOMContentLoaded", () => {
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

  let isSignUp = false;

  function showAlert(message, type = "danger") {
    authAlert.textContent = message;
    authAlert.className = `alert alert-${type} py-2 px-3 small`;
  }

  function clearAlert() {
    authAlert.className = "alert d-none py-2 px-3 small";
    authAlert.textContent = "";
  }

  // Toggle between Log In and Sign Up
  switchBtn.addEventListener("click", () => {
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

  // Show / hide password
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      const icon = btn.querySelector("i");
      const isHidden = target.type === "password";

      target.type = isHidden ? "text" : "password";
      icon.className = isHidden ? "bi bi-eye-slash" : "bi bi-eye";
    });
  });

  // Form validation & submit handling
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

    // Demo feedback (replace with real backend API call when ready)
    showAlert(
      isSignUp
        ? `Account created for ${email}!`
        : `Welcome back, ${email}!`,
      "success"
    );
  });
});
