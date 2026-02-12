<template>
  <v-container fluid class="pa-0">
    <!-- Modern Page Header -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="7">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32">mdi-shield-crown-outline</v-icon>
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນ Super Admin
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ຈັດການບັນຊີຜູ້ບໍລິຫານສູງສຸດທີ່ມີສິດທິເຕັມຮູບແບບໃນການຄວບຄຸມລະບົບ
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
          @click="openCreateDialog"
        >
          <v-icon left>mdi-account-plus</v-icon>
          ສ້າງສະມາຊິກໃໝ່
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
          label="ຄົ້ນຫາຊື່ ຫຼື ອີເມວ..."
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
          <v-icon>mdi-refresh</v-icon>
        </v-btn>
      </v-toolbar>

      <v-divider class="mt-4"></v-divider>

      <!-- Modern Data Table -->
      <v-data-table
        :headers="headers"
        :items="admin.rows || []"
        :search="search"
        :items-per-page="10"
        class="super-admin-table"
        fixed-header
      >
        <!-- Index Slot -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-1">{{
            index + 1
          }}</span>
        </template>

        <!-- Avatar Slot -->
        <template #item.profile="{ item }">
          <v-avatar size="44" class="border elevation-1 my-2">
            <v-img
              :src="item?.profile || '/default-avatar.png'"
              alt="profile"
              cover
            ></v-img>
          </v-avatar>
        </template>

        <!-- Role Badge -->
        <template #item.role="{ item }">
          <v-chip
            v-if="item.role === 'super_admin'"
            color="primary lighten-5"
            label
            class="primary--text font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-shield-crown</v-icon>
            ຜູ້ບໍລິຫານສູງສຸດ
          </v-chip>
          <v-chip
            v-else
            color="grey lighten-4"
            label
            class="grey--text text--darken-2 font-weight-bold"
            small
          >
            {{ item.role }}
          </v-chip>
        </template>

        <!-- Name Slot -->
        <template #item.name="{ item }">
          <div class="font-weight-bold secondary--text">
            {{ item.name }} {{ item.last_name }}
          </div>
          <div class="caption grey--text">{{ item.email }}</div>
        </template>

        <!-- Created Date -->
        <template #item.createdAt="{ item }">
          <span class="grey--text text--darken-1 font-weight-medium">
            <v-icon x-small class="mr-1">mdi-calendar-edit</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </span>
        </template>

        <!-- Actions -->
        <template #item.actions="{ item }">
          <div class="d-flex align-center">
            <v-btn
              color="primary lighten-5"
              icon
              small
              class="primary--text mr-2"
              @click.stop="
                $router.push(`/dashboard/updateSuperAdmin/${item.id}`)
              "
            >
              <v-icon small>mdi-account-edit-outline</v-icon>
            </v-btn>
            <v-btn
              color="red lighten-5"
              icon
              small
              class="red--text"
              @click.stop="deleteUserDialog(item.id)"
            >
              <v-icon small>mdi-trash-can-outline</v-icon>
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Professional Create Admin Dialog -->
    <v-dialog
      v-model="dialog"
      persistent
      max-width="1000px"
      transition="dialog-bottom-transition"
      overlay-opacity="0.8"
      overlay-color="#0f172a"
    >
      <v-card class="rounded-24 overflow-hidden border-light elevation-24">
        <!-- Modern Header with Design Elements -->
        <v-sheet color="primary" dark class="pa-8 relative overflow-hidden">
          <div class="decoration-circle-1"></div>
          <div class="decoration-circle-2"></div>

          <v-row align="center" no-gutters class="relative-z">
            <v-col>
              <div class="d-flex align-center">
                <v-avatar color="white" size="48" class="mr-4 elevation-4">
                  <v-icon color="primary" size="28">mdi-account-plus</v-icon>
                </v-avatar>
                <div>
                  <h2
                    class="text-h5 font-weight-black mb-0"
                    style="letter-spacing: -0.02em"
                  >
                    ເພີ່ມຜູ້ບໍລິຫານລະບົບໃໝ່
                  </h2>
                  <p
                    class="caption white--text text--lighten-2 mb-0 font-weight-medium"
                  >
                    ກະລຸນາກຳນົດຂໍ້ມູນທັງໝົດເພື່ອສ້າງບັນຊີ Super Admin
                  </p>
                </div>
              </div>
            </v-col>
            <v-col class="text-right">
              <v-btn
                icon
                @click="dialog = false"
                class="grey lighten-4 primary--text"
              >
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </v-sheet>

        <v-card-text class="pa-0">
          <v-row no-gutters>
            <!-- Left Panel: Profile Detail Preview -->
            <v-col cols="12" md="4" class="grey lighten-5 border-right pa-8">
              <div class="text-center mb-8">
                <div
                  class="text-overline font-weight-black grey--text mb-4"
                  style="letter-spacing: 2px"
                >
                  ACCOUNT PROFILE
                </div>

                <v-hover v-slot="{ hover }">
                  <v-badge
                    overlap
                    bottom
                    offset-x="25"
                    offset-y="25"
                    color="primary"
                    icon="mdi-camera"
                  >
                    <v-avatar
                      size="160"
                      :color="image ? 'white' : 'white'"
                      class="elevation-8 cursor-pointer border-primary-2 upload-animate"
                      @click="getImage"
                    >
                      <v-img v-if="image" :src="image" cover></v-img>
                      <v-icon v-else size="64" color="primary lighten-3"
                        >mdi-account-circle-outline</v-icon
                      >

                      <v-fade-transition>
                        <div
                          v-if="hover"
                          class="d-flex align-center justify-center white--text"
                          style="
                            position: absolute;
                            width: 100%;
                            height: 100%;
                            background: rgba(20, 184, 166, 0.7);
                          "
                        >
                          <span class="text-caption font-weight-bold"
                            >CHANGE PHOTO</span
                          >
                        </div>
                      </v-fade-transition>
                    </v-avatar>
                  </v-badge>
                </v-hover>
                <v-file-input
                  id="picture"
                  v-model="user.images"
                  class="d-none"
                  @change="uploadImage"
                ></v-file-input>
              </div>

              <!-- Live Preview Card -->
              <v-card outlined rounded="xl" class="pa-4 white shadow-sm">
                <div class="d-flex align-center mb-3">
                  <v-icon small color="primary" class="mr-2"
                    >mdi-shield-check</v-icon
                  >
                  <span
                    class="text-caption font-weight-bold secondary--text uppercase"
                    >User Preview</span
                  >
                </div>
                <div
                  class="text-h6 font-weight-black secondary--text line-height-1 mb-1"
                >
                  {{ user.name || "ຊື່ຜູ້ໃຊ້" }} {{ user.lastName || "" }}
                </div>
                <div class="caption grey--text font-weight-bold mb-3">
                  {{ user.position || "ຕຳແໜ່ງ" }}
                </div>
                <v-chip
                  x-small
                  color="primary lighten-5"
                  class="primary--text font-weight-bold px-2"
                  >SUPER ADMIN</v-chip
                >
              </v-card>

              <div class="mt-8 text-caption grey--text text-center px-4">
                <v-icon x-small color="grey">mdi-information-outline</v-icon>
                ຮູບພາບທີ່ອັບໂຫຼດຈະຖືກສະແດງຢູ່ໃນລາຍການຜູ້ໃຊ້ ແລະ
                ໜ້າໂປຣໄຟລ໌ຂອງທ່ານ.
              </div>
            </v-col>

            <!-- Right Panel: Data Entry -->
            <v-col cols="12" md="8" class="pa-8 pa-md-12">
              <div class="form-section mb-10">
                <div class="d-flex align-center mb-6">
                  <v-icon left color="primary"
                    >mdi-card-account-details-outline</v-icon
                  >
                  <span
                    class="text-subtitle-1 font-weight-black secondary--text"
                    >ຂໍ້ມູນສ່ວນຕົວທົ່ວໄປ</span
                  >
                  <v-divider class="ml-4"></v-divider>
                </div>

                <v-row dense>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ຊື່ແທ້</label>
                    <v-text-field
                      v-model="user.name"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="ປ້ອນຊື່"
                      class="modern-input"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ນາມສະກຸນ</label>
                    <v-text-field
                      v-model="user.lastName"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="ປ້ອນນາມສະກຸນ"
                      class="modern-input"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ເບີໂທລະສັບ</label>
                    <v-text-field
                      v-model="user.phone"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="20 XXXX XXXX"
                      class="modern-input"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ອີເມວ</label>
                    <v-text-field
                      v-model="user.email"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="example@mail.com"
                      class="modern-input"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </div>

              <div class="form-section">
                <div class="d-flex align-center mb-6">
                  <v-icon left color="primary">mdi-security</v-icon>
                  <span
                    class="text-subtitle-1 font-weight-black secondary--text"
                    >ຂໍ້ມູນສິດທິ ແລະ ຄວາມປອດໄພ</span
                  >
                  <v-divider class="ml-4"></v-divider>
                </div>

                <v-row dense>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ຕຳແໜ່ງວຽກ</label>
                    <v-text-field
                      v-model="user.position"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="ປ້ອນຕຳແໜ່ງ"
                      class="modern-input"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <label class="custom-label">ສິດທິໃນລະບົບ</label>
                    <v-select
                      :items="items"
                      v-model="user.role"
                      item-text="text"
                      item-value="text"
                      outlined
                      rounded="lg"
                      dense
                      class="modern-input"
                    ></v-select>
                  </v-col>
                  <v-col cols="12">
                    <label class="custom-label">ກຳນົດລະຫັດຜ່ານ</label>
                    <v-text-field
                      v-model="user.password"
                      type="password"
                      outlined
                      rounded="lg"
                      dense
                      placeholder="••••••••"
                      class="modern-input"
                      append-icon="mdi-eye-off-outline"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </div>
            </v-col>
          </v-row>
        </v-card-text>

        <v-divider></v-divider>
        <v-card-actions class="pa-6 grey lighten-5">
          <v-btn
            text
            large
            class="rounded-xl px-10 font-weight-bold grey--text text--darken-1"
            @click="dialog = false"
            >ຍົກເລີກ</v-btn
          >
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            large
            depressed
            class="rounded-xl px-12 font-weight-black elevation-8 shadow-primary"
            @click="createAdmin"
          >
            <v-icon left>mdi-check-circle</v-icon>
            ສ້າງບັນຊີຜູ້ໃຊ້
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Modern Delete Dialog -->
    <v-dialog
      v-model="deleteDialog"
      persistent
      max-width="450px"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-24 pa-8 text-center border-light shadow-24">
        <v-avatar color="red lighten-5" size="90" class="mb-6 pulse-red">
          <v-icon color="red" size="44">mdi-account-remove-outline</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບຜູ້ໃຊ້
        </h3>
        <p class="grey--text text--darken-1 mb-10 px-4">
          ທ່ານຕ້ອງການລືບບັນຊີຜູ້ບໍລິຫານນີ້ແທ້ຫຼືບໍ່?
          ການລຶບນີ້ຈະສົ່ງຜົນໃຫ້ບັນຊີນີ້ເຂົ້າລະບົບບໍ່ໄດ້ອີກຖາວອນ.
        </p>
        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="54"
              depressed
              class="rounded-xl font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="deleteDialog = false"
              >ຍົກເລີກ</v-btn
            >
          </v-col>
          <v-col cols="6">
            <v-btn
              block
              height="54"
              depressed
              color="red"
              class="rounded-xl font-weight-bold white--text shadow-red"
              @click="deleteUser(userId)"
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
  name: "SuperAdminManagement",
  data() {
    return {
      dialog: false,
      deleteDialog: false,
      search: "",
      image: "",
      userId: "",
      user: {
        name: "",
        lastName: "",
        phone: "",
        email: "",
        status: "",
        role: "super_admin",
        position: "",
        password: "",
        images: null,
      },
      headers: [
        {
          text: "ລ/ດ",
          align: "center",
          sortable: false,
          value: "idx",
          width: "70",
        },
        { text: "ຮູບພາບ", value: "profile", sortable: false, width: "100" },
        { text: "ຂໍ້ມູນຜູ້ບໍລິຫານ", value: "name", align: "start" },
        { text: "ເບີໂທລະສັບ", value: "phone", align: "center", width: "140" },
        { text: "ສິດທິ", value: "role", align: "center", width: "150" },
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
      items: [{ id: 1, text: "super_admin" }],
    };
  },
  mounted() {
    this.$store.dispatch("user/getAdmin");
  },
  computed: {
    admin() {
      return this.$store.state.user.admin || { rows: [] };
    },
  },
  methods: {
    openCreateDialog() {
      this.dialog = true;
    },
    deleteUserDialog(id) {
      this.userId = id;
      this.deleteDialog = true;
    },
    uploadImage(e) {
      if (!e) return;
      this.image = URL.createObjectURL(e);
    },
    getImage() {
      document.getElementById("picture").click();
    },
    async createAdmin() {
      await this.$store.dispatch("user/createAdmin", { ...this.user });
      this.$store.dispatch("user/getAdmin");
      this.dialog = false;
      this.$toast.success("ສ້າງສະມາຊິກສຳເລັດ");
    },
    async deleteUser(id) {
      await this.$store.dispatch("user/deleteUser", id);
      this.$store.dispatch("user/getAdmin");
      this.deleteDialog = false;
      this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດ");
    },
  },
};
</script>

<style scoped>
.super-admin-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.super-admin-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
}

.border-light {
  border: 1px solid #f1f5f9 !important;
}

.max-w-400 {
  max-width: 400px;
}

.border-dashed {
  border: 2px dashed #e2e8f0 !important;
}

.border-right {
  border-right: 1px solid #f1f5f9 !important;
}

.cursor-pointer {
  cursor: pointer;
}

@media (max-width: 960px) {
  .border-right {
    border-right: none !important;
    border-bottom: 1px solid #f1f5f9 !important;
    padding-bottom: 20px !important;
    margin-bottom: 20px !important;
  }
}
</style>
