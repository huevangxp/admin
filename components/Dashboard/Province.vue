<template>
  <v-container fluid class="pa-0">
    <!-- Modern Header Section -->
    <v-row align="center" justify="space-between" class="mb-6 px-4">
      <v-col cols="12" sm="8">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="48" class="mr-4">
            <v-icon color="primary">mdi-map-marker-outline</v-icon>
          </v-avatar>
          <div>
            <h2 class="text-h5 font-weight-black secondary--text">
              ລາຍງານສະຖິຕິຂັ້ນແຂວງ
            </h2>
            <p
              class="text-caption grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ຂໍ້ມູນສັງລວມຂອງພະແນກ ແລະ ຂະແໜງໃນແຕ່ລະແຂວງ/ນະຄອນຫຼວງ
            </p>
          </div>
        </div>
      </v-col>
      <v-col
        cols="12"
        sm="4"
        class="text-right d-flex justify-end align-center"
      >
        <!-- Export Excel Custom Logic -->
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
            class="font-weight-bold px-6 mr-2 shadow-sm"
          >
            <v-icon left>mdi-file-excel-outline</v-icon>
            Export Excel
          </v-btn>
        </download-excel>

        <v-btn
          color="primary"
          depressed
          rounded
          class="font-weight-bold px-6 shadow-sm"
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
      <v-simple-table dense>
        <template v-slot:default>
          <thead class="grey lighten-4">
            <tr>
              <th class="text-center font-weight-black" width="80">ລ/ດ</th>
              <th class="text-left font-weight-black">ຊື່ແຂວງ, ນະຄອນຫຼວງ</th>
              <th class="text-center font-weight-black" width="220">
                ຈໍານວນພະແນກ
              </th>
              <th class="text-center font-weight-black" width="220">
                ຈໍານວນຂະແໜງ
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in listing"
              :key="index"
              class="table-row-hover"
            >
              <td class="text-center font-weight-bold grey--text">
                {{ index + 1 }}
              </td>
              <td class="font-weight-bold secondary--text">
                {{ item.province }}
              </td>
              <td class="text-center">
                <v-chip
                  dark
                  color="blue darken-1"
                  small
                  class="font-weight-black px-4"
                >
                  {{ item.children.ptCount }}
                </v-chip>
              </td>
              <td class="text-center">
                <v-chip
                  dark
                  color="teal darken-1"
                  small
                  class="font-weight-black px-4"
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
              <td class="text-center primary--text font-weight-black">
                ລວມທັງໝົດ
              </td>
              <td class="text-center">
                <v-chip
                  color="blue darken-2"
                  label
                  small
                  dark
                  class="font-weight-bold elevation-2"
                >
                  {{ listing.reduce((sum, e) => sum + e.children.ptCount, 0) }}
                </v-chip>
              </td>
              <td class="text-center">
                <v-chip
                  color="teal darken-2"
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
  name: "ProvinceDashboard",
  data() {
    return {
      search: "",
      e_headers: "ລາຍງານ",
      dialog: false,
      title:
        "ລາຍງານ_ຂັ້ນແຂວງ_" + new Date().toISOString().substr(0, 10) + ".xls",
      allEmployee: [],
      allProvince: [],
      allPtm: [],
      allSector: [],
      excelFields: {
        ລຳດັບ: "ລຳດັບ",
        "ແຂວງ/ນະຄອນຫຼວງ": "ຊື່ແຂວງ",
        ຈໍານວນພະແນກ: "ຈໍານວນພະແນກ",
        ຈໍານວນຂະແໜງ: "ຈໍານວນຂະແໜງ",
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
        const ptCount = this.allPtm.filter((e) => e.province_id == el.id);
        const departmentCounting = this.allSector.filter((e) => {
          return ptCount.some((pdoEl) => pdoEl.id === e.rarul_department_id);
        });

        return {
          province: el.province_title,
          id: el.id,
          children: {
            ptCount: ptCount.length,
            departmentCounting: departmentCounting.length,
          },
        };
      });
    },
    downloadData() {
      return this.listing.map((el, i) => ({
        ລຳດັບ: i + 1,
        ຊື່ແຂວງ: el.province,
        ຈໍານວນພະແນກ: el.children.ptCount,
        ຈໍານວນຂະແໜງ: el.children.departmentCounting,
      }));
    },
  },
  methods: {
    getData() {
      this.$axios
        .get("/reports-sector")
        .then((res) => (this.allSector = res.data));
      this.$axios
        .get("/reports-provinces")
        .then((res) => (this.allProvince = res.data));
      this.$axios
        .get("/reports-provinces-department")
        .then((res) => (this.allPtm = res.data));
      this.$axios
        .get("/employee-report")
        .then((res) => (this.allEmployee = res.data));
    },
    printData() {
      window.print();
    },
    finishDownload() {
      this.$toast.success("ດາວໂຫຼດຂໍ້ມູນສຳເລັດແລ້ວ");
    },
  },
};
</script>

<style scoped>
.v-application {
  font-family: "Outfit", "Noto Sans Lao Looped", sans-serif !important;
}

.border-light {
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
}

thead th {
  height: 56px !important;
  font-size: 0.85rem !important;
  color: #334155 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

tbody td {
  height: 52px !important;
}

.table-row-hover:hover {
  background-color: #f8fafc !important;
  transition: background-color 0.2s ease;
}
</style>
