<template>
  <div class="pa-4 pa-md-8">
    <!-- Modern Hero Header -->
    <header
      class="mb-10 d-flex flex-column flex-md-row align-md-center justify-space-between"
    >
      <div>
        <div class="d-flex align-center mb-2">
          <v-icon color="primary" size="36" class="mr-4"
            >mdi-shield-account</v-icon
          >
          <h1 class="text-h4 font-weight-black secondary--text">
            ຈັດການຂໍ້ມູນ Admin ທ້ອງຖິ່ນ
          </h1>
        </div>
        <p class="grey--text text--darken-1 mb-0 ml-13">
          ຈັດການ ແລະ ຕິດຕາມບັນຊີຜູ້ດູແລລະບົບໃນລະດັບພະແນກຂັ້ນທ້ອງຖິ່ນ
          (ແຂວງ/ນະຄອນຫຼວງ)
          <v-chip color="primary" small class="ml-2 font-weight-bold" outlined>
            ທັງໝົດ {{ department?.count || 0 }} ຄົນ
          </v-chip>
        </p>
      </div>

      <div class="mt-4 mt-md-0 d-flex align-center">
        <v-btn
          color="secondary"
          text
          rounded="xl"
          class="font-weight-bold mr-4"
          @click="$router.back()"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          ກັບຄືນ
        </v-btn>

        <download-excel
          class="download"
          :header="e_headers"
          worksheet="ລາຍຊື່ Admin ທ້ອງຖິ່ນ"
          :fetch="download"
          :name="title"
          :before-finish="finishDownload"
        >
          <v-btn
            color="primary"
            depressed
            rounded="xl"
            class="font-weight-bold px-6"
          >
            <v-icon left>mdi-file-excel-outline</v-icon>
            ດາວໂຫຼດ EXCEL
          </v-btn>
        </download-excel>
      </div>
    </header>

    <!-- Data Table Section -->
    <v-card
      rounded="xl"
      outlined
      class="border-light shadow-sm overflow-hidden"
    >
      <div class="pa-6 grey lighten-5 border-bottom d-flex align-center">
        <v-text-field
          v-model="search"
          outlined
          flat
          dense
          hide-details
          prepend-inner-icon="mdi-magnify"
          placeholder="ຄົ້ນຫາດ້ວຍຊື່, ສິດ ຫຼື ພະແນກ..."
          class="max-width-400 white rounded-lg custom-search-field"
        ></v-text-field>
        <v-spacer></v-spacer>
        <v-btn icon color="grey"><v-icon>mdi-filter-variant</v-icon></v-btn>
        <v-btn icon color="grey"><v-icon>mdi-refresh</v-icon></v-btn>
      </div>

      <v-data-table
        :headers="headers"
        :items="department.rows"
        :search="search"
        :footer-props="{ 'items-per-page-options': [10, 25, 50, -1] }"
        class="admin-table"
      >
        <!-- Custom Index Slot -->
        <template #item.idx="{ index }">
          <span class="grey--text font-weight-bold ml-2">{{ index + 1 }}</span>
        </template>

        <!-- Profile Slot -->
        <template #item.profile="{ item }">
          <div class="py-3 d-flex align-center">
            <v-avatar size="45" class="elevation-2 border-white">
              <v-img
                :src="item?.profile || '/images/default-avatar.png'"
                alt="profile"
              >
                <template v-slot:placeholder>
                  <v-icon color="grey lighten-2">mdi-account-circle</v-icon>
                </template>
              </v-img>
            </v-avatar>
            <div class="ml-4">
              <div class="font-weight-black secondary--text text-subtitle-2">
                {{ item.user_name }}
              </div>
              <div class="caption grey--text">
                {{ item.email || "ບໍ່ມີອີເມວ" }}
              </div>
            </div>
          </div>
        </template>

        <!-- Role Slot -->
        <template #item.role="{ item }">
          <v-chip
            color="green lighten-5"
            text-color="green darken-2"
            small
            class="font-weight-black px-4"
            label
          >
            <v-icon left x-small>mdi-account-star</v-icon>
            ADMIN ທ້ອງຖິ່ນ
          </v-chip>
        </template>

        <!-- Department Slot -->
        <template #item.title="{ item }">
          <div class="d-flex align-center">
            <v-icon small color="blue" class="mr-2"
              >mdi-office-building-marker</v-icon
            >
            <span class="font-weight-medium grey--text text--darken-2">{{
              item.title || "ບໍ່ທັນກຳນົດ"
            }}</span>
          </div>
        </template>

        <!-- CreatedAt Slot -->
        <template #item.createdAt="{ item }">
          <div class="caption font-weight-bold grey--text text--darken-1">
            <v-icon x-small color="grey" class="mr-1">mdi-calendar-plus</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </div>
        </template>

        <!-- Actions Slot -->
        <template #item.actions="{ item }">
          <v-tooltip bottom color="primary">
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                v-bind="attrs"
                v-on="on"
                icon
                small
                color="primary"
                class="mr-2"
                @click="editAdmin(item)"
              >
                <v-icon>mdi-pencil-box-outline</v-icon>
              </v-btn>
            </template>
            <span>ແກ້ໄຂຂໍ້ມູນ</span>
          </v-tooltip>

          <v-tooltip bottom color="error">
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                v-bind="attrs"
                v-on="on"
                icon
                small
                color="error"
                @click="confirmDelete(item)"
              >
                <v-icon>mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
            <span>ລຶບຜູ້ໃຊ້</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script>
