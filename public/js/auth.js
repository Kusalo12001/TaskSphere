import { toast } from "/js/utils.js";

async function post(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Request failed");
  return json;
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(registerForm).entries());
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      toast("Registered! Redirecting...", "success");
      //window.location.href = "/login";
      setTimeout(() => (location.href = "/dashboard"), 600);
    } catch (err) {
      const errorMsg = document.getElementById("errorMsg");
      errorMsg.textContent = err.message;
      errorMsg.style.display = "block";
    }
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(loginForm).entries());
    try {
      await post("/api/auth/login", form);
      toast("Logged in! Redirecting...", "success");
      setTimeout(() => (location.href = "/dashboard"), 600);
    } catch (err) {
      toast(err.message, "error");
      if (window.showLoginError) window.showLoginError(err.message);
    }
  });
}
// this for login page
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("passwordInput");

if (togglePassword && passwordInput) {
  passwordInput.type = "password";
  togglePassword.classList.remove("fa-eye");
  togglePassword.classList.add("fa-eye-slash");

  togglePassword.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    if (isHidden) {
      togglePassword.classList.remove("fa-eye-slash");
      togglePassword.classList.add("fa-eye");
    } else {
      togglePassword.classList.remove("fa-eye");
      togglePassword.classList.add("fa-eye-slash");
    }
  });
}
// Register Form Password Toggle
const registerTogglePassword = document.getElementById(
  "registerTogglePassword"
);
const registerPasswordInput = document.getElementById("registerPasswordInput");

if (registerTogglePassword && registerPasswordInput) {
  // Default state
  registerPasswordInput.type = "password";
  registerTogglePassword.classList.remove("fa-eye");
  registerTogglePassword.classList.add("fa-eye-slash");

  registerTogglePassword.addEventListener("click", () => {
    const isHidden = registerPasswordInput.type === "password";
    registerPasswordInput.type = isHidden ? "text" : "password";

    if (isHidden) {
      registerTogglePassword.classList.remove("fa-eye-slash");
      registerTogglePassword.classList.add("fa-eye");
    } else {
      registerTogglePassword.classList.remove("fa-eye");
      registerTogglePassword.classList.add("fa-eye-slash");
    }
  });
}
