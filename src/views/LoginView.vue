<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { supabase } from "../lib/supabase";
import bonLogo from "../image/bon.jpg";

const router = useRouter();

const email = ref("");
const password = ref("");
const loading = ref(false);
const errorMsg = ref("");
const showPassword = ref(false);

const login = async () => {
  errorMsg.value = "";

  if (!email.value || !password.value) {
    errorMsg.value = "Please enter both email and password.";
    return;
  }

  loading.value = true;

  const { error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  });

  loading.value = false;

  if (error) {
    errorMsg.value = error.message;
    return;
  }

  router.push("/dashboard");
};
</script>

<template>
  <div class="login-page">
    <div class="login-wrap">
      <!-- LEFT: BRAND -->
      <div class="brand-side">
        <div class="brand-row">
          <img :src="bonLogo" alt="Boys of North" class="brand-logo" />
          <h1 class="brand-title">BOYS OF NORTH</h1>
        </div>
        <p class="brand-tagline">Control the Speed, Influence the Street</p>
      </div>

      <!-- RIGHT: LOGIN CARD -->
      <div class="login-card">
        <form @submit.prevent="login" class="form">
          <label class="field">
            <span class="field-label">Email</span>
            <input
              v-model="email"
              type="email"
              placeholder="Enter your email"
              autocomplete="email"
              class="input"
            />
          </label>

          <label class="field">
            <span class="field-label">Password</span>
            <div class="password-wrap">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter your password"
                autocomplete="current-password"
                class="input"
              />
              <button
                type="button"
                class="toggle-btn"
                @click="showPassword = !showPassword"
                tabindex="-1"
              >
                {{ showPassword ? "Hide" : "Show" }}
              </button>
            </div>
          </label>

          <button type="submit" class="submit-btn" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            {{ loading ? "Signing In..." : "Log In" }}
          </button>

          <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&display=swap");

.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: #0b0b0b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: Arial, sans-serif;
  padding: 24px;
  box-sizing: border-box;
}

.login-wrap {
  display: flex;
  align-items: center;
  gap: 70px;
  max-width: 1000px;
  width: 100%;
  flex-wrap: wrap;
  justify-content: center;
}

/* LEFT SIDE */
.brand-side {
  flex: 1;
  min-width: 280px;
  max-width: 460px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}

.brand-logo {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  flex-shrink: 0;
}

.brand-title {
  font-family: "Fraunces", serif;
  font-weight: 800;
  font-size: 38px;
  color: #c22a3d;
  margin: 0;
  letter-spacing: 0.5px;
  line-height: 1.05;
}

.brand-tagline {
  font-size: 22px;
  color: #f3efe9;
  margin: 0;
  line-height: 1.35;
  font-weight: 400;
}

/* RIGHT SIDE - LOGIN CARD */
.login-card {
  background: #151515;
  border: 1px solid #222;
  border-radius: 12px;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.35),
    0 12px 28px rgba(0, 0, 0, 0.4);
  padding: 28px 26px;
  width: 396px;
  max-width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #999;
}

.input {
  width: 100%;
  padding: 13px 16px;
  font-size: 16px; /* 16px min stops iOS auto-zoom on focus */
  background: #0f0f0f;
  border: 1px solid #333;
  border-radius: 6px;
  box-sizing: border-box;
  color: #fff;
  -webkit-appearance: none;
  appearance: none;
}

.input::placeholder {
  color: #5c5c5c;
}

.input:focus {
  outline: none;
  border-color: #c22a3d;
  box-shadow: 0 0 0 2px rgba(194, 42, 61, 0.2);
}

.password-wrap {
  position: relative;
  display: flex;
}

.password-wrap .input {
  padding-right: 64px;
}

.toggle-btn {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #c22a3d;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 10px 8px; /* bigger tap target on touch */
}

.toggle-btn:hover {
  color: #e0495c;
}

/* SUBMIT BUTTON */
.submit-btn {
  width: 100%;
  margin-top: 4px;
  padding: 14px;
  border: none;
  background: linear-gradient(90deg, #7a1620, #c22a3d);
  color: white;
  font-weight: bold;
  font-size: 16px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: opacity 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.submit-btn:hover {
  opacity: 0.9;
}

.submit-btn:disabled {
  background: #333;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error {
  color: #ff4d4d;
  font-size: 13px;
  margin: 4px 0 0;
  text-align: center;
}

/* TABLET / LARGE PHONE */
@media (max-width: 700px) {
  .login-wrap {
    flex-direction: column;
    gap: 32px;
  }

  .brand-side {
    text-align: center;
    min-width: 0;
  }

  .brand-row {
    justify-content: center;
  }

  .brand-title {
    font-size: 30px;
  }

  .brand-tagline {
    font-size: 18px;
  }

  .login-card {
    width: 100%;
    max-width: 420px;
  }
}

/* PHONES */
@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }

  .login-wrap {
    gap: 24px;
  }

  .brand-logo {
    width: 44px;
    height: 44px;
    border-radius: 10px;
  }

  .brand-row {
    gap: 10px;
    margin-bottom: 12px;
  }

  .brand-title {
    font-size: 24px;
    letter-spacing: 0.3px;
  }

  .brand-tagline {
    font-size: 15px;
    padding: 0 8px;
  }

  .login-card {
    padding: 22px 18px;
    border-radius: 10px;
  }

  .form {
    gap: 14px;
  }

  .input {
    padding: 12px 14px;
  }

  .password-wrap .input {
    padding-right: 58px;
  }

  .submit-btn {
    padding: 13px;
    font-size: 15px;
  }
}

/* SMALL PHONES (e.g. iPhone SE, 320px width) */
@media (max-width: 360px) {
  .login-page {
    padding: 12px;
  }

  .brand-title {
    font-size: 21px;
  }

  .brand-tagline {
    font-size: 14px;
  }

  .login-card {
    padding: 18px 14px;
  }
}

/* SHORT VIEWPORTS (landscape phones) */
@media (max-height: 500px) and (orientation: landscape) {
  .login-page {
    align-items: flex-start;
    padding: 16px;
  }

  .login-wrap {
    flex-direction: row;
    gap: 30px;
  }

  .brand-side {
    text-align: left;
  }

  .brand-row {
    justify-content: flex-start;
  }
}
</style>
