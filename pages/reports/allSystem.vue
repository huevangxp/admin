<template>
  <v-container fluid class="pa-6 pa-md-10">
    <!-- Header Controls -->
    <v-row align="center" justify="space-between" class="mb-8">
      <v-col cols="12" sm="6">
        <h1 class="text-h4 font-weight-black secondary--text">
          Delivery Overview
        </h1>
        <p class="grey--text font-weight-medium mb-0 mt-1">
          ສັງລວມຂໍ້ມູນການຈັດສົ່ງ ແລະ ຕິດຕາມສະຖານະລະບົບທົ່ວປະເທດ
        </p>
      </v-col>
      <v-col
        cols="12"
        sm="6"
        class="text-right d-flex justify-end align-center"
      >
        <v-btn
          text
          rounded="lg"
          class="mr-2 font-weight-bold grey--text text--darken-2"
        >
          <v-icon left>mdi-sort-variant</v-icon> Sorting
        </v-btn>
        <v-btn
          text
          rounded="lg"
          class="mr-2 font-weight-bold grey--text text--darken-2"
        >
          <v-icon left>mdi-filter-variant</v-icon> Filter
        </v-btn>
        <v-btn
          text
          rounded="lg"
          class="mr-4 font-weight-bold grey--text text--darken-2"
        >
          <v-icon left>mdi-view-column-outline</v-icon> Manage columns
        </v-btn>
        <v-btn
          color="primary"
          depressed
          rounded="lg"
          class="font-weight-bold px-6 py-5"
        >
          <v-icon left>mdi-plus</v-icon> Add new delivery
        </v-btn>
      </v-col>
    </v-row>

    <!-- Professional Status Tabs -->
    <v-tabs
      v-model="tab"
      color="primary"
      class="mb-8 custom-tabs"
      background-color="transparent"
    >
      <v-tab class="text-none font-weight-bold px-6">All</v-tab>
      <v-tab class="text-none font-weight-bold px-6">Planned</v-tab>
      <v-tab class="text-none font-weight-bold px-6">In Progress</v-tab>
      <v-tab class="text-none font-weight-bold px-6">Pending</v-tab>
    </v-tabs>

    <!-- SaintNick Style Data Table -->
    <v-card flat rounded="xl" class="border-light overflow-hidden">
      <v-simple-table class="delivery-table">
        <template v-slot:default>
          <thead>
            <tr>
              <th class="px-6 checkbox-col">
                <v-checkbox hide-details dense class="ma-0"></v-checkbox>
              </th>
              <th class="text-left font-weight-bold grey--text">
                Province Name
              </th>
              <th class="text-left font-weight-bold grey--text">
                District Name
              </th>
              <th class="text-center font-weight-bold grey--text">Office</th>
              <th class="text-center font-weight-bold grey--text">Status</th>
              <th class="text-center font-weight-bold grey--text">Boss</th>
              <th class="text-center font-weight-bold grey--text">Sub-Boss</th>
              <th class="text-center font-weight-bold grey--text">Unit</th>
              <th class="text-center font-weight-bold grey--text">Actions</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(item, index) in listing" :key="'group-' + index">
              <!-- Province Summary Row -->
              <tr class="province-row">
                <td class="px-6">
                  <v-checkbox hide-details dense class="ma-0"></v-checkbox>
                </td>
                <td class="font-weight-black secondary--text py-4">
                  <div class="d-flex align-center">
                    <v-avatar size="32" color="primary lighten-5" class="mr-3">
                      <v-icon small color="primary">mdi-map-marker</v-icon>
                    </v-avatar>
                    {{ item.province }}
                  </div>
                </td>
                <td class="grey--text font-weight-bold italic">
                  Total Summary
                </td>
                <td class="text-center font-weight-bold">
                  {{ item.allOffice }}
                </td>
                <td class="text-center">
                  <v-chip
                    color="green lighten-5"
                    text-color="green darken-2"
                    x-small
                    class="font-weight-black"
                    >Delivered</v-chip
                  >
                </td>
                <td class="text-center">{{ item.boss }}</td>
                <td class="text-center">{{ item.subBoss }}</td>
                <td class="text-center">{{ item.unit }}</td>
                <td class="text-center">
                  <v-btn icon small color="grey lighten-1"
                    ><v-icon small>mdi-trash-can-outline</v-icon></v-btn
                  >
                  <v-btn icon small color="grey lighten-1"
                    ><v-icon small>mdi-pencil-outline</v-icon></v-btn
                  >
                </td>
              </tr>
              <!-- District Rows -->
              <tr
                v-for="(city, cIdx) in item.district"
                :key="'city-' + index + '-' + cIdx"
                class="district-row"
              >
                <td class="px-6"></td>
                <td class="border-none"></td>
                <td class="font-weight-medium secondary--text opacity-8">
                  {{ city.city_title }}
                </td>
                <td class="text-center font-weight-bold">{{ city.office }}</td>
                <td class="text-center">
                  <v-chip
                    :color="getStatusColor(city.office)"
                    x-small
                    class="font-weight-black"
                    >{{ getStatusText(city.office) }}</v-chip
                  >
                </td>
                <td class="text-center">{{ city.boss }}</td>
                <td class="text-center">{{ city.subBoss }}</td>
                <td class="text-center">{{ city.unit }}</td>
                <td class="text-center">
                  <v-btn icon small color="grey lighten-1"
                    ><v-icon small>mdi-trash-can-outline</v-icon></v-btn
                  >
                  <v-btn icon small color="grey lighten-1"
                    ><v-icon small>mdi-pencil-outline</v-icon></v-btn
                  >
                </td>
              </tr>
            </template>
          </tbody>
        </template>
      </v-simple-table>

      <!-- Pagination -->
      <div class="pa-6 grey lighten-5 d-flex align-center justify-center">
        <v-btn icon small disabled class="mx-2"
          ><v-icon>mdi-chevron-left</v-icon></v-btn
        >
        <v-btn
          depressed
          small
          fab
          color="primary"
          class="mx-1 white--text"
          x-small
          >1</v-btn
        >
        <v-btn text small fab class="mx-1" x-small>2</v-btn>
        <v-btn text small fab class="mx-1" x-small>3</v-btn>
        <span class="mx-4 grey--text">...</span>
        <v-btn text small fab class="mx-1" x-small>10</v-btn>
        <v-btn icon small class="mx-2"
          ><v-icon>mdi-chevron-right</v-icon></v-btn
        >
      </div>
    </v-card>

    <!-- Floating Print Action -->
    <v-fab-transition>
      <v-btn
        color="secondary"
        dark
        fixed
        bottom
        right
        fab
        large
        class="mb-10 mr-4 shadow-xl"
        @click="$router.push('/reports/printAllSystem')"
      >
        <v-icon>mdi-printer</v-icon>
      </v-btn>
    </v-fab-transition>
  </v-container>
