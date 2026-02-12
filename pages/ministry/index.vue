<template>
  <v-container fluid class="pa-6 pa-md-10">
    <!-- Header Section -->
    <header class="mb-12">
      <div class="d-flex align-center mb-2">
        <v-avatar color="primary lighten-5" size="48" class="mr-4">
          <v-icon color="primary">mdi-bank-outline</v-icon>
        </v-avatar>
        <h1 class="text-h4 font-weight-black secondary--text">
          ໂຄງຮ່າງການຈັດຕັ້ງ
        </h1>
      </div>
      <p class="text-subtitle-1 grey--text text--darken-1 pl-16">
        ຂໍ້ມູນລວມຂອງບັນດາກະຊວງ ແລະ ອົງການທຽບເທົ່າໃນລະບົບ
      </p>
    </header>

    <!-- First Section: Ministries -->
    <section class="mb-16">
      <div class="d-flex align-center mb-8">
        <v-divider class="mr-4"></v-divider>
        <h2 class="text-h5 font-weight-black secondary--text text-no-wrap">
          <v-icon left color="primary">mdi-office-building-marker</v-icon>
          ຂໍ້ມູນຂອງກະຊວງ
        </h2>
        <v-divider class="ml-4"></v-divider>
      </div>

      <v-row>
        <v-col
          v-for="data in ministry"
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
              class="ministry-card rounded-xl overflow-hidden transition-swing border-light"
              @click="moveDepartment(data.id)"
            >
              <div class="card-gradient-bg pa-6 pb-0 d-flex justify-center">
                <v-avatar
                  size="140"
                  color="white"
                  class="elevation-4 border-primary logo-avatar"
                >
                  <v-img
                    :src="data.profile"
                    alt="ministry-logo"
                    lazy-src="/loading.gif"
                    contain
                    class="pa-2"
                  ></v-img>
                </v-avatar>
              </div>

              <v-card-text class="pa-6 text-center">
                <div
                  class="text-h6 font-weight-bold secondary--text mb-1 line-clamp-2"
                  style="height: 56px; overflow: hidden"
                >
                  {{ data.ministry_title }}
                </div>
                <v-chip
                  small
                  color="primary lighten-5"
                  class="primary--text font-weight-bold"
                >
                  ເບິ່ງລາຍລະອຽດ
                  <v-icon right x-small>mdi-arrow-right</v-icon>
                </v-chip>
              </v-card-text>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
    </section>

    <!-- Second Section: Equivalent Organizations -->
    <section>
      <div class="d-flex align-center mb-8">
        <v-divider class="mr-4"></v-divider>
        <h2 class="text-h5 font-weight-black secondary--text text-no-wrap">
          <v-icon left color="indigo">mdi-domain</v-icon>
          ຂໍ້ມູນອົງການທຽບເທົ່າກະຊວງ
        </h2>
        <v-divider class="ml-4"></v-divider>
      </div>

      <v-row>
        <v-col
          v-for="data in ministry2"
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
              class="ministry-card rounded-xl overflow-hidden transition-swing border-light"
              @click="moveDepartment(data.id)"
            >
              <div
                class="card-gradient-bg-indigo pa-6 pb-0 d-flex justify-center"
              >
                <v-avatar
                  size="140"
                  color="white"
                  class="elevation-4 border-indigo logo-avatar"
                >
                  <v-img
                    :src="data.profile"
                    alt="org-logo"
                    lazy-src="/loading.gif"
                    contain
                    class="pa-2"
                  ></v-img>
                </v-avatar>
              </div>

              <v-card-text class="pa-6 text-center">
                <div
                  class="text-h6 font-weight-bold secondary--text mb-1 line-clamp-2"
                  style="height: 56px; overflow: hidden"
                >
                  {{ data.ministry_title }}
                </div>
                <v-chip
                  small
                  color="indigo lighten-5"
                  class="indigo--text font-weight-bold"
                >
                  ເບິ່ງລາຍລະອຽດ
                  <v-icon right x-small>mdi-arrow-right</v-icon>
                </v-chip>
              </v-card-text>
            </v-card>
          </v-hover>
        </v-col>
      </v-row>
    </section>
  </v-container>
</template>

<script>
export default {
  name: "MinistryDirectoryPage",
  data() {
    return {
      ministry: [],
      ministry2: [],
    };
  },
  mounted() {
    this.getData();
  },
  methods: {
    moveDepartment(id) {
      this.$router.push(`/ministry/department/${id}`);
    },
    async getData() {
      try {
        const res = await this.$axios.get("/ministryData");
        const data = res?.data.rows || [];

        // Define Organizations equivalent to Ministry
        const equivalentOrgs = [
          "ທະນາຄານແຫ່ງສປປລາວ",
          "ອົງການກວດກາລັດຖະບານ",
          "ຫ້ອງວ່າການລັດຖະບານ",
        ];

        this.ministry = data.filter(
          (d) => !equivalentOrgs.includes(d.ministry_title)
        );
        this.ministry2 = data.filter((d) =>
          equivalentOrgs.includes(d.ministry_title)
        );
      } catch (error) {
        console.error("Error fetching ministry data:", error);
      }
    },
  },
};
</script>

<style scoped>
.ministry-card {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: #ffffff;
}

.ministry-card.on-hover {
  transform: translateY(-8px);
}

.card-gradient-bg {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  height: 120px;
  position: relative;
}

.card-gradient-bg-indigo {
  background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
  height: 120px;
  position: relative;
}

.logo-avatar {
  position: absolute;
  top: 40px;
  background-color: white !important;
  transition: transform 0.3s ease;
}

.on-hover .logo-avatar {
  transform: scale(1.05);
}

.border-primary {
  border: 4px solid #f0f9ff !important;
}

.border-indigo {
  border: 4px solid #eef2ff !important;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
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
</style>
