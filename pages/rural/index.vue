<template>
  <v-container fluid class="pa-6 pa-md-10">
    <!-- Header Section -->
    <header class="mb-12">
      <div class="d-flex align-center mb-2">
        <v-avatar color="primary lighten-5" size="48" class="mr-4">
          <v-icon color="primary">mdi-map-marker-radius-outline</v-icon>
        </v-avatar>
        <h1 class="text-h4 font-weight-black secondary--text">
          ຂໍ້ມູນການຈັດຕັ້ງທ້ອງຖິ່ນ
        </h1>
      </div>
      <p class="text-subtitle-1 grey--text text--darken-1 pl-16">
        ລາຍຊື່ແຂວງ ແລະ ນະຄອນຫຼວງ ທັງໝົດໃນລະບົບການຄຸ້ມຄອງ
      </p>
    </header>

    <!-- Province Grid Section -->
    <section>
      <div class="d-flex align-center mb-8">
        <v-divider class="mr-4"></v-divider>
        <h2 class="text-h5 font-weight-black secondary--text text-no-wrap">
          <v-icon left color="primary">mdi-city-variant-outline</v-icon>
          ລາຍຊື່ແຂວງ / ນະຄອນຫຼວງ
        </h2>
        <v-divider class="ml-4"></v-divider>
      </div>

      <v-row v-if="province && province.rows">
        <v-col
          v-for="data in province.rows"
          :key="data.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <v-hover v-slot="{ hover }">
            <v-card
              :elevation="hover ? 12 : 1"
              :class="{ 'on-hover': hover }"
              class="province-card rounded-xl overflow-hidden transition-swing border-light"
              @click="moveDepartment(data.id)"
            >
              <!-- Decorative Top Background -->
              <div class="card-header-bg pa-6 pb-0 d-flex justify-center">
                <v-avatar
                  size="140"
                  color="white"
                  class="elevation-4 border-white-4 logo-avatar"
                >
                  <v-img
                    :src="data.profile"
                    alt="province-logo"
                    lazy-src="/loading.gif"
                    contain
                    class="pa-2"
                  ></v-img>
                </v-avatar>
              </div>

              <v-card-text class="pa-6 text-center pt-10">
                <div
                  class="text-h6 font-weight-bold secondary--text mb-2 line-clamp-1"
                >
                  {{ data.province_title }}
                </div>

                <div
                  class="d-flex justify-center align-center grey--text text--darken-1 mb-4"
                >
                  <v-icon x-small class="mr-1"
                    >mdi-office-building-outline</v-icon
                  >
                  <span class="caption font-weight-medium"
                    >ຈັດການຂໍ້ມູນພະແນກ</span
                  >
                </div>

                <v-btn
                  block
                  depressed
                  color="primary lighten-5"
                  class="primary--text font-weight-black rounded-lg"
                >
                  ເບິ່ງລາຍລະອຽດ
                  <v-icon right small>mdi-chevron-right</v-icon>
                </v-btn>
              </v-card-text>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>

      <!-- Loading State -->
      <v-row v-else-if="loading">
        <v-col v-for="i in 8" :key="i" cols="12" sm="6" md="4" lg="3">
          <v-skeleton-loader
            type="card, list-item-two-line"
          ></v-skeleton-loader>
        </v-col>
      </v-row>
    </section>
  </v-container>
</template>

<script>
export default {
  name: "ProvinceDirectoryPage",

  data() {
    return {
      images: "",
      image: "",
      province_title: "",
      role: this.$cookies.get("role"),
      dialog: false,
    };
  },
  mounted() {
    this.$store.dispatch("province/getProvince");
    this.$store.dispatch("province/getAllProvince");
  },
  computed: {
    province() {
      return this.$store.state.province.province;
    },
    loading() {
      return this.$store.state.province.loading;
    },
  },
  methods: {
    moveDepartment(id) {
      this.$router.push(`/rural/department/${id}`);
    },
    uploadImage(e) {
      this.url = URL.createObjectURL(e);
      this.image = this.url;
    },
    getImage() {
      document.getElementById("picture").click();
    },
  },
};
</script>

<style scoped>
.province-card {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: #ffffff;
}

.province-card.on-hover {
  transform: translateY(-8px);
}

.card-header-bg {
  background: linear-gradient(
    135deg,
    #f0fdf4 0%,
    #dcfce7 100%
  ); /* Soft Green Gradient */
  height: 120px;
  position: relative;
}

.logo-avatar {
  position: absolute;
  top: 40px;
  background-color: white !important;
  transition: transform 0.3s ease;
  z-index: 2;
}

.on-hover .logo-avatar {
  transform: scale(1.05);
}

.border-white-4 {
  border: 4px solid white !important;
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}

.transition-swing {
  transition: 0.3s cubic-bezier(0.25, 0.8, 0.5, 1) !important;
}

/* Page Header Typography */
.text-h4 {
  font-family: "Outfit", sans-serif !important;
  letter-spacing: -0.02em !important;
}

.secondary--text {
  color: #0f172a !important; /* Slate 900 */
}

/* Custom shadow for green theme */
.on-hover {
  box-shadow: 0 20px 25px -5px rgba(34, 197, 94, 0.1),
    0 10px 10px -5px rgba(34, 197, 94, 0.04) !important;
}
</style>