</template>

<script>
export default {
  name: "SaintNickDeliveryReport",
  data() {
    return {
      tab: 0,
      search: "",
      e_headers: "Delivery Report",
      allCity: [],
      allProvince: [],
      allOffices: [],
      allUnits: [],
      allEmployee: [],
    };
  },
  mounted() {
    this.getData();
  },
  computed: {
    listing() {
      return this.allProvince.map((el) => {
        const districts = this.allCity.filter((e) => e.province_id == el.id);
        const districtDetails = districts.map((item) => {
          const offices = this.allOffices.filter((e) => e.city_id == item.id);
          const filterEmp = (pos, sourceId) =>
            this.allEmployee.filter(
              (e) => e.position === pos && sourceId === e.from_db_id
            ).length;

          const bossCount = this.allEmployee.filter(
            (e) =>
              e.position === "ຫົວໜ້າ" &&
              offices.some((o) => o.id === e.from_db_id)
          ).length;
          const subBossCount = this.allEmployee.filter(
            (e) =>
              e.position === "ຄະນະ" &&
              offices.some((o) => o.id === e.from_db_id)
          ).length;
          const units = this.allUnits.filter((u) =>
            offices.some((o) => o.id === u.office_id)
          );

          return {
            city_title: item.title,
            office: offices.length,
            boss: bossCount,
            subBoss: subBossCount,
            unit: units.length,
            unitBoss: this.allEmployee.filter(
              (e) =>
                e.position === "ຫົວໜ້າ" &&
                units.some((u) => u.id === e.from_db_id)
            ).length,
            unitSubboss: this.allEmployee.filter(
              (e) =>
                e.position === "ຄະນະ" &&
                units.some((u) => u.id === e.from_db_id)
            ).length,
          };
        });

        return {
          province: el.province_title,
          district: districtDetails,
          allOffice: districtDetails.reduce((s, e) => s + e.office, 0),
          boss: districtDetails.reduce((s, e) => s + e.boss, 0),
          subBoss: districtDetails.reduce((s, e) => s + e.subBoss, 0),
          unit: districtDetails.reduce((s, e) => s + e.unit, 0),
        };
      });
    },
  },
  methods: {
    getData() {
      const endpoints = [
        "/reports-provinces",
        "/reports-city",
        "/reports-offices",
        "/reports-units",
        "/employee-report",
      ];
      Promise.all(endpoints.map((u) => this.$axios.get(u))).then((res) => {
        [
          this.allProvince,
          this.allCity,
          this.allOffices,
          this.allUnits,
          this.allEmployee,
        ] = res.map((r) => r.data);
      });
    },
    getStatusColor(count) {
      if (count > 5) return "green lighten-5 green--text text--darken-2";
      if (count > 2) return "blue lighten-5 blue--text text--darken-2";
      return "purple lighten-5 purple--text text--darken-2";
    },
    getStatusText(count) {
      if (count > 5) return "Delivered";
      if (count > 2) return "In Progress";
      return "Pending";
    },
  },
};
</script>

<style scoped>
.custom-tabs >>> .v-tabs-bar {
  height: 48px;
}

.custom-tabs >>> .v-tab {
  border-bottom: 2px solid #e2e8f0;
  color: #64748b !important;
}

.custom-tabs >>> .v-tab--active {
  color: var(--v-primary-base) !important;
}

.delivery-table >>> thead th {
  background-color: transparent !important;
  height: 56px !important;
  font-size: 0.75rem !important;
  text-transform: none !important;
  border-bottom: 1px solid #f1f5f9 !important;
}

.delivery-table >>> tbody tr {
  transition: background 0.2s;
}

.delivery-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
}

.province-row {
  background-color: #fdfdfd;
}

.district-row td {
  border: none !important;
  height: 64px !important;
}

.border-light {
  border: 1px solid #e2e8f0 !important;
}

.checkbox-col {
  width: 48px;
}

.opacity-8 {
  opacity: 0.8;
}
.shadow-xl {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
}
</style>
