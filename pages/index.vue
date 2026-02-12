<template>
  <v-container fluid class="pa-6 pa-md-10 grey lighten-5">
    <!-- Main Dashboard Header Section -->
    <v-row align="center" justify="space-between" class="mb-10">
      <v-col cols="12" md="8">
        <div class="d-flex align-center mb-4">
          <v-icon color="primary" class="mr-2">mdi-chart-line</v-icon>
          <span
            class="text-overline font-weight-bold primary--text"
            style="letter-spacing: 2px"
            >Dashboard Overview</span
          >
        </div>
        <h1 class="text-h3 font-weight-black secondary--text mb-4">
          ລະບົບຄຸ້ມຄອງສະຖິຕິ SLMS
        </h1>
        <p
          class="text-subtitle-1 grey--text text--darken-2 font-weight-medium"
          style="max-width: 650px; line-height: 1.6"
        >
          ຍິນດີຕ້ອນຮັບເຂົ້າສູ່ລະບົບຄຸ້ມຄອງ ແລະ
          ຕິດຕາມຂໍ້ມູນສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແບບຄົບວົງຈອນ.
        </p>
      </v-col>

      <v-col cols="12" md="4" class="text-left text-md-right">
        <v-sheet
          color="white"
          elevation="2"
          rounded="xl"
          class="d-inline-flex align-center pa-4 border"
        >
          <div class="mr-4 text-right">
            <div class="caption grey--text font-weight-bold">ມື້ນີ້ແມ່ນ</div>
            <div class="body-2 font-weight-black primary--text">
              {{ currentDate }}
            </div>
          </div>
          <v-avatar color="primary" size="48" class="elevation-4">
            <v-icon dark>mdi-calendar-clock</v-icon>
          </v-avatar>
        </v-sheet>
      </v-col>
    </v-row>

    <!-- Navigation Levels - Professional Tabs Style -->
    <v-card flat rounded="xl" class="mb-8 pa-2 border grey lighten-4">
      <v-tabs
        v-model="tabIndex"
        centered
        background-color="transparent"
        hide-slider
        active-class="primary white--text rounded-lg elevation-4"
        class="custom-tabs"
      >
        <v-tab
          v-for="item in items"
          :key="item.id"
          class="font-weight-bold px-8 transition-fast-in-fast-out"
          @click="check = item.id"
        >
          <v-icon
            left
            small
            :color="tabIndex === items.indexOf(item) ? 'white' : 'primary'"
            >{{ item.icon }}</v-icon
          >
          {{ item.name }}
        </v-tab>
      </v-tabs>
    </v-card>

    <!-- Dynamic Dashboard Content Area -->
    <v-row>
      <v-col cols="12">
        <v-fade-transition mode="out-in">
          <div :key="check">
            <!-- Header Badge for Active Level -->
            <div class="d-flex align-center mb-6">
              <v-chip color="primary" class="font-weight-black px-4" label dark>
                LEVEL:
                {{ items.find((i) => i.id === check).name.split(" (")[0] }}
              </v-chip>
              <v-divider class="ml-4"></v-divider>
            </div>

            <!-- Content Card -->
            <v-card
              rounded="xl"
              class="pa-1 pa-md-6 border elevation-1"
              color="white"
            >
              <div class="content-body">
                <DashboardMinistry v-if="check === 1" />
                <DashboardProvince v-else-if="check === 2" />
                <DashboardCity v-else-if="check === 3" />
              </div>
            </v-card>
          </div>
        </v-fade-transition>
      </v-col>
    </v-row>

    <!-- Background Decorative Elements (Using Vuetify Overlays) -->
    <v-overlay
      :value="true"
      absolute
      opacity="0.02"
      color="primary"
      z-index="0"
      class="pointer-events-none"
    ></v-overlay>
  </v-container>
</template>

<script>
export default {
  name: "NationalDashboard",
  data() {
    return {
      check: 1,
      tabIndex: 0,
      items: [
        {
          id: 1,
          icon: "mdi-office-building",
          name: "ລະດັບສູນກາງ (ກະຊວງ)",
        },
        {
          id: 2,
          icon: "mdi-city",
          name: "ລະດັບທ້ອງຖິ່ນ (ແຂວງ)",
        },
        {
          id: 3,
          icon: "mdi-home-group",
          name: "ລະດັບພື້ນຖານ (ເມືອງ)",
        },
      ],
    };
  },
  computed: {
    currentDate() {
      return new Date().toLocaleDateString("lo-LA", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    },
  },
};
</script>

<style scoped>
/* Keeping only external font import and essential behavior configs */
@import url("https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&display=swap");

.v-application {
  font-family: "Outfit", "Noto Sans Lao Looped", sans-serif !important;
}

.custom-tabs >>> .v-tab {
  text-transform: none !important;
  letter-spacing: normal !important;
  min-height: 48px;
}

.border {
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
}

.pointer-events-none {
  pointer-events: none;
}

.content-body {
  min-height: 500px;
}
</style>
