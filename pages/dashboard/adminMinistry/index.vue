<template>
  <v-container fluid class="pa-0">
    <!-- Modern Page Header -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="7">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32">mdi-account-cog-outline</v-icon>
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນ Admin ກະຊວງ
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ບໍລິຫານຈັດການບັນຊີຜູ້ໃຊ້ ແລະ ສິດທິການເຂົ້າເຖິງຂອງແຕ່ລະກະຊວງ/ອົງການ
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
          to="/dashboard/adminMinistry/create"
        >
          <v-icon left>mdi-account-plus</v-icon>
          ສ້າງ Admin ໃໝ່
        </v-btn>
      </v-col>
    </v-row>

    <!-- Role List Table Section -->
    <v-card
      flat
      rounded="xl"
      outlined
      class="mx-4 mb-4 border-light elevation-1"
    >
      <!-- Toolbar: Search and Filter -->
      <v-toolbar flat color="transparent" class="px-2 pt-2 pb-0">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="ຄົ້ນຫາຊື່ຜູໃຊ້ ຫຼື ກະຊວງ..."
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
          @click="$store.dispatch('ministry/getMinistry')"
        >
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-toolbar>

      <v-divider class="mt-4"></v-divider>

      <v-data-table
        :headers="headers"
        :items="ministry?.rows || []"
        :search="search"
        :items-per-page="10"
        class="admin-ministry-table"
        fixed-header
      >
        <!-- Index Slot -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-1">{{
            index + 1
          }}</span>
        </template>

        <!-- Ministry Title Slot -->
        <template #item.ministry_title="{ item }">
          <div class="d-flex align-center py-2">
            <v-avatar size="36" color="primary lighten-5" class="mr-3 border">
              <v-icon x-small color="primary">mdi-bank-outline</v-icon>
            </v-avatar>
            <span class="font-weight-bold secondary--text">{{
              item.ministry_title
            }}</span>
          </div>
        </template>

        <!-- User Name Slot -->
        <template #item.user_name="{ item }">
          <div class="d-flex align-center">
            <v-avatar size="32" class="mr-3 elevation-1">
              <v-img :src="item?.profile || '/default-avatar.png'"></v-img>
            </v-avatar>
            <span class="font-weight-medium">{{ item.user_name }}</span>
          </div>
        </template>

        <!-- Role Badge -->
        <template #item.role="{ item }">
          <v-chip
            v-if="item?.role === 'ministry_admin'"
            color="teal lighten-5"
            label
            class="teal--text text--darken-2 font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-shield-account</v-icon>
            Admin ບໍລິຫານກະຊວງ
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
          <div
            class="grey--text text--darken-1 font-weight-medium d-flex align-center"
          >
            <v-icon x-small class="mr-1">mdi-clock-outline</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </div>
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
                    $router.push(`/dashboard/adminMinistry/update/${item.id}`)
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
                  @click.stop="openDelete(item.id)"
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
      v-model="deleteAdminDialog"
      persistent
      max-width="450px"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl pa-8 text-center shadow-2xl">
        <v-avatar color="red lighten-5" size="80" class="mb-6 pulse-red">
          <v-icon color="red" size="40">mdi-account-off-outline</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບຜູ້ໃຊ້
        </h3>
        <p class="grey--text text--darken-1 mb-8">
          ທ່ານຕ້ອງການລືບບັນຊີ Admin ກະຊວງນີ້ແທ້ຫຼືບໍ່?<br />
          <strong class="red--text text-caption font-weight-bold"
            >ໝາຍເຫດ: ຜູ້ໃຊ້ນີ້ຈະບໍ່ສາມາດເຂົ້າເຖິງລະບົບໄດ້ທັນທີ.</strong
          >
        </p>

        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              class="rounded-lg font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="deleteAdminDialog = false"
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
              @click="deleteData"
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
  name: "MinistryAdminIndex",
  data() {
    return {
      deleteAdminDialog: false,
      search: "",
      aid: null,
      headers: [
        {
          text: "ລ/ດ",
          align: "center",
          sortable: false,
          value: "idx",
          width: "70",
        },
        { text: "ຂໍ້ມູນກະຊວງ", value: "ministry_title", align: "start" },
        { text: "ຊື່ Admin", value: "user_name", align: "start" },
        { text: "ສະຖານະ", value: "role", align: "center", width: "180" },
        {
          text: "ວັນທີສ້າງ",
          value: "createdAt",
          align: "center",
          width: "150",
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
    ministry() {
      return this.$store.state.ministry.ministry;
    },
  },
  mounted() {
    this.$store.dispatch("ministry/getMinistry");
  },
  methods: {
    openDelete(id) {
      this.aid = id;
      this.deleteAdminDialog = true;
    },
    async deleteData() {
      try {
        await this.$store.dispatch("ministry/deleteMinistry", this.aid);
        this.deleteAdminDialog = false;
        this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດ");
        this.$store.dispatch("ministry/getMinistry");
      } catch (error) {
        this.$toast.error("ເກີດຂໍ້ຜິດພາດ");
      }
    },
  },
};
</script>

<style scoped>
.admin-ministry-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.admin-ministry-table >>> tbody tr:hover {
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
