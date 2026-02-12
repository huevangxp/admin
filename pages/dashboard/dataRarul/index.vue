<template>
  <v-container fluid class="pa-0">
    <!-- Page Header Section -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="6">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32">mdi-city-variant-outline</v-icon>
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນແຂວງ
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ເພີ່ມ, ແກ້ໄຂ ແລະ ຈັດການຂໍ້ມູນແຂວງ/ນະຄອນຫຼວງພ້ອມທັງພະແນກ ແລະ ເມືອງ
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
          @click="dialog = true"
        >
          <v-icon left>mdi-plus-circle-outline</v-icon>
          ສ້າງແຂວງໃໝ່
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
          label="ຄົ້ນຫາແຂວງ..."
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
        :items="provinceData.rows || []"
        :search="search"
        :items-per-page="10"
        fixed-header
        class="province-table"
      >
        <!-- Index Column -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-1">{{
            index + 1
          }}</span>
        </template>

        <!-- Profile/Image Column -->
        <template #item.profile="{ item }">
          <v-avatar size="48" class="border elevation-1 my-2">
            <v-img
              lazy-src="/loading.gif"
              :src="item?.profile || '/default-province.png'"
              alt="logo"
              cover
            ></v-img>
          </v-avatar>
        </template>

        <!-- Title Column -->
        <template #item.province_title="{ item }">
          <span class="font-weight-bold secondary--text text-subtitle-1">{{
            item.province_title
          }}</span>
        </template>

        <!-- Creation Date Column -->
        <template #item.createdAt="{ item }">
          <v-chip outlined small color="grey darken-1" class="font-weight-bold">
            <v-icon left x-small>mdi-calendar-check</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </v-chip>
        </template>

        <!-- Functional Buttons (Department/City) -->
        <template #item.btn="{ item }">
          <div class="d-flex">
            <v-btn
              depressed
              small
              color="indigo darken-1"
              dark
              class="rounded-lg mr-2 font-weight-bold"
              @click.stop="moveCreateDepartment(item)"
            >
              <v-icon left x-small>mdi-office-building</v-icon>
              ພະແນກ
            </v-btn>
            <v-btn
              depressed
              small
              color="teal darken-1"
              dark
              class="rounded-lg font-weight-bold"
              @click.stop="createCity(item)"
            >
              <v-icon left x-small>mdi-city</v-icon>
              ເມືອງ
            </v-btn>
          </div>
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
                  @click.stop="openUdate(item)"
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
      </v-data-table>
    </v-card>

    <!-- Create/Edit Province Dialog -->
    <v-dialog
      v-model="dialog"
      max-width="500px"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl overflow-hidden">
        <v-card-title class="primary white--text font-weight-black pa-6">
          <v-icon left color="white">mdi-plus-circle</v-icon>
          ສ້າງຂໍ້ມູນແແຂວງໃໝ່
        </v-card-title>

        <v-card-text class="pa-6 mt-4">
          <!-- Hidden File Input -->
          <v-file-input
            id="picture"
            v-model="images"
            class="d-none"
            @change="uploadImage"
          ></v-file-input>

          <div class="d-flex flex-column align-center mb-10">
            <div
              class="text-caption font-weight-bold grey--text text-uppercase mb-4"
            >
              ຮູບພາບ/ໂລໂກ້ແຂວງ
            </div>
            <v-hover v-slot="{ hover }">
              <v-avatar
                size="160"
                :color="image ? 'white' : 'primary lighten-5'"
                class="elevation-4 cursor-pointer border-dashed"
                @click="getImage"
              >
                <v-img v-if="image" :src="image" cover>
                  <template v-slot:placeholder>
                    <v-row
                      class="fill-height ma-0"
                      align="center"
                      justify="center"
                    >
                      <v-progress-circular
                        indeterminate
                        color="primary"
                      ></v-progress-circular>
                    </v-row>
                  </template>
                </v-img>
                <div v-else class="text-center">
                  <v-icon size="64" color="primary"
                    >mdi-camera-plus-outline</v-icon
                  >
                  <div class="primary--text font-weight-bold mt-2">
                    ອັບໂຫຼດຮູບ
                  </div>
                </div>
                <v-fade-transition>
                  <div
                    v-if="hover && image"
                    class="d-flex align-center justify-center white--text"
                    style="
                      position: absolute;
                      width: 100%;
                      height: 100%;
                      background: rgba(0, 0, 0, 0.4);
                    "
                  >
                    <v-icon color="white">mdi-camera-flip-outline</v-icon>
                  </div>
                </v-fade-transition>
              </v-avatar>
            </v-hover>
          </div>

          <v-text-field
            v-model="provinceName"
            label="ປ້ອນຊື່ແຂວງ / ນະຄອນຫຼວງ"
            outlined
            rounded="lg"
            dense
            color="primary"
            prepend-inner-icon="mdi-map-marker"
            class="font-weight-bold"
          ></v-text-field>
        </v-card-text>

        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <v-btn
            color="grey lighten-2"
            depressed
            class="rounded-lg px-8 font-weight-bold"
            @click="dialog = false"
            >ຍົກເລີກ</v-btn
          >
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            depressed
            class="rounded-lg px-8 font-weight-bold"
            @click="createProvince"
            >ສ້າງຂໍ້ມູນ</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Update Province Dialog -->
    <v-dialog
      v-model="dialogUdate"
      max-width="500px"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl overflow-hidden">
        <v-card-title class="indigo white--text font-weight-black pa-6">
          <v-icon left color="white">mdi-pencil-circle</v-icon>
          ແກ້ໄຂຂໍ້ມູນແຂວງ
        </v-card-title>

        <v-card-text class="pa-6 mt-4">
          <v-file-input
            id="picture-update"
            v-model="images"
            class="d-none"
            @change="uploadImage"
          ></v-file-input>

          <div class="d-flex flex-column align-center mb-10">
            <v-avatar
              size="160"
              class="elevation-4 cursor-pointer border-dashed"
              @click="document.getElementById('picture-update').click()"
            >
              <v-img :src="image || dataUdate.profile" cover></v-img>
            </v-avatar>
          </div>

          <v-select
            :items="chooseProvince"
            v-model="dataUdate.province_title"
            item-value="pn"
            item-text="pn"
            label="ເລືອກແຂວງ"
            outlined
            rounded="lg"
            dense
            return-object
            class="font-weight-bold"
          ></v-select>
        </v-card-text>

        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <v-btn
            color="grey lighten-2"
            depressed
            class="rounded-lg px-8 font-weight-bold"
            @click="dialogUdate = false"
            >ຍົກເລີກ</v-btn
          >
          <v-spacer></v-spacer>
          <v-btn
            color="indigo"
            dark
            depressed
            class="rounded-lg px-8 font-weight-bold"
            @click="updateProvince"
            >ບັນທຶກການແກ້ໄຂ</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog
      v-model="dialogDelete"
      persistent
      max-width="450px"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl pa-8 text-center">
        <v-avatar color="red lighten-5" size="80" class="mb-6">
          <v-icon color="red" size="40">mdi-alert-circle-outline</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບ
        </h3>
        <p class="grey--text text--darken-1 mb-8">
          ທ່ານຕ້ອງການລືບຂໍ້ມູນຂອງ <br />
          <strong class="secondary--text"
            >"{{ dataUdate.province_title }}"</strong
          >
          ແທ້ຫຼືບໍ່?
        </p>
        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              class="rounded-lg font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="dialogDelete = false"
              >ຍົກເລີກ</v-btn
            >
          </v-col>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              color="red"
              class="rounded-lg font-weight-bold white--text"
              @click="deleteData"
              >ຢືນຢັນການລຶບ</v-btn
            >
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  name: "DataProvinceIndex",
  data() {
    return {
      dialog: false,
      provinceName: "",
      image: "",
      search: "",
      provinceData: {},
      dialogDelete: false,
      dataUdate: {},
      imageUrl: "",
      loading: false,
      dialogUdate: false,
      images: "",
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
        {
          text: "ຊື່ແຂວງ / ນະຄອນຫຼວງ",
          value: "province_title",
          align: "start",
        },
        {
          text: "ວັນທີສ້າງ",
          value: "createdAt",
          align: "center",
          width: "160",
        },
        {
          text: "ຈັດການຂໍ້ມູນ",
          value: "btn",
          sortable: false,
          align: "center",
          width: "240",
        },
        {
          text: "ແກ້ໄຂ/ລຶບ",
          value: "actions",
          sortable: false,
          align: "center",
          width: "140",
        },
      ],
    };
  },
  computed: {
    chooseProvince() {
      return this.$store.state.province.address;
    },
  },
  mounted() {
    this.$store.dispatch("province/getAllProvince");
    this.refreshData();
  },
  methods: {
    refreshData() {
      this.$axios.get("/province").then((res) => {
        this.provinceData = res?.data;
      });
    },
    createCity(item) {
      this.$router.push(`/rural/city?id=${item.id}&pid=${item.pid}`);
    },
    moveCreateDepartment(item) {
      this.$router.push(`/dashboard/department/${item.id}`);
    },
    openUdate(item) {
      this.dataUdate = { ...item };
      this.image = "";
      this.dialogUdate = true;
    },
    openDelete(item) {
      this.dataUdate = item;
      this.dialogDelete = true;
    },
    async uploadImage(e) {
      if (!e) return;
      this.loading = true;
      this.image = URL.createObjectURL(e);
      const formData = new FormData();
      formData.append("file", e);
      await this.$axios.post("upload", formData).then((res) => {
        this.imageUrl = res?.data?.url;
        this.loading = false;
      });
    },
    getImage() {
      document.getElementById("picture").click();
    },
    async updateProvince() {
      const data = {
        province_title:
          typeof this.dataUdate.province_title === "object"
            ? this.dataUdate.province_title.pn
            : this.dataUdate.province_title,
        pid:
          typeof this.dataUdate.province_title === "object"
            ? this.dataUdate.province_title.pid
            : this.dataUdate.pid,
        profile: this.imageUrl || this.dataUdate.profile,
      };
      await this.$axios.put(`/province/${this.dataUdate.id}`, data).then(() => {
        this.dialogUdate = false;
        this.$toast.success("ອັບເດດຂໍ້ມູນສຳເລັດ");
        this.refreshData();
      });
    },
    async createProvince() {
      if (!this.provinceName || !this.imageUrl) {
        return this.$toast.error("ກະລຸນາເລືອກຂໍ້ມູນໃຫ້ຄົບ");
      }
      const data = {
        province_title: this.provinceName,
        pid: (this.provinceData.count || 0) + 1,
        profile: this.imageUrl,
      };
      await this.$axios.post("/province", data).then(() => {
        this.dialog = false;
        this.$toast.success("ສ້າງຂໍ້ມູນສຳເລັດ");
        this.imageUrl = "";
        this.image = "";
        this.provinceName = "";
        this.refreshData();
      });
    },
    async deleteData() {
      await this.$axios
        .delete(`/province/${this.dataUdate.id}`)
        .then(() => {
          this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດ");
          this.dialogDelete = false;
          this.refreshData();
        })
        .catch(() => {
          this.$toast.error("ລຶບບໍ່ສຳເລັດ");
        });
    },
  },
};
</script>

<style scoped>
.province-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.province-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
}

.max-w-400 {
  max-width: 400px;
}

.border-dashed {
  border: 2px dashed #e2e8f0 !important;
}

.cursor-pointer {
  cursor: pointer;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}
</style>