export default {
  name: "AdminRuralManagement",
  data() {
    return {
      search: "",
      e_headers: "ລາຍຊື່ຜູ້ດູແລລະບົບຂັ້ນທ້ອງຖິ່ນ (SLMS)",
      title: "Local_Admin_List_" + this.$moment().format("DDMMYYYY") + ".xls",
      headers: [
        { text: "ລ/ດ", value: "idx", width: "80", sortable: false },
        { text: "ຂໍ້ມູນຜູ້ໃຊ້", value: "profile", sortable: true },
        { text: "ສິດການນຳໃຊ້", value: "role", sortable: true },
        { text: "ພະແນກທີ່ຮັບຜິດຊອບ", value: "title", sortable: true },
        { text: "ວັນທີສ້າງ", value: "createdAt", sortable: true },
        { text: "ຈັດການ", value: "actions", sortable: false, align: "right" },
      ],
    };
  },
  computed: {
    department() {
      return this.$store.state.province.department;
    },
  },
  mounted() {
    this.$store.dispatch("province/getDepartment");
  },
  methods: {
    editAdmin(item) {
      // Implement edit logic
      console.log("Edit admin:", item);
    },
    confirmDelete(item) {
      // Implement delete logic
      console.log("Delete admin:", item);
    },
    download() {
      try {
        return (
          this.department?.rows?.map((el, index) => ({
            ລຳດັບ: index + 1,
            ຊື່ຜູ້ໃຊ້: el.user_name,
            ອີເມວ: el.email || "N/A",
            ສິດ: "Admin ທ້ອງຖິ່ນ",
            ພະແນກ: el.title || "N/A",
            ວັນທີສ້າງ: this.$moment(el.createdAt).format("DD/MM/YYYY"),
          })) || []
        );
      } catch (error) {
        console.error("Export error:", error);
        return [];
      }
    },
    finishDownload() {
      this.$toast.success("ດາວໂຫຼດລາຍຊື່ Admin ສຳເລັດແລ້ວ.");
    },
  },
};
</script>

<style scoped>
.max-width-400 {
  max-width: 400px;
}
.border-light {
  border: 1px solid #f1f5f9 !important;
}
.border-bottom {
  border-bottom: 1px solid #e2e8f0 !important;
}
.border-white {
  border: 2px solid white !important;
}
.shadow-sm {
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06) !important;
}

.custom-search-field >>> .v-input__control >>> .v-input__slot {
  background-color: white !important;
  border: 1px solid #e2e8f0 !important;
}

.admin-table >>> thead th {
  background-color: #f8fafc !important;
  height: 56px !important;
  color: #64748b !important;
  font-weight: 700 !important;
  text-transform: uppercase;
  font-size: 0.75rem !important;
  letter-spacing: 0.05em !important;
}

.admin-table >>> tbody tr:hover {
  background-color: #f1f5f9 !important;
}
</style>
