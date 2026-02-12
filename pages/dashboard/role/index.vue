<template>
  <v-container fluid class="pa-0">
    <!-- Modern Page Header -->
    <v-row align="center" justify="space-between" class="mb-8 px-4">
      <v-col cols="12" md="6">
        <div class="d-flex align-center">
          <v-avatar color="primary lighten-5" size="56" class="mr-4">
            <v-icon color="primary" size="32">mdi-shield-key-outline</v-icon>
          </v-avatar>
          <div>
            <h1 class="text-h4 font-weight-black secondary--text mb-1">
              ຈັດການຂໍ້ມູນສິດ
            </h1>
            <p
              class="text-subtitle-2 grey--text text--darken-1 mb-0 font-weight-medium"
            >
              ກຳນົດ ແລະ ຈັດການສິດທິການເຂົ້າເຖິງລະບົບຂອງຜູ້ໃຊ້ແຕ່ລະລະດັບ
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
          ເພີ່ມສິດທິໃໝ່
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
      <v-toolbar flat color="transparent" class="px-2 pt-2 pb-0">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="ຄົ້ນຫາຊື່ສິດທິ..."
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

      <v-data-table
        :headers="headers"
        :items="provinceData"
        :search="search"
        :items-per-page="10"
        class="role-table"
        fixed-header
      >
        <!-- Index Slot -->
        <template #item.idx="{ index }">
          <span class="font-weight-bold grey--text text--darken-1">{{
            index + 1
          }}</span>
        </template>

        <!-- Role Title Slot with Modern Chips -->
        <template #item.role_title="{ item }">
          <v-chip
            v-if="item.role_title === 'super_admin'"
            color="indigo lighten-5"
            label
            class="indigo--text font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-crown</v-icon>
            Super Administrator
          </v-chip>

          <v-chip
            v-else-if="item.role_title === 'rural_admin'"
            color="teal lighten-5"
            label
            class="teal--text text--darken-2 font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-bank</v-icon>
            Admin ສູນກາງ
          </v-chip>

          <v-chip
            v-else-if="item.role_title === 'ministry_admin'"
            color="orange lighten-5"
            label
            class="orange--text text--darken-3 font-weight-black px-4"
            small
          >
            <v-icon left x-small>mdi-office-building</v-icon>
            Admin ທ້ອງຖິ່ນ
          </v-chip>

          <v-chip
            v-else
            color="grey lighten-4"
            label
            class="grey--text text--darken-2 font-weight-black px-4"
            small
          >
            {{ item.role_title }}
          </v-chip>
        </template>

        <!-- Created Date Slot -->
        <template #item.createdAt="{ item }">
          <div
            class="d-flex align-center grey--text text--darken-1 font-weight-medium"
          >
            <v-icon x-small class="mr-2">mdi-calendar-clock</v-icon>
            {{ $moment(item.createdAt).format("DD/MM/YYYY") }}
          </div>
        </template>

        <!-- Actions Slot -->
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
              <span>ແກ້ໄຂສິດ</span>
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
              <span>ລຶບສິດ</span>
            </v-tooltip>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Create Role Dialog -->
    <v-dialog
      v-model="dialog"
      max-width="500px"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl overflow-hidden">
        <v-card-title class="primary white--text font-weight-black pa-6">
          <v-icon left color="white">mdi-plus-circle</v-icon>
          ເພີ່ມສິດທິໃໝ່
        </v-card-title>

        <v-card-text class="pa-8 mt-4">
          <v-alert
            outlined
            color="primary"
            class="mb-6 rounded-lg font-weight-medium text-caption"
            icon="mdi-information-outline"
          >
            ກະລຸນາກຳນົດຊື່ສິດທິທີ່ຕ້ອງການເພີ່ມເຂົ້າໃນລະບົບ.
            ສິດທິນີ້ຈະຖືກນຳໃຊ້ເພື່ອຄວບຄຸມການເຂົ້າເຖິງຂໍ້ມູນ.
          </v-alert>

          <v-text-field
            v-model="role"
            label="ຊື່ສິດທິ (ພາສາອັງກິດ/ລາວ)"
            outlined
            rounded="lg"
            dense
            color="primary"
            prepend-inner-icon="mdi-account-key"
            class="font-weight-bold"
            hide-details
          ></v-text-field>
        </v-card-text>

        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <v-btn
            color="grey lighten-2 shadow-none"
            depressed
            class="rounded-lg px-8 font-weight-bold grey--text text--darken-2"
            @click="dialog = false"
          >
            ຍົກເລີກ
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            depressed
            class="rounded-lg px-8 font-weight-bold shadow-sm"
            @click="createRole"
          >
            ບັນທຶກສິດທິ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Update Role Dialog -->
    <v-dialog
      v-model="dialogUdate"
      max-width="500px"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl overflow-hidden">
        <v-card-title class="indigo white--text font-weight-black pa-6">
          <v-icon left color="white">mdi-pencil-circle</v-icon>
          ອັບເດດຂໍ້ມູນສິດ
        </v-card-title>

        <v-card-text class="pa-8 mt-4">
          <v-text-field
            v-model="dataUdate.role_title"
            label="ແກ້ໄຂຊື່ສິດທິ"
            outlined
            rounded="lg"
            dense
            color="indigo"
            prepend-inner-icon="mdi-account-edit"
            class="font-weight-bold"
          ></v-text-field>
        </v-card-text>

        <v-divider></v-divider>
        <v-card-actions class="pa-6">
          <v-btn
            color="grey lighten-2 shadow-none"
            depressed
            class="rounded-lg px-8 font-weight-bold grey--text text--darken-2"
            @click="dialogUdate = false"
          >
            ຍົກເລີກ
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn
            color="indigo"
            dark
            depressed
            class="rounded-lg px-8 font-weight-bold shadow-sm"
            @click="updateProvince"
          >
            ອັບເດດຂໍ້ມູນ
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Role Dialog -->
    <v-dialog
      v-model="dialogDelete"
      persistent
      max-width="450px"
      transition="dialog-bottom-transition"
    >
      <v-card class="rounded-xl pa-8 text-center shadow-2xl">
        <v-avatar color="red lighten-5" size="80" class="mb-6">
          <v-icon color="red" size="40">mdi-alert-circle-outline</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          ຢືນຢັນການລຶບສິດ
        </h3>
        <p class="grey--text text--darken-1 mb-6">
          ທ່ານຕ້ອງການລືບຂໍ້ມູນສິດ: <br />
          <strong class="secondary--text">"{{ dataUdate.role_title }}"</strong>
          ແທ้ຫຼືບໍ່?<br />
          <span class="text-caption red--text font-weight-bold"
            >ຄຳເຕືອນ: ຜູ້ໃຊ້ທີ່ມີສິດນີ້ອາດຈະບໍ່ສາມາດເຂົ້າລະບົບໄດ້!</span
          >
        </p>

        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              height="48"
              depressed
              class="rounded-lg font-weight-bold grey lighten-4 grey--text text--darken-2"
              @click="dialogDelete = false"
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
              class="rounded-lg font-weight-bold white--text shadow-sm"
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
  name: "RoleManagement",
  data() {
    return {
      dialog: false,
      role: "",
      search: "",
      provinceData: [],
      dialogDelete: false,
      dataUdate: {},
      dialogUdate: false,
      headers: [
        {
          text: "ລ/ດ",
          align: "center",
          sortable: false,
          value: "idx",
          width: "80",
        },
        { text: "ຊື່ສິດທິ / ບົດບາດ", value: "role_title", align: "start" },
        {
          text: "ວັນທີສ້າງ",
          value: "createdAt",
          align: "center",
          width: "180",
        },
        {
          text: "ຈັດການ",
          value: "actions",
          align: "center",
          sortable: false,
          width: "140",
        },
      ],
    };
  },

  mounted() {
    this.refreshRoles();
  },

  methods: {
    refreshRoles() {
      this.$axios.get("/select-roles").then((res) => {
        this.provinceData = res?.data;
      });
    },

    openUdate(item) {
      this.dataUdate = { ...item };
      this.dialogUdate = true;
    },

    openDelete(item) {
      this.dataUdate = item;
      this.dialogDelete = true;
    },

    async updateProvince() {
      const data = {
        role_title: this.dataUdate.role_title,
      };
      await this.$axios
        .put(`/update-role/${this.dataUdate.id}`, data)
        .then(() => {
          this.dialogUdate = false;
          this.$toast.success("ອັບເດດຂໍ້ມູນສິດສຳເລັດ");
          this.refreshRoles();
        });
    },

    async createRole() {
      try {
        if (!this.role) {
          return this.$toast.error("ກະລຸນາປ້ອນຊື່ສິດທິ");
        }
        const data = {
          role: this.role,
        };
        await this.$axios.post("/create-role", data).then(() => {
          this.dialog = false;
          this.$toast.success("ເພີ່ມສິດທິສຳເລັດ");
          this.role = "";
          this.refreshRoles();
        });
      } catch (error) {
        console.log(error);
      }
    },

    async deleteData() {
      try {
        await this.$axios
          .delete(`/delete-role/${this.dataUdate.id}`)
          .then(() => {
            this.$toast.success("ລຶບຂໍ້ມູນສຳເລັດ");
            this.dialogDelete = false;
            this.refreshRoles();
          })
          .catch(() => {
            this.$toast.error("ລຶບບໍ່ສຳເລັດ (ສິດນີ້ອາດຈະຖືກນຳໃຊ້ຢູ່)");
          });
      } catch (error) {
        console.log(error);
      }
    },
  },
};
</script>

<style scoped>
.role-table >>> .v-data-table-header th {
  background-color: #f8fafc !important;
  height: 60px !important;
  font-size: 0.85rem !important;
  color: #64748b !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 800 !important;
  border-bottom: 2px solid #f1f5f9 !important;
}

.role-table >>> tbody tr:hover {
  background-color: #f8fafc !important;
  transition: all 0.2s ease;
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
