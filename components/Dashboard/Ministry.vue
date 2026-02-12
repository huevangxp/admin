<template>
  <v-container fluid class="pa-0">
    <!-- Header with Actions -->
    <v-row align="center" justify="space-between" class="mb-6 px-4">
      <v-col cols="12" sm="8">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="48" class="mr-4">
            <v-icon color="primary">mdi-office-building-outline</v-icon>
          </v-avatar>
          <div>
            <h2 class="text-h5 font-weight-black secondary--text">
              ລາຍງານສະຖິຕິຂັ້ນກະຊວງ
            </h2>
            <p
              class="text-caption grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ຂໍ້ມູນສັງລວມຂອງກົມ ແລະ ພະແນກໃນແຕ່ລະກະຊວງ/ອົງການ
            </p>
          </div>
        </div>
      </v-col>
      <v-col
        cols="12"
        sm="4"
        class="text-right d-flex justify-end align-center"
      >
        <!-- Download Excel -->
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
    <v-card flat rounded="xl" outlined class="overflow-hidden elevation-1">
      <v-simple-table dense>
        <template v-slot:default>
          <thead class="grey lighten-4">
            <tr>
              <th class="text-center font-weight-black" width="80">ລ/ດ</th>
              <th class="text-left font-weight-black">
                ຊື່ສໍານັກງານອົງການ (ກະຊວງ)
              </th>
              <th class="text-center font-weight-black" width="180">
                ຈໍານວນກົມ
              </th>
              <th class="text-center font-weight-black" width="180">
                ຈໍານວນພະແນກ
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in listing"
              :key="index"
              class="v-list-item--link"
            >
              <td class="text-center font-weight-bold grey--text">
                {{ index + 1 }}
              </td>
              <td class="font-weight-bold secondary--text">{{ item.name }}</td>
              <td class="text-center">
                <v-chip
                  dark
                  color="indigo lighten-1"
                  small
                  class="font-weight-black"
                >
                  {{ item.children.pdoCount }}
                </v-chip>
              </td>
              <td class="text-center">
                <v-chip
                  dark
                  color="teal lighten-1"
                  small
                  class="font-weight-black"
                >
                  {{ item.children.departmentCounting }}
                </v-chip>
              </td>
            </tr>
          </tbody>
          <!-- Footer Totals -->
          <tfoot class="primary lighten-5 font-weight-black">
            <tr>
              <td></td>
              <td class="text-center primary--text">ລວມທັງໝົດ</td>
              <td class="text-center">
                <v-chip
                  color="indigo"
                  label
                  small
                  dark
                  class="font-weight-bold elevation-2"
                >
                  {{ listing.reduce((sum, e) => sum + e.children.pdoCount, 0) }}
                </v-chip>
              </td>
              <td class="text-center">
                <v-chip
                  color="teal"
                  label
                  small
                  dark
                  class="font-weight-bold elevation-2"
                >
                  {{
                    listing.reduce(
                      (sum, e) => sum + e.children.departmentCounting,
                      0
                    )
                  }}
                </v-chip>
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
  name: "MinistryDashboard",
  data() {
    return {
      search: "",
      e_headers: "ລາຍງານ",
      dialog: false,
      title:
        "ລາຍງານ_ຂັ້ນກະຊວງ_" + new Date().toISOString().substr(0, 10) + ".xls",
      allMinistry: [],
      allDepartment: [],
      allEmployee: [],
      allDepartmentOga: [],
      excelFields: {
        ລຳດັບ: "ລຳດັບ",
        ຊື່ສໍານັກງານອົງການ: "ຊື່ສໍານັກງານອົງການ",
        ຈໍານວນກົມ: "ຈໍານວນກົມ",
        ຈໍານວນພະແນກ: "ຈໍານວນພະແນກ",
      },
    };
  },
  mounted() {
    this.getMinistry();
    this.$store.dispatch("user/getAdmin");
  },
  computed: {
    listing() {
      return this.allMinistry.map((el) => {
        const pdoCount = this.allDepartmentOga.filter(
          (e) => e.ministry_id === el.id
        );
        const departmentCounting = this.allDepartment.filter((e) => {
          return pdoCount.some(
            (pdoEl) => pdoEl.id === e.department_organization_id
          );
        });

        return {
          name: el.ministry_title,
          id: el.id,
          children: {
            pdoCount: pdoCount.length,
            departmentCounting: departmentCounting.length,
          },
        };
      });
    },
    downloadData() {
      return this.listing.map((el, i) => ({
        ລຳດັບ: i + 1,
        ຊື່ສໍານັກງານອົງການ: el.name,
        ຈໍານວນກົມ: el.children.pdoCount,
        ຈໍານວນພະແນກ: el.children.departmentCounting,
      }));
    },
  },
  methods: {
    printData() {
      window.print();
    },
    getMinistry() {
      this.$axios.get("/ministry").then((res) => {
        this.allMinistry = res.data;
      });
      this.$axios.get("/department").then((res) => {
        this.allDepartment = res.data;
      });
      this.$axios.get("/employee-report").then((res) => {
        this.allEmployee = res.data;
      });
      this.$axios.get("/departmentOga").then((res) => {
        this.allDepartmentOga = res.data;
      });
    },
    finishDownload() {
      this.$toast.success("ດາວໂຫຼດຂໍ້ມູນສຳເລັດແລ້ວ");
    },
  },
};
</script>

<style scoped>
/* Removed all custom CSS styles. Using Vuetify utility classes instead. */
.v-application {
  font-family: "Outfit", "Noto Sans Lao Looped", sans-serif !important;
}

thead th {
  height: 54px !important;
  font-size: 0.85rem !important;
  color: #334155 !important;
  border-bottom: 2px solid #e2e8f0 !important;
}

tbody td {
  height: 48px !important;
  font-size: 0.9rem !important;
}

.elevation-1 {
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
}
</style>
