<template>
  <v-container fluid class="pa-0">
    <!-- Modern Header Section -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="10">
        <div class="d-flex align-center">
          <v-btn
            icon
            color="secondary"
            class="mr-4 grey lighten-4"
            @click="$router.back()"
          >
            <v-icon>mdi-arrow-left</v-icon>
          </v-btn>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ສ້າງກະຊວງໃໝ່
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ກະລຸນາກຳນົດຂໍ້ມູນພື້ນຖານຂອງກະຊວງ ແລະ ບັນຊີຜູ້ຈັດການລະບົບ
            </p>
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- Wizard Form Card -->
    <v-card
      flat
      rounded="xl"
      outlined
      class="mx-auto border-light elevation-1 overflow-hidden"
      max-width="800"
    >
      <!-- Wizard Progress Header -->
      <v-sheet color="primary lighten-5" class="pa-6 border-bottom">
        <v-row no-gutters align="center" justify="center">
          <div class="d-flex align-center mx-4">
            <v-avatar
              :color="step >= 1 ? 'primary' : 'grey lighten-2'"
              size="32"
              class="mr-3 elevation-2"
            >
              <span class="white--text font-weight-bold">1</span>
            </v-avatar>
            <span
              :class="step >= 1 ? 'primary--text' : 'grey--text'"
              class="font-weight-black"
              >ຂໍ້ມູນກະຊວງ</span
            >
          </div>
          <div style="width: 60px; height: 2px" class="grey lighten-2"></div>
          <div class="d-flex align-center mx-4">
            <v-avatar
              :color="step >= 2 ? 'primary' : 'grey lighten-2'"
              size="32"
              class="mr-3 elevation-2"
            >
              <span class="white--text font-weight-bold">2</span>
            </v-avatar>
            <span
              :class="step >= 2 ? 'primary--text' : 'grey--text'"
              class="font-weight-black"
              >ບັນຊີຜູ້ໃຊ້ Admin</span
            >
          </div>
        </v-row>
      </v-sheet>

      <v-divider></v-divider>

      <v-window v-model="step" class="pa-6 pa-md-10">
        <!-- Step 1: Ministry Profile -->
        <v-window-item :value="1">
          <div class="text-center mb-10">
            <h3 class="text-h5 font-weight-black secondary--text mb-2">
              ຂໍ້ມູນເບື້ອງຕົ້ນ
            </h3>
            <p class="grey--text">ອັບໂຫຼດຂໍ້ມູນໂລໂກ້ ແລະ ຊື່ຂອງກະຊວງ</p>
          </div>

          <v-row justify="center">
            <v-col cols="12" md="8">
              <!-- Upload Section -->
              <div class="d-flex flex-column align-center mb-8">
                <v-hover v-slot="{ hover }">
                  <v-avatar
                    size="180"
                    :color="image ? 'white' : 'primary lighten-5'"
                    class="elevation-4 cursor-pointer border-dashed"
                    @click="getImage"
                  >
                    <v-img v-if="image" :src="image" cover>
                      <template v-slot:placeholder>
                        <v-row
                          class="fill-height ma-0"
                          align="center"
                          justify="center"
                        >
                          <v-progress-circular
                            indeterminate
                            color="primary"
                          ></v-progress-circular>
                        </v-row>
                      </template>
                    </v-img>
                    <div v-else class="text-center">
                      <v-icon size="64" color="primary"
                        >mdi-camera-plus-outline</v-icon
                      >
                      <div class="primary--text font-weight-bold mt-2">
                        ອັບໂຫຼດໂລໂກ້
                      </div>
                    </div>

                    <v-fade-transition>
                      <div
                        v-if="hover && image"
                        class="d-flex align-center justify-center white--text"
                        style="
                          position: absolute;
                          width: 100%;
                          height: 100%;
                          background: rgba(0, 0, 0, 0.4);
                        "
                      >
                        <v-icon color="white" size="32"
                          >mdi-camera-flip-outline</v-icon
                        >
                      </div>
                    </v-fade-transition>

                    <v-overlay
                      absolute
                      :value="loading"
                      color="white"
                      opacity="0.8"
                      z-index="5"
                    >
                      <v-progress-circular
                        indeterminate
                        color="primary"
                      ></v-progress-circular>
                    </v-overlay>
                  </v-avatar>
                </v-hover>
                <div class="caption grey--text mt-3">
                  ຮອງຮັບໄຟລ໌ JPG, PNG (ບໍ່ເກີນ 2MB)
                </div>
                <v-file-input
                  id="picture"
                  v-model="images"
                  class="d-none"
                  @change="uploadImage"
                ></v-file-input>
              </div>

              <!-- Input Section -->
              <div class="mb-4">
                <label
                  class="text-subtitle-2 font-weight-black secondary--text d-block mb-2"
                  >ຊື່ກະຊວງ / ອົງການ</label
                >
                <v-text-field
                  v-model="user.ministry_title"
                  outlined
                  rounded="lg"
                  placeholder="ປ້ອນຊື່ກະຊວງເຕັມ..."
                  prepend-inner-icon="mdi-bank"
                  color="primary"
                  class="font-weight-bold"
                  :rules="[(v) => !!v || 'ກະລຸນາປ້ອນຊື່ກະຊວງ']"
                ></v-text-field>
              </div>
            </v-col>
          </v-row>
        </v-window-item>

        <!-- Step 2: Admin Account -->
        <v-window-item :value="2">
          <div class="text-center mb-10">
            <h3 class="text-h5 font-weight-black secondary--text mb-2">
              ຂໍ້ມູນບັນຊີຜູ້ໃຊ້
            </h3>
            <p class="grey--text">ກຳນົດສິດທິ ແລະ ລະຫັດຜ່ານສຳລັບຜູ້ຈັດການ</p>
          </div>

          <v-row justify="center">
            <v-col cols="12" md="8">
              <!-- Grid Fields -->
              <v-row>
                <v-col cols="12">
                  <label
                    class="text-subtitle-2 font-weight-black secondary--text d-block mb-2"
                    >ຊື່ຜູ້ໃຊ້ (Username)</label
                  >
                  <v-text-field
                    v-model="user.user_name"
                    outlined
                    rounded="lg"
                    placeholder="ຊື່ຜູ້ຈັດການລະບົບ"
                    prepend-inner-icon="mdi-account-tie"
                    color="primary"
                    class="font-weight-bold"
                    hide-details="auto"
                    :rules="[(v) => !!v || 'ກະລຸນາປ້ອນຊື່ຜູ້ໃຊ້']"
                  ></v-text-field>
                </v-col>

                <v-col cols="12">
                  <label
                    class="text-subtitle-2 font-weight-black secondary--text d-block mb-2"
                    >ສິດທິການເຂົ້າເຖິງ</label
                  >
                  <v-select
                    :items="roles"
                    v-model="user.role"
                    item-text="name"
                    item-value="name"
                    label="ເລືອກລະດັບສິດທິ"
                    outlined
                    rounded="lg"
                    prepend-inner-icon="mdi-shield-check"
                    color="primary"
                    class="font-weight-bold"
                    :rules="[(v) => !!v || 'ກະລຸນາເລືອກສິດທິ']"
                  ></v-select>
                </v-col>

                <v-col cols="12">
                  <label
                    class="text-subtitle-2 font-weight-black secondary--text d-block mb-2"
                    >ລະຫັດຜ່ານ (Password)</label
                  >
                  <v-text-field
                    v-model="user.password"
                    outlined
                    rounded="lg"
                    placeholder="ກຳນົດລະຫັດຜ່ານທີ່ປອດໄພ"
                    prepend-inner-icon="mdi-lock-outline"
                    type="password"
                    color="primary"
                    class="font-weight-bold"
                    hide-details="auto"
                    :rules="[(v) => !!v || 'ກະລຸນາປ້ອນລະຫັດຜ່ານ']"
                  ></v-text-field>
                </v-col>
              </v-row>

              <v-alert
                border="left"
                colored-border
                color="orange"
                elevation="2"
                class="mt-8 rounded-lg text-caption font-weight-medium"
              >
                ໝາຍເຫດ: ກະລຸນາຈົດຈຳຊື່ຜູ້ໃຊ້ ແລະ ລະຫັດຜ່ານໄວ້ໃຫ້ດີ
                ເພື່ອນຳໃຊ້ໃນການເຂົ້າສູ່ລະບົບຄັ້ງທຳອິດ.
              </v-alert>
            </v-col>
          </v-row>
        </v-window-item>
      </v-window>

      <v-divider></v-divider>

      <!-- Wizard Footer Actions -->
      <v-card-actions class="pa-6 pa-md-10 grey lighten-5">
        <v-btn
          v-if="step > 1"
          text
          large
          class="font-weight-bold grey--text text--darken-1 px-8 rounded-xl"
          @click="step--"
        >
          <v-icon left>mdi-chevron-left</v-icon>
          ກັບຄືນ
        </v-btn>

        <v-btn
          v-else
          text
          large
          class="font-weight-bold grey--text text--darken-1 px-8 rounded-xl"
          @click="$router.back()"
        >
          ຍົກເລີກ
        </v-btn>

        <v-spacer></v-spacer>

        <v-btn
          v-if="step < 2"
          color="primary"
          depressed
          large
          class="font-weight-black px-10 rounded-xl elevation-2 shadow-sm"
          @click="step++"
        >
          ຕໍ່ໄປ
          <v-icon right>mdi-chevron-right</v-icon>
        </v-btn>

        <v-btn
          v-else
          color="primary"
          depressed
          large
          class="font-weight-black px-10 rounded-xl elevation-2 shadow-sm"
          @click="create"
        >
          <v-icon left>mdi-content-save-check</v-icon>
          ບັນທຶກຂໍ້ມູນທັງໝົດ
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: "CreateMinistryAdmin",
  data() {
    return {
      images: "",
      image: "",
      imageUrl: "",
      loading: false,
      user: {
        ministry_title: "",
        user_name: "",
        role: "",
        password: "",
      },
      step: 1,
      roles: [
        { id: 1, name: "super_admin" },
        { id: 2, name: "ministry_admin" },
        { id: 3, name: "rural_admin" },
      ],
    };
  },
  methods: {
    async uploadImage(e) {
      if (!e) return;
      this.loading = true;
      this.image = URL.createObjectURL(e);
      const formData = new FormData();
      formData.append("file", e);
      try {
        const res = await this.$axios.post("upload", formData);
        this.imageUrl = res?.data?.url;
      } catch (error) {
        this.$toast.error("ອັບໂຫຼດຮູບບໍ່ສຳເລັດ");
      } finally {
        this.loading = false;
      }
    },
    getImage() {
      document.getElementById("picture").click();
    },
    async create() {
      try {
        if (
          !this.imageUrl ||
          !this.user.ministry_title ||
          !this.user.role ||
          !this.user.password ||
          !this.user.user_name
        ) {
          return this.$toast.error("ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ");
        }
        const data = {
          ministry_title: this.user.ministry_title,
          user_name: this.user.user_name,
          password: this.user.password,
          profile: this.imageUrl,
          role: this.user.role,
        };
        await this.$axios.post("/ministry", data);
        this.$toast.success("ສ້າງກະຊວງ ແລະ ບັນຊີສຳເລັດ");
        this.$router.back();
      } catch (error) {
        this.$toast.error("ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກ");
      }
    },
  },
};
</script>

<style scoped>
.v-application {
  font-family: "Outfit", "Noto Sans Lao Looped", sans-serif !important;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}

.border-bottom {
  border-bottom: 1px solid #e2e8f0 !important;
}

.border-dashed {
  border: 2px dashed #cbd5e1 !important;
  transition: all 0.3s ease;
}

.border-dashed:hover {
  border-color: var(--v-primary-base) !important;
  background-color: #f0f9ff !important;
}

.cursor-pointer {
  cursor: pointer;
}

.shadow-sm {
  box-shadow: 0 4px 12px rgba(var(--v-primary-base-rgb), 0.2) !important;
}

/* Custom transitions */
.v-window {
  transition: height 0.3s ease;
}
</style>
