<template>
  <v-container fluid class="pa-6 pa-md-12 grey lighten-4">
    <!-- Premium Formal Header -->
    <v-card
      flat
      rounded="24"
      class="mb-10 overflow-hidden shadow-2xl border-light"
    >
      <v-sheet class="header-gradient pa-10 text-white relative">
        <div class="decoration-blur"></div>
        <v-row align="center" class="relative-z">
          <v-col cols="12" md="2" class="text-center">
            <v-avatar size="120" class="elevation-12 white pa-1">
              <v-img
                src="data:image/png;base64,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~"
                contain
                alt="Ministry Logo"
              />
            </v-avatar>
          </v-col>
          <v-col cols="12" md="10">
            <v-row no-gutters>
              <v-col cols="12" md="5">
                <div
                  class="text-overline white--text opacity-7 font-weight-black mb-1"
                >
                  CENTRAL ADMINISTRATION SYSTEM
                </div>
                <div
                  class="text-h4 font-weight-black white--text mb-1 tracking-tight"
                >
                  ກະຊວງພາຍໃນ
                </div>
                <div
                  class="text-subtitle-1 white--text opacity-8 font-weight-medium"
                >
                  ກົມພັດທະນາບໍລິຫານ
                </div>
              </v-col>
              <v-col cols="12" md="4" class="text-center px-4">
                <div class="white--text font-weight-bold mb-2">
                  ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ
                </div>
                <div
                  class="caption white--text opacity-7 font-weight-medium uppercase spacing-1"
                >
                  ສັນຕິພາບ ເອກະລາດ ປະຊາທິປະໄຕ ເອກະລາດ ວັດທະນະຖາວອນ
                </div>
              </v-col>
              <v-col cols="12" md="3" class="text-right">
                <div class="white--text font-weight-black text-h6 mb-1">
                  ເລກທີ:............
                </div>
                <div class="white--text opacity-9 font-weight-bold">
                  ວັນທີ: {{ $moment().format("DD/MM/YYYY") }}
                </div>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-sheet>

      <!-- Report Subject Card -->
      <v-sheet
        class="pa-8 mt-n8 mx-12 rounded-24 elevation-12 white border-primary-top"
      >
        <v-row align="center">
          <v-col cols="12" class="text-center">
            <h2
              class="text-h3 font-weight-black secondary--text mb-2 tracking-tight"
            >
              ສະຖິຕິກົງຈັກຕັ້ງຂ້ັນສູນກາງ
            </h2>
            <div class="d-flex align-center justify-center">
              <v-chip
                color="teal lighten-5"
                class="teal--text text--darken-3 font-weight-black px-6"
                large
                label
                ripple
              >
                <v-icon left>mdi-office-building-cog</v-icon>
                ປະຈຳປີ: {{ $moment().format("YYYY") }}
              </v-chip>
            </div>
          </v-col>
        </v-row>
      </v-sheet>
    </v-card>

    <!-- Professional Data Table -->
    <v-card
      flat
      rounded="24"
      class="shadow-2xl border-light overflow-hidden white"
    >
      <v-simple-table class="modern-report-table">
        <template v-slot:default>
          <thead>
            <tr class="grey lighten-4">
              <th
                class="text-center font-weight-black secondary--text border-right py-6"
              >
                ລ/ດ
              </th>
              <th
                class="text-start font-weight-black secondary--text border-right pl-8"
              >
                ຊື່ສໍານັກງານອົງການ (ກະຊວງ/ທຽບເທົ່າ)
              </th>
              <th
                class="text-center font-weight-black secondary--text border-right px-4"
              >
                ຈໍານວນກົມ
              </th>
              <th
                class="text-center font-weight-black secondary--text border-right px-4"
              >
                ຫົວໜ້າລັດກົມ
              </th>
              <th
                class="text-center font-weight-black secondary--text border-right px-4"
              >
                ຄະນະກົມ
              </th>
              <th
                class="text-center font-weight-black secondary--text border-right px-4"
              >
                ຈໍານວນພະແນກ
              </th>
              <th
                class="text-center font-weight-black secondary--text border-right px-4"
              >
                ຫົວໜ້າພະແນກ
              </th>
              <th class="text-center font-weight-black secondary--text px-4">
                ຄະນະພະແນກ
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in listing" :key="index" class="data-row">
              <td
                class="text-center font-weight-black border-right grey--text text--darken-2"
              >
                {{ index + 1 }}
              </td>
              <td
                class="text-start pl-8 border-right secondary--text font-weight-bold py-5"
              >
                {{ item.name }}
              </td>
              <td
                class="text-center border-right font-weight-medium primary--text"
              >
                {{ item.children.pdoCount }}
              </td>
              <td
                class="text-center border-right font-weight-medium primary--text"
              >
                {{ item.children.headPdoCount }}
              </td>
              <td
                class="text-center border-right font-weight-medium primary--text"
              >
                {{ item.children.subHeadPdoCount }}
              </td>
              <td
                class="text-center border-right font-weight-medium primary--text"
              >
                {{ item.children.departmentCounting }}
              </td>
              <td
                class="text-center border-right font-weight-medium primary--text"
              >
                {{ item.children.headDepartmentCounting }}
              </td>
              <td class="text-center font-weight-medium primary--text">
                {{ item.children.subHeadDepartmentCounting }}
              </td>
            </tr>

            <!-- Grand National Total Footer -->
            <tr class="national-total-row secondary white--text">
              <td
                colspan="2"
                class="text-center text-h6 font-weight-black uppercase"
              >
                ລວມທັງໝົດທົ່ວປະເທດ
              </td>
              <td
                class="text-center font-weight-black text-h5 teal lighten-1 py-6 border-right"
              >
                {{ listing.reduce((sum, e) => sum + e.children.pdoCount, 0) }}
              </td>
              <td
                class="text-center font-weight-black text-h5 teal lighten-1 border-right"
              >
                {{
                  listing.reduce((sum, e) => sum + e.children.headPdoCount, 0)
                }}
              </td>
              <td
                class="text-center font-weight-black text-h5 teal lighten-1 border-right"
              >
                {{
                  listing.reduce(
                    (sum, e) => sum + e.children.subHeadPdoCount,
                    0
                  )
                }}
              </td>
              <td
                class="text-center font-weight-black text-h5 teal lighten-1 border-right"
              >
                {{
                  listing.reduce(
                    (sum, e) => sum + e.children.departmentCounting,
                    0
                  )
                }}
              </td>
              <td
                class="text-center font-weight-black text-h5 teal lighten-1 border-right"
              >
                {{
                  listing.reduce(
                    (sum, e) => sum + e.children.headDepartmentCounting,
                    0
                  )
                }}
              </td>
              <td class="text-center font-weight-black text-h5 teal lighten-1">
                {{
                  listing.reduce(
                    (sum, e) => sum + e.children.subHeadDepartmentCounting,
                    0
                  )
                }}
              </td>
            </tr>
          </tbody>
        </template>
      </v-simple-table>
    </v-card>

    <!-- Professional Action Suite -->
    <v-row class="mt-16 mb-16 px-4">
      <v-col cols="12" md="6">
        <div class="grey--text text--darken-1 caption d-flex align-center">
          <v-icon small color="grey" class="mr-2"
            >mdi-shield-check-outline</v-icon
          >
          ລາຍ​ງານ​ສະ​ຖິ​ຕິ​ນີ້​ແມ່ນ​ໄດ້​ຮັບ​ການ​ກວດ​ສອບ​ຄວາມ​ຖືກ​ຕ້ອງ​ຈາກ​ພາກ​ສ່ວນ​ກ່ຽວ​ຂ້ອງ.
        </div>
      </v-col>
      <v-col cols="12" md="6" class="d-flex justify-end align-center">
        <v-btn
          color="secondary"
          x-large
          depressed
          rounded="xl"
          class="font-weight-black px-10 mr-6 shadow-lg transform-hover"
          @click="$router.push('/reports/printAllMinistry')"
        >
          <v-icon left size="28">mdi-printer-search</v-icon>
          Preview & Print
        </v-btn>

        <download-excel
          class="download"
          :header="e_headers"
          worksheet="Central_Ministry_Report"
          :fetch="download"
          :name="title"
          :before-finish="finishDownload"
        >
          <v-btn
            color="primary"
            x-large
            depressed
            rounded="xl"
            class="font-weight-black px-10 shadow-primary transform-hover"
          >
            <v-icon left size="28">mdi-file-excel-box</v-icon>
            Export to Excel
          </v-btn>
        </download-excel>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: "AllMinistryReport",
  data() {
    return {
      search: "",
      e_headers: "ລາຍງານສະຖິຕິກົງຈັກຕັ້ງຂ້ັນສູນກາງ - ສປປ ລາວ",
      dialog: false,
      title:
        "Central_Ministry_Report_" +
        this.$moment().format("YYYY-MM-DD") +
        ".xls",
      allMinistry: [],
      allDepartment: [],
      allEmployee: [],
      allDepartmentOga: [],
    };
  },
  mounted() {
    this.getMinistry();
    this.$store.dispatch("user/getAdmin");
  },
  computed: {
    listing() {
      const allMinistry = this.allMinistry.map((el) => {
        const pdoCount = this.allDepartmentOga.filter(
          (e) => e.ministry_id === el.id
        );
        const filterHeadFromAllEmployee = this.allEmployee.filter((e) => {
          if (e.position === "ຫົວໜ້າ") {
            return pdoCount.some((pdoEl) => pdoEl.id === e.from_db_id);
          }
          return false;
        });
        const filterSubHeadFromAllEmployee = this.allEmployee.filter((e) => {
          if (e.position === "ຄະນະ") {
            return pdoCount.some((pdoEl) => pdoEl.id === e.from_db_id);
          }
          return false;
        });
        const departmentCounting = this.allDepartment.filter((e) => {
          return pdoCount.some(
            (pdoEl) => pdoEl.id === e.department_organization_id
          );
        });
        const headDepartmentCounting = this.allEmployee.filter((e) => {
          if (e.position === "ຫົວໜ້າ") {
            return departmentCounting.some((dEl) => dEl.id === e.from_db_id);
          }
          return false;
        });
        const subHeadDepartmentCounting = this.allEmployee.filter((e) => {
          if (e.position === "ຄະນະ") {
            return departmentCounting.some((dEl) => dEl.id === e.from_db_id);
          }
          return false;
        });

        return {
          name: el.ministry_title,
          id: el.id,
          children: {
            pdoCount: pdoCount.length,
            headPdoCount: filterHeadFromAllEmployee.length,
            subHeadPdoCount: filterSubHeadFromAllEmployee.length,
            departmentCounting: departmentCounting.length,
            headDepartmentCounting: headDepartmentCounting.length,
            subHeadDepartmentCounting: subHeadDepartmentCounting.length,
          },
        };
      });
      return allMinistry;
    },
    admin() {
      return this.$store.state.user.admin;
    },
  },
  methods: {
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
    async download() {
      try {
        var list = [],
          index = 0;
        for (let i = 0; i < this.listing.length; i++) {
          var el = this.listing[i];
          index = parseInt(i) + 1;
          var obj = {
            ລຳດັບ: index,
            ຊື່ສໍານັກງານອົງການ: el.name,
            ຈໍານວນກົມ: el.children.pdoCount,
            ຈໍານວນຫົວໜ້າກົມ: el.children.headPdoCount,
            ຈໍານວນຄະນະກົມ: el.children.subHeadPdoCount,
            ຈໍານວນພະແນກ: el.children.departmentCounting,
            ຈໍານວນຫົວໜ້າພະແນກ: el.children.headDepartmentCounting,
            ຈໍານວນຄະນະພະແນກ: el.children.subHeadDepartmentCounting,
          };
          list.push(obj);
        }
        return list;
      } catch (error) {
        console.log(error);
      }
    },
    finishDownload() {
      this.$toast.success("ການດາວໂຫຼດດຳເນີນການສຳເລັດແລ້ວ.");
    },
  },
};
</script>

