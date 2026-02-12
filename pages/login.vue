<template>
  <div id="login-page">
    <v-container class="fill-height justify-center px-4" fluid>
      <v-card class="login-container-card elevation-24 overflow-hidden">
        <v-row class="fill-height">
          <!-- Left Side: Full Brand Image Section -->
          <v-col
            cols="12"
            md="6"
            class="brand-section d-none d-md-flex align-center justify-center p-0"
          >
            <!-- Background Image with Overlay -->
            <div class="brand-image-bg"></div>
            <div class="brand-overlay"></div>

            <div class="brand-content text-center px-10">
              <v-avatar size="100" class="logo-avatar mb-6 elevation-10">
                <v-img
                  src="data:image/png;base64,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"
                  contain
                ></v-img>
              </v-avatar>
              <h1 class="brand-title">SLMS ADMIN</h1>
              <p class="brand-subtitle">Smart Logistics Management System</p>
              <div class="brand-decoration"></div>
            </div>
          </v-col>

          <!-- Right Side: Login Form Section -->
          <v-col
            cols="12"
            md="6"
            class="login-form-section d-flex align-center"
          >
            <div class="login-form-content w-100 px-8 py-10">
              <div class="mb-10 text-center text-md-left">
                <h2 class="form-title">Login</h2>
                <p class="form-subtitle">
                  Enter your credentials to access the dashboard
                </p>
              </div>

              <v-form
                ref="form"
                v-model="valid"
                lazy-validation
                @submit.prevent="login()"
              >
                <!-- Username -->
                <div class="field-item mb-6">
                  <label class="input-label">Username</label>
                  <v-text-field
                    v-model="user.user_name"
                    :rules="[(v) => !!v || 'Username is required']"
                    outlined
                    flat
                    dense
                    hide-details="auto"
                    placeholder="Enter username"
                    prepend-inner-icon="mdi-account-outline"
                    class="themed-input"
                  ></v-text-field>
                </div>

                <!-- Password -->
                <div class="field-item mb-8">
                  <label class="input-label">Password</label>
                  <v-text-field
                    v-model="user.password"
                    :rules="[(v) => !!v || 'Password is required']"
                    outlined
                    flat
                    dense
                    hide-details="auto"
                    placeholder="Enter password"
                    prepend-inner-icon="mdi-lock-outline"
                    :append-icon="
                      show ? 'mdi-eye-outline' : 'mdi-eye-off-outline'
                    "
                    :type="show ? 'text' : 'password'"
                    @click:append="show = !show"
                    class="themed-input"
                  ></v-text-field>
                </div>

                <!-- Action Button -->
                <v-btn
                  color="primary"
                  block
                  depressed
                  large
                  height="52"
                  :loading="loading"
                  type="submit"
                  class="login-submit-btn mb-6"
                >
                  <span class="font-weight-bold">Sign In</span>
                  <v-icon right>mdi-arrow-right</v-icon>
                </v-btn>

                <div class="footer-note text-center">
                  <v-icon small color="grey lighten-1">mdi-shield-check</v-icon>
                  <span>Secured and encrypted connection</span>
                </div>
              </v-form>
            </div>
          </v-col>
        </v-row>
      </v-card>
    </v-container>
  </div>
</template>

<script>
export default {
  layout: "Black",
  name: "LoginPage",
  middleware: "unAuth",
  data() {
    return {
      valid: true,
      show: false,
      user: {
        user_name: "huevang",
        password: "huevang",
      },
    };
  },
  computed: {
    loading() {
      return this.$store.state.auth.loading;
    },
  },
  methods: {
    login() {
      if (this.$refs.form.validate()) {
        this.$store.dispatch("auth/isLogin", { ...this.user });
      } else {
        this.$toast.error("Please enter username and password");
      }
    },
  },
};
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;600;800&display=swap");

#login-page {
  background-color: #f1f5f9;
  min-height: 100vh;
  font-family: "Inter", sans-serif;
  position: relative;
}

.login-container-card {
  max-width: 1000px;
  max-height: 700px;
  border-radius: 24px !important;
  border: none !important;
  background: white;
  position: relative;
  z-index: 2;
}

/* Brand Section (Left Side) */
.brand-section {
  position: relative;
  overflow: hidden;
  color: white;
}

.brand-image-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url("/images/login-bg.png") no-repeat center center;
  background-size: cover;
  transition: transform 0.8s ease;
  z-index: 0;
}

.brand-section:hover .brand-image-bg {
  transform: scale(1.05);
}

.brand-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* Using primary color with transparency as an overlay */
  background: linear-gradient(
    135deg,
    rgba(var(--v-primary-base-rgb), 0.85) 0%,
    rgba(13, 148, 136, 0.9) 100%
  );
  z-index: 1;
}

.brand-content {
  position: relative;
  z-index: 2;
}

.logo-avatar {
  background: white !important;
  border: 5px solid rgba(255, 255, 255, 0.2);
}

.brand-title {
  font-family: "Outfit", sans-serif;
  font-weight: 800;
  font-size: 2.2rem;
  letter-spacing: 2px;
  margin-bottom: 8px;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.brand-subtitle {
  font-size: 1rem;
  opacity: 0.95;
  font-weight: 400;
  letter-spacing: 1px;
}

.brand-decoration {
  width: 60px;
  height: 4px;
  background: white;
  margin: 30px auto 0;
  border-radius: 2px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

/* Login Form Section (Right Side) */
.login-form-section {
  background: white;
}

.form-title {
  font-family: "Outfit", sans-serif;
  font-weight: 700;
  font-size: 1.8rem;
  color: #1e293b;
  margin-bottom: 8px;
}

.form-subtitle {
  color: #64748b;
  font-size: 0.95rem;
}

.input-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 8px;
  margin-left: 4px;
}

.themed-input >>> .v-input__control >>> .v-input__slot {
  background: #f8fafc !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 12px !important;
  padding: 8px 16px !important;
  transition: all 0.3s ease;
}

.themed-input.v-input--is-focused >>> .v-input__control >>> .v-input__slot {
  background: white !important;
  border-color: var(--v-primary-base) !important;
  box-shadow: 0 0 0 4px rgba(var(--v-primary-base-rgb), 0.1) !important;
}

.themed-input >>> .v-icon {
  color: #94a3b8 !important;
}

.login-submit-btn {
  border-radius: 12px !important;
  text-transform: none !important;
  font-size: 1.1rem !important;
  box-shadow: 0 4px 15px rgba(var(--v-primary-base-rgb), 0.3) !important;
}

.footer-note {
  font-size: 0.8rem;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

/* Base Primary RGB for shadow/box-shadow */
:root {
  --v-primary-base-rgb: 0, 150, 136; /* Default teal, will be overwritten by vuetify runtime if needed */
}

/* Mobile responsive fixes */
@media (max-width: 959px) {
  .login-container-card {
    max-width: 450px;
    min-height: auto;
  }
}
</style>
