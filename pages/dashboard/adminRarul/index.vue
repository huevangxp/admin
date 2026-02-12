<template>
  <v-container fluid class="pa-0">
    <!-- Modern Page Header -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="7">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32"
              >mdi-account-network-outline</v-icon
            >
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນ Admin ທ້ອງຖິ່ນ
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ບໍລິຫານຈັດການບັນຊີຜູ້ໃຊ້ ແລະ
              ສິດທິການເຂົ້າເຖິງຂອງພະແນກການຂັ້ນທ້ອງຖິ່ນ
            </p>
          </div>
        </div>
      </v-col>

      <v-col
        cols="12"
        md="5"
        class="text-right d-flex justify-end align-center px-4"
      >
        <v-btn
          color="grey lighten-1"
          text
          class="font-weight-bold px-6 mr-4"
          @click="$router.back()"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          ຍົກເລີກ
        </v-btn>

        <v-btn
          color="primary"
          depressed
          rounded="lg"
          large
          class="font-weight-black px-8 shadow-sm"
          to="/dashboard/adminRarul/create"
        >
          <v-icon left>mdi-account-plus</v-icon>
          ສ້າງ Admin ທ້ອງຖິ່ນໃໝ່
        </v-btn>
      </v-col>
    </v-row>

    <!-- Content Card: Table Section -->
    <v-card
      flat
      rounded="xl"
      outlined
      class="mx-4 mb-4 border-light elevation-1"
    >
      <!-- Toolbar: Search and Refresh -->
      <v-toolbar flat color="transparent" class="px-2 pt-2 pb-0">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="ຄົ້ນຫາຊື່ຜູໃຊ້, ພະແນກ ຫຼື ແຂວງ..."
          outlined
          dense
          hide-details
          rounded="lg"
          background-color="grey lighten-5"
          color="primary"
          class="max-w-400 font-weight-medium"
        ></v-text-field>
        <v-spacer></v-spacer>
        <v-btn
          icon
          color="primary"
          class="grey lighten-5 ml-2"
          @click="$store.dispatch('province/getDepartment')"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-toolbar>

      <v-divider class="mt-4"></v-divider>

      <v-data-table
        :headers="headers"
        :items="department.rows || []"
        :search="search"
        :items-per-page="10"
        class="admin-rural-table"
        fixed-header
      >
        <!-- Index Slot -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-1">{{
            index + 1
          }}</span>
        </template>

        <!-- User Name Slot with Profile -->
        <template #item.user_name="{ item }">
          <div class="d-flex align-center py-2">
            <v-avatar size="36" class="mr-3 border elevation-1">
              <v-img
                :src="item?.profile || '/default-avatar.png'"
                alt="profile"
              ></v-img>
            </v-avatar>
            <span class="font-weight-bold secondary--text">{{
              item.user_name
            }}</span>
          </div>
        </template>

        <!-- Department/Province Slot -->
        <template #item.title="{ item }">
          <div class="d-flex flex-column">
            <span class="font-weight-bold secondary--text">{{
              item.title
            }}</span>
            <span class="caption grey--text d-flex align-center">
              <v-icon x-small class="mr-1">mdi-map-marker</v-icon>
              {{ item.province_title }}
            </span>
          </div>
        </template>

        <!-- Role Badge -->
        <template #item.role="{ item }">
          <v-chip
            v-if="item.role === 'rural_admin'"
            color="indigo lighten-5"
            label
            class="indigo--text font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-shield-crown</v-icon>
            Admin ບໍລິຫານພະແນກ
          </v-chip>
          <v-chip
            v-else
            color="grey lighten-4"
            label
            class="grey--text font-weight-bold"
            small
          >
            {{ item.role }}
          </v-chip>
        </template>

        <!-- Created Date -->
        <template #item.createdAt="{ item }">
          <v-chip outlined small color="grey darken-1" class="font-weight-bold">
            <v-icon left x-small>mdi-calendar-check</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </v-chip>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <div class="d-flex align-center">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  color="primary lighten-5"
                  icon
                  small
                  class="primary--text mr-2"
                  @click.stop="
                    $router.push(`/dashboard/adminRarul/update/${item.id}`)
                  "
                >
                  <v-icon small>mdi-account-edit-outline</v-icon>
                </v-btn>
              </template>
              <span>ແກ້ໄຂບັນຊີ</span>
            </v-tooltip>

            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  color="red lighten-5"
                  icon
                  small
                  class="red--text"
                  @click.stop="openDeleteEm(item.id)"
                >
                  <v-icon small>mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
              <span>ລຶບ Admin</span>
            </v-tooltip>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Modern Delete Confirmation Dialog -->
    <v-dialog
      v-model="openDeleteEmData"
      persistent
      max-width="450px"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl pa-8 text-center shadow-2xl">
        <v-avatar color="red lighten-5" size="80" class="mb-6 pulse-red">
          <v-icon color="red" size="40">mdi-account-remove-outline</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບຜູ້ໃຊ້
        </h3>
        <p class="grey--text text--darken-1 mb-8">
          ທ່ານຕ້ອງການລືບບັນຊີ Admin ທ້ອງຖິ່ນນີ້ແທ້ຫຼືບໍ່?<br />
          <strong class="red--text text-caption font-weight-bold"
            >ໝາຍເຫດ: ການລຶບຈະສົ່ງຜົນໃຫ້ບັກຊີນີ້ເຂົ້າລະບົບບໍ່ໄດ້ອີກຖາວອນ.</strong
          >
        </p>

        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              class="rounded-lg font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="openDeleteEmData = false"
            >
              ຍົກເລີກ
            </v-btn>
          </v-col>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              color="red"
              class="rounded-lg font-weight-bold white--text shadow-red"
              @click="deleteEmData"
            >
              ຢືນຢັນການລຶບ
            </v-btn>
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  name: "AdminRuralIndex",
  data() {
    return {
      search: "",
      openDeleteEmData: false,
      rid: "",
      headers: [
        {
          text: "ລ/ດ",
          align: "center",
          sortable: false,
          value: "idx",
          width: "70",
        },
        { text: "ຊື່ Admin", value: "user_name", align: "start" },
        { text: "ສິດທິ", value: "role", align: "center", width: "180" },
        { text: "ພະແນກ / ແຂວງ", value: "title", align: "start" },
        {
          text: "ວັນທີສ້າງ",
          value: "createdAt",
          align: "center",
          width: "140",
        },
        {
          text: "ຈັດການ",
          value: "actions",
          sortable: false,
          align: "center",
          width: "120",
        },
      ],
    };
  },
  computed: {
    department() {
      return this.$store.state.province.department || { rows: [] };
    },
  },
  mounted() {
    this.$store.dispatch("province/getDepartment");
  },
  methods: {
    openDeleteEm(id) {
      this.rid = id;
      this.openDeleteEmData = true;
    },
    async deleteEmData() {
      try {
        await this.$axios
          .delete(`/delete-rural/${this.rid}`)
          .then(() => {
            this.openDeleteEmData = false;
            this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດ");
            this.$store.dispatch("province/getDepartment");
          })
          .catch(() => {
            this.$toast.error("ເກີດຂໍ້ຜິດພາດ");
          });
      } catch (error) {
        console.log(error);
      }
    },
  },
};
</script>

<style scoped>
.admin-rural-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.admin-rural-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
  transition: all 0.2s ease;
}

.max-w-400 {
  max-width: 400px;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}

.shadow-red {
  box-shadow: 0 10px 20px -5px rgba(244, 67, 54, 0.4) !important;
}

.pulse-red {
  animation: pulse-red 2s infinite;
}

@keyframes pulse-red {
  0% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.4);
  }
  70% {
    box-shadow: 0 0 0 15px rgba(244, 67, 54, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
  }
}
</style>
