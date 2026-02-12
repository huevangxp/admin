<template>
  <v-container fluid class="pa-0">
    <!-- Header with Actions -->
    <v-row align="center" justify="space-between" class="mb-6 px-4">
      <v-col cols="12" sm="8">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="48" class="mr-4">
            <v-icon color="primary">mdi-city-variant-outline</v-icon>
          </v-avatar>
          <div>
            <h2 class="text-h5 font-weight-black secondary--text">
              ລາຍງານສະຖິຕິຂັ້ນເມືອງ
            </h2>
            <p
              class="text-caption grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ຂໍ້ມູນສັງລວມຂອງຫ້ອງການ ແລະ ໜ່ວຍງານໃນແຕ່ລະເມືອງ
            </p>
          </div>
        </div>
      </v-col>
      <v-col
        cols="12"
        sm="4"
        class="text-right d-flex justify-end align-center"
      >
        <!-- Download Excel button -->
        <download-excel
          :data="downloadData"
          :name="title"
          :fields="excelFields"
          @download="finishDownload"
        >
          <v-btn
            color="success"
            depressed
            rounded
            class="font-weight-bold px-6 mr-2"
          >
            <v-icon left>mdi-file-excel-outline</v-icon>
            Export Excel
          </v-btn>
        </download-excel>

        <v-btn
          color="primary"
          depressed
          rounded
          class="font-weight-bold px-6"
          @click="printData"
        >
          <v-icon left>mdi-printer-outline</v-icon>
          ພິມລາຍງານ
        </v-btn>
      </v-col>
    </v-row>

    <!-- Professional Data Table -->
    <v-card
      flat
      rounded="xl"
      outlined
      class="overflow-hidden border-light elevation-1"
    >
      <v-simple-table dense class="modern-table">
        <template v-slot:default>
          <thead class="grey lighten-4">
            <tr>
              <th class="text-center font-weight-black">ລ/ດ</th>
              <th class="text-left font-weight-black" width="180">ແຂວງ</th>
              <th class="text-left font-weight-black">ເມືອງ</th>
              <th class="text-center font-weight-black">ຈໍານວນຫ້ອງການເມືອງ</th>
              <th class="text-center font-weight-black">ຈໍານວນຂະໜ່ວຍງານ</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in listing"
              :key="index"
              class="table-row-hover"
            >
              <td
                class="text-center font-weight-bold grey--text text--darken-1"
              >
                {{ index + 1 }}
              </td>
              <td class="font-weight-bold primary--text">
                {{ item.province }}
              </td>

              <!-- District Details Column -->
              <td class="pa-0">
                <v-list dense class="pa-0 transparent">
                  <v-list-item
                    v-for="(data, dIdx) in item.district"
                    :key="dIdx"
                    class="min-h-auto py-1 border-bottom-light"
                  >
                    <v-list-item-content class="pa-0">
                      <span class="body-2">{{ data.city_title }}</span>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </td>

              <!-- Offices Column -->
              <td class="pa-0 text-center">
                <v-list dense class="pa-0 transparent">
                  <v-list-item
                    v-for="(data, oIdx) in item.district"
                    :key="oIdx"
                    class="min-h-auto py-1 border-bottom-light justify-center"
                  >
                    <v-chip
                      x-small
                      color="blue-grey lighten-5"
                      class="font-weight-bold blue-grey--text text--darken-3"
                    >
                      {{ data.office }}
                    </v-chip>
                  </v-list-item>
                </v-list>
              </td>

              <!-- Units Column -->
              <td class="pa-0 text-center">
                <v-list dense class="pa-0 transparent">
                  <v-list-item
                    v-for="(data, uIdx) in item.district"
                    :key="uIdx"
                    class="min-h-auto py-1 border-bottom-light justify-center"
                  >
                    <v-chip
                      x-small
                      color="teal lighten-5"
                      class="font-weight-bold teal--text text--darken-3"
                    >
                      {{ data.unit }}
                    </v-chip>
                  </v-list-item>
                </v-list>
              </td>
            </tr>
          </tbody>
          <!-- Footer Totals -->
          <tfoot class="primary lighten-5 font-weight-black">
            <tr>
              <td></td>
              <td class="text-center primary--text">ລວມທັງໝົດ</td>
              <td class="primary--text">{{ allCity.length }} ເມືອງ</td>
              <td class="text-center primary--text">{{ allOffices.length }}</td>
              <td class="text-center primary--text">
                {{ deEm.reduce((sum, e) => e.unit + sum, 0) }}
              </td>
            </tr>
          </tfoot>
        </template>
      </v-simple-table>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: "CityDashboard",
  data() {
    return {
      search: "",
      e_headers: "ລາຍງານ",
      dialog: false,
      title:
        "ລາຍງານ_ຂັ້ນເມືອງ_" + new Date().toISOString().substr(0, 10) + ".xls",
      allCity: [],
      allProvince: [],
      allOffices: [],
      allUnits: [],
      allEmployee: [],
      excelFields: {
        ລຳດັບ: "ລຳດັບ",
        ແຂວງ: "ຊື່ສໍານັກງານອົງການ",
        ເມືອງ: "ເມືອງ",
        ຫ້ອງການເມືອງ: "ຈໍານວນຫ້ອງການເມືອງ",
        ຫົວໜ້າຫ້ອງການ: "ານວນຫົວໜ້າຫ້ອງການເມືອງ",
        ຄະນະຫ້ອງການ: "ຈໍານວນຄະນະຫ້ອງການເມືອງ",
        ຂະໜ່ວຍງານ: "ຈໍານວນຂະໜ່ວຍງານ",
        ຫົວໜ້າໜ່ວຍງານ: "ຈໍານວນຫົວໜ້າໜ່ວຍງານ",
        ຄະນະໜ່ວຍງານ: "ຈໍານວນຄະນະຂະໜ່ວຍງານ",
      },
    };
  },
  mounted() {
    this.$store.dispatch("user/getAdmin");
    this.getData();
  },
  computed: {
    listing() {
      return this.allProvince.map((el) => {
        const filterDistict = this.allCity.filter(
          (e) => e.province_id == el.id
        );
        const district = filterDistict.map((item) => {
          const offices = this.allOffices.filter((e) => e.city_id == item.id);
          const unit = this.allUnits.filter((e) =>
            offices.some((pdoEl) => pdoEl.id === e.office_id)
          );

          return {
            city_title: item.title,
            office: offices.length,
            unit: unit.length,
          };
        });

        return {
          province: el.province_title,
          district: district,
        };
      });
    },
    deEm() {
      return this.allOffices.map((el) => {
        const unit = this.allUnits.filter((e) => e.office_id == el.id);
        return { unit: unit.length };
      });
    },
    downloadData() {
      var list = [];
      this.listing.forEach((el, i) => {
        el.district.forEach((item) => {
          list.push({
            ລຳດັບ: i + 1,
            ຊື່ສໍານັກງານອົງການ: el.province,
            ເມືອງ: item.city_title,
            ຈໍານວນຫ້ອງການເມືອງ: item.office,
            ຈໍານວນຂະໜ່ວຍງານ: item.unit,
          });
        });
      });
      return list;
    },
  },
  methods: {
    printData() {
      window.print();
    },
    getData() {
      this.$axios
        .get("/reports-provinces")
        .then((res) => (this.allProvince = res.data));
      this.$axios.get("/reports-city").then((res) => (this.allCity = res.data));
      this.$axios
        .get("/reports-offices")
        .then((res) => (this.allOffices = res.data));
      this.$axios
        .get("/reports-units")
        .then((res) => (this.allUnits = res.data));
      this.$axios
        .get("/employee-report")
        .then((res) => (this.allEmployee = res.data));
    },
    finishDownload() {
      this.$toast.success("ດາວໂຫຼດສຳເລັດແລ້ວ");
    },
  },
};
</script>

<style scoped>
.modern-table {
  background-color: white;
}

.modern-table thead th {
  height: 52px !important;
  font-size: 0.85rem !important;
  color: #334155 !important;
}

.modern-table tbody td {
  height: auto !important;
  vertical-align: middle;
  border-bottom: 1px solid #f1f5f9;
}

.table-row-hover:hover {
  background-color: #f8fafc !important;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}

.border-bottom-light {
  border-bottom: 1px solid #f1f5f9 !important;
}

.border-bottom-light:last-child {
  border-bottom: none !important;
}

.min-h-auto {
  min-height: 42px !important;
}

.transition-fast-in-fast-out {
  transition: all 0.2s ease-in-out;
}
</style>
