<template>
  <v-container fluid class="pa-0">
    <!-- Page Header Section -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="6">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32">mdi-bank-outline</v-icon>
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນກະຊວງ
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ເພີ່ມ, ແກ້ໄຂ ແລະ ຈັດການລາຍຊື່ກະຊວງ/ອົງການທັງໝົດໃນລະບົບ
            </p>
          </div>
        </div>
      </v-col>

      <v-col
        cols="12"
        md="6"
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
          <v-icon left>mdi-plus-circle-outline</v-icon>
          ສ້າງກະຊວງໃໝ່
        </v-btn>
      </v-col>
    </v-row>

    <!-- Content Card: Table and Search -->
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
          label="ຄົ້ນຫາກະຊວງ..."
          outlined
          dense
          hide-details
          rounded="lg"
          background-color="grey lighten-5"
          color="primary"
          class="max-w-400 font-weight-medium"
        ></v-text-field>
        <v-spacer></v-spacer>
        <v-btn icon color="primary" class="grey lighten-5 ml-2">
          <v-icon>mdi-filter-variant</v-icon>
        </v-btn>
        <v-btn icon color="primary" class="grey lighten-5 ml-2">
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-toolbar>

      <v-divider class="mt-4"></v-divider>

      <!-- Modern Data Table -->
      <v-data-table
        :headers="headers"
        :items="ministry.rows"
        :search="search"
        :items-per-page="10"
        fixed-header
        class="ministry-table"
      >
        <!-- Index Column -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-2">
            {{ index + 1 }}
          </span>
        </template>

        <!-- Profile/Image Column -->
        <template #item.profile="{ item }">
          <v-avatar size="48" class="border elevation-1 my-2">
            <v-img
              lazy-src="/loading.gif"
              :src="item?.profile || '/default-logo.png'"
              alt="logo"
              cover
            ></v-img>
          </v-avatar>
        </template>

        <!-- Ministry Title Column -->
        <template #item.ministry_title="{ item }">
          <div class="font-weight-bold secondary--text text-subtitle-1">
            {{ item.ministry_title }}
          </div>
        </template>

        <!-- Creation Date Column -->
        <template #item.createdAt="{ item }">
          <v-chip outlined small color="grey darken-1" class="font-weight-bold">
            <v-icon left x-small>mdi-calendar-edit</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </v-chip>
        </template>

        <!-- Actions Column -->
        <template #item.actions="{ item }">
          <div class="d-flex align-center">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  color="primary lighten-5"
                  icon
                  class="primary--text mr-2"
                  @click.stop="
                    $router.push(`/dashboard/adminMinistry/update/${item.id}`)
                  "
                >
                  <v-icon small>mdi-pencil-outline</v-icon>
                </v-btn>
              </template>
              <span>ແກ້ໄຂ</span>
            </v-tooltip>

            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  color="red lighten-5"
                  icon
                  class="red--text"
                  @click.stop="openDelete(item)"
                >
                  <v-icon small>mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
              <span>ລຶບ</span>
            </v-tooltip>
          </div>
        </template>

        <!-- Empty State -->
        <template v-slot:no-data>
          <div class="pa-10 text-center">
            <v-icon size="64" color="grey lighten-2"
              >mdi-database-off-outline</v-icon
            >
            <div class="text-h6 grey--text mt-4">ບໍ່ມີຂໍ້ມູນກະຊວງລະບົບ</div>
            <v-btn
              color="primary"
              text
              @click="$store.dispatch('ministry/getMinistry')"
              >ໂຫຼດຄືນໃໝ່</v-btn
            >
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Professional Delete Confirmation Dialog -->
    <v-dialog
      v-model="deleteDialog"
      persistent
      max-width="450px"
      overlay-opacity="0.6"
      overlay-color="#0a1929"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl pa-6 text-center shadow-2xl">
        <v-avatar color="red lighten-5" size="80" class="mb-6">
          <v-icon color="red" size="40">mdi-alert-circle-outline</v-icon>
        </v-avatar>

        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບຂໍ້ມູນ
        </h3>
        <p class="grey--text text--darken-1 mb-8">
          ທ່ານຕ້ອງການລຶບຂໍ້ມູນຂອງ <br />
          <strong class="secondary--text">"{{ data?.ministry_title }}"</strong>
          ແທ້ຫຼືບໍ່?<br />
          <span class="text-caption red--text font-weight-bold"
            >ໝາຍເຫດ: ຂໍ້ມູນນີ້ຈະບໍ່ສາມາດກູ້ຄືນໄດ້!</span
          >
        </p>

        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="52"
              depressed
              class="rounded-xl font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="deleteDialog = false"
            >
              ຍົກເລີກ
            </v-btn>
          </v-col>
          <v-col cols="6">
            <v-btn
              block
              height="52"
              depressed
              color="red"
              class="rounded-xl font-weight-bold white--text shadow-sm"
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
  name: "DataMinistryIndex",
  data() {
    return {
      search: "",
      deleteDialog: false,
      data: null,
      headers: [
        {
          text: "ລ/ດ",
          align: "center",
          sortable: false,
          value: "idx",
          width: "70",
        },
        {
          text: "ຮູບພາບ/ໂລໂກ້",
          value: "profile",
          sortable: false,
          width: "100",
        },
        { text: "ຊື່ກະຊວງ / ອົງການ", value: "ministry_title", align: "start" },
        {
          text: "ວັນທີສ້າງ",
          value: "createdAt",
          align: "center",
          width: "160",
        },
        {
          text: "ຈັດການ",
          value: "actions",
          sortable: false,
          align: "center",
          width: "140",
        },
      ],
    };
  },
  computed: {
    ministry() {
      return this.$store.state.ministry.ministry || { rows: [] };
    },
  },
  mounted() {
    this.$store.dispatch("ministry/getMinistry");
  },
  methods: {
    async openDelete(item) {
      this.data = item;
      this.deleteDialog = true;
    },
    async deleteData() {
      await this.$store.dispatch("ministry/deleteMinistry", this.data.id);
      this.deleteDialog = false;
      this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດແລ້ວ");
      this.$store.dispatch("ministry/getMinistry");
    },
  },
};
</script>

<style scoped>
/* Essential behavior overrides only - no custom design CSS */
.ministry-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.ministry-table >>> tbody tr {
  transition: all 0.2s ease;
}

.ministry-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
}

.max-w-400 {
  max-width: 400px;
}

.shadow-2xl {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}
</style>