<style scoped>
.rounded-24 {
  border-radius: 24px !important;
}
.header-gradient {
  background: linear-gradient(
    135deg,
    #0d9488 0%,
    #0f766e 100%
  ); /* Teal Gradient for Central */
  position: relative;
}

.decoration-blur {
  position: absolute;
  top: -100px;
  right: -50px;
  width: 300px;
  height: 300px;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.15) 0%,
    transparent 70%
  );
  filter: blur(40px);
}

.relative-z {
  position: relative;
  z-index: 1;
}
.opacity-7 {
  opacity: 0.7;
}
.opacity-8 {
  opacity: 0.8;
}
.opacity-9 {
  opacity: 0.9;
}
.spacing-1 {
  letter-spacing: 1px;
}
.border-primary-top {
  border-top: 6px solid #14b8a6 !important;
}

.modern-report-table >>> thead th {
  height: 90px !important;
  font-size: 0.8rem !important;
  color: #1e293b !important;
  text-transform: uppercase;
  letter-spacing: 0.7px;
  background-color: #f8fafc !important;
  border-bottom: 2px solid #e2e8f0 !important;
}

.data-row:hover {
  background-color: #f1f5f9 !important;
  transition: all 0.2s ease;
}

.national-total-row td {
  height: 80px !important;
  background-color: #0d9488 !important;
}

.border-right {
  border-right: 1px solid #e2e8f0 !important;
}
.border-light {
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
}
.shadow-2xl {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15) !important;
}

.transform-hover {
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.transform-hover:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
}

@media print {
  .v-btn,
  .pa-6,
  .grey.lighten-4 {
    padding: 0 !important;
    background-color: white !important;
  }
}
</style>
