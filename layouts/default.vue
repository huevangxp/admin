<template>
  <v-app class="app-background">
    <!-- SaintNick Style Navigation Drawer -->
    <v-navigation-drawer
      v-model="drawer"
      :mini-variant="miniVariant"
      width="280"
      fixed
      app
      floating
      class="sidebar-dark"
    >
      <!-- Sidebar Header / Branding -->
      <v-sheet color="transparent" class="pa-8 d-flex align-center">
        <v-avatar size="44" class="mr-3 shadow-sm rounded-lg overflow-hidden">
          <v-img src="/logo.png" contain></v-img>
        </v-avatar>
        <div v-show="!miniVariant">
          <div class="text-h6 font-weight-black white--text line-height-1">
            SLMS Admin
          </div>
          <div class="caption white--text opacity-5 font-weight-medium">
            Project Express
          </div>
        </div>
      </v-sheet>

      <!-- Navigation Menu -->
      <v-list nav flat class="px-4 mt-2">
        <template v-for="(item, i) in currentMenuItems">
          <v-list-group
            v-if="item.children"
            :key="`group-${i}`"
            :prepend-icon="item.icon"
            no-action
            color="white"
            class="sidebar-group"
          >
            <template #activator>
              <v-list-item-content>
                <v-list-item-title class="font-weight-medium white--text">{{
                  item.title
                }}</v-list-item-title>
              </v-list-item-content>
            </template>

            <v-list-item
              v-for="(subItem, subI) in item.children"
              :key="`sub-${subI}`"
              :to="subItem.to"
              link
              exact
              class="sidebar-item rounded-lg mb-1"
              active-class="sidebar-active"
            >
              <v-list-item-icon class="mr-3">
                <v-icon small color="inherit">{{ subItem.icon }}</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title class="caption font-weight-medium">{{
                  subItem.title
                }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list-group>

          <v-list-item
            v-else
            :key="`item-${i}`"
            :to="item.to"
            link
            exact
            class="sidebar-item rounded-lg mb-1"
            active-class="sidebar-active"
          >
            <v-list-item-icon class="mr-4">
              <v-icon color="inherit">{{ item.icon }}</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title class="font-weight-bold">{{
                item.title
              }}</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </template>
      </v-list>

      <template v-slot:append>
        <div class="pa-6" v-show="!miniVariant">
          <v-list nav flat>
            <v-list-item @click="logout" class="sidebar-item rounded-lg">
              <v-list-item-icon class="mr-4">
                <v-icon color="inherit">mdi-logout-variant</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold"
                  >Logout</v-list-item-title
                >
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- App Header Bar -->
    <v-app-bar
      fixed
      app
      flat
      color="white"
      class="header-border px-4"
      height="80"
    >
      <v-btn icon color="grey darken-2" @click="drawer = !drawer" class="mr-4">
        <v-icon>{{ drawer ? "mdi-menu-open" : "mdi-menu" }}</v-icon>
      </v-btn>

      <div
        class="text-h6 font-weight-black secondary--text h-1 d-none d-sm-block"
      >
        {{ title || "Deliveries" }}
      </div>

      <v-spacer></v-spacer>

      <v-text-field
        placeholder="Search by name or number"
        prepend-inner-icon="mdi-magnify"
        flat
        solo
        hide-details
        rounded
        background-color="grey lighten-4"
        class="search-bar mr-6 d-none d-md-flex"
      ></v-text-field>

      <v-btn icon color="grey darken-1" class="mr-2">
        <v-icon>mdi-bell-outline</v-icon>
      </v-btn>

      <div class="d-flex align-center cursor-pointer" @click="goToProfile">
        <div class="text-right mr-3 d-none d-sm-block">
          <div class="text-body-2 font-weight-black secondary--text mb-0">
            {{ name }}
          </div>
          <div class="caption font-weight-bold grey--text opacity-6">
            {{ mappedRoleName }}
          </div>
        </div>
        <v-avatar size="44" class="elevation-0 grey lighten-3">
          <v-img :src="profile || '/default-avatar.png'"></v-img>
        </v-avatar>
        <v-icon small color="grey" class="ml-1">mdi-chevron-down</v-icon>
      </div>
    </v-app-bar>

    <v-main>
      <v-container fluid class="pa-6 pa-md-10 main-surface">
        <Nuxt />
      </v-container>
    </v-main>

    <v-dialog v-model="dialog" max-width="400">
      <v-card class="rounded-xl pa-8 text-center shadow-2xl">
        <v-avatar color="red lighten-5" size="72" class="mb-6">
          <v-icon color="red" size="32">mdi-power</v-icon>
        </v-avatar>
        <h3 class="text-h5 font-weight-black secondary--text mb-2">
          Confirm Logout
        </h3>
        <p class="grey--text mb-8">Are you sure you want to sign out?</p>
        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              x-large
              rounded="xl"
              depressed
              class="grey lighten-4"
              @click="dialog = false"
              >Cancel</v-btn
            >
          </v-col>
          <v-col cols="6">
            <v-btn
              block
              x-large
              rounded="xl"
              depressed
              color="error"
              @click="confirmLogout"
              >Logout</v-btn
            >
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script>
export default {
  name: "DefaultLayout",
  middleware: "auth",
  data() {
    return {
      dialog: false,
      drawer: true,
      miniVariant: false,
      name: this.$cookies.get("name"),
      profile: this.$cookies.get("profile"),
      role: this.$cookies.get("role"),
      title: this.$cookies.get("title"),
    };
  },
  computed: {
    currentMenuItems() {
      // Re-introducing the categorized menus based on roles but with modern icons
      const sharedIcon = (icon) => icon;

      const adminItems = [
        {
          icon: "mdi-view-dashboard-outline",
          title: "ໜ້າຫຼັກ Dashboard",
          to: "/",
        },
        {
          icon: "mdi-truck-outline",
          title: "ສັງລວມລາຍງານ",
          children: [
            {
              icon: "mdi-chart-arc",
              title: "ທ້ອງຖິ່ນຂັ້ນເມືອງ",
              to: "/reports/allSystem",
            },
            {
              icon: "mdi-chart-bell-curve",
              title: "ຂັ້ນສູນກາງ",
              to: "/reports/allMinistry",
            },
            {
              icon: "mdi-chart-donut",
              title: "ທ້ອງຖິ່ນຂັ້ນແແຂວງ",
              to: "/reports/allRural",
            },
          ],
        },
        {
          icon: "mdi-buffer",
          title: "ຈັດການຂໍ້ມູນພື້ນຖານ",
          children: [
            {
              icon: "mdi-bank-outline",
              title: "ຂໍ້ມູນກະຊວງ",
              to: "/dashboard/dataMinistry",
            },
            {
              icon: "mdi-home-city-outline",
              title: "ຂໍ້ມູນແຂວງ",
              to: "/dashboard/dataRarul",
            },
            {
              icon: "mdi-key-variant",
              title: "ຈັດການສິດທິ",
              to: "/dashboard/role",
            },
          ],
        },
        {
          icon: "mdi-account-circle-outline",
          title: "ຜູ້ໃຊ້ລະບົບ Admin",
          children: [
            {
              icon: "mdi-shield-crown-outline",
              title: "Super Admins",
              to: "/dashboard/create",
            },
            {
              icon: "mdi-account-tie-outline",
              title: "Admins ສູນກາງ",
              to: "/dashboard/adminMinistry",
            },
            {
              icon: "mdi-account-box-outline",
              title: "Admins ທ້ອງຖິ່ນ",
              to: "/dashboard/adminRarul",
            },
          ],
        },
      ];

      const rarulItems = [
        { icon: "mdi-view-dashboard-outline", title: "Dashboard", to: "/" },
        {
          icon: "mdi-account-cog-outline",
          title: "ຈັດການ Admin",
          to: "/rural/admin",
        },
        {
          icon: "mdi-account-group-outline",
          title: "ຈັດການສະມາຊິກ",
          to: "/rural/member",
        },
        {
          icon: "mdi-chart-areaspline",
          title: "ລາຍງານສະຖິຕິ",
          children: [
            {
              icon: "mdi-city-variant-outline",
              title: "ຂໍ້ມູນຂັ້ນເມືອງ",
              to: "/reports/rural/sector",
            },
            {
              icon: "mdi-align-vertical-bottom",
              title: "ຂໍ້ມູນຂັ້ນຂະແໜງ",
              to: "/reports/rural",
            },
          ],
        },
      ];

      const ministryItems = [
        { icon: "mdi-view-dashboard-outline", title: "Dashboard", to: "/" },
        {
          icon: "mdi-account-cog-outline",
          title: "ຈັດການ Admin",
          to: "/ministry/admin",
        },
        {
          icon: "mdi-account-group-outline",
          title: "ຈັດການສະມາຊິກ",
          to: "/ministry/member",
        },
        {
          icon: "mdi-chart-box-multiple-outline",
          title: "ລາຍງານກະຊວງ",
          to: "/reports/ministry",
        },
      ];

      if (this.role === "super_admin") return adminItems;
      if (this.role === "rural_admin") return rarulItems;
      if (this.role === "ministry_admin") return ministryItems;
      return [];
    },
    mappedRoleName() {
      const roles = {
        super_admin: "Super Admin",
        rural_admin: "Rural Admin",
        ministry_admin: "Ministry Admin",
      };
      return roles[this.role] || "User";
    },
  },
  methods: {
    logout() {
      this.dialog = true;
    },
    goToProfile() {
      this.$router.push("/profile");
    },
    confirmLogout() {
      ["name", "role", "userId", "token", "profile"].forEach((c) =>
        this.$cookies.remove(c)
      );
      this.$router.push("/login");
    },
  },
};
</script>

<style>
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap");

:root {
  --sidebar-bg: #00271d;
  --panel-bg: #f8fafc;
  --v-primary-base: #02a275 !important;
}

.app-background {
  background-color: var(--panel-bg) !important;
  font-family: "Inter", sans-serif !important;
}

.sidebar-dark {
  background-color: var(--sidebar-bg) !important;
  border-right: none !important;
}
.sidebar-item {
  color: #c4d0cd !important;
  margin-bottom: 4px !important;
  transition: all 0.2s;
}
.sidebar-item:hover {
  background-color: rgba(255, 255, 255, 0.05) !important;
  color: white !important;
}

.sidebar-active {
  background-color: white !important;
  color: #00271d !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.sidebar-active .v-icon {
  color: #00271d !important;
}
.sidebar-group >>> .v-list-group__header__prepend-icon .v-icon {
  color: #c4d0cd !important;
}
.v-list-group--active >>> .v-list-group__header__prepend-icon .v-icon {
  color: white !important;
}
.v-list-group--active >>> .v-list-item__title {
  color: white !important;
}

.header-border {
  border-bottom: 1px solid #e2e8f0 !important;
}
.search-bar .v-input__slot {
  box-shadow: none !important;
  border: 1px solid #e2e8f0 !important;
}
.opacity-6 {
  opacity: 0.6;
}
.shadow-2xl {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
}
.cursor-pointer {
  cursor: pointer;
}

/* Custom Lao Font Support */
.v-application {
  font-family: "Inter", "Noto Sans Lao Looped", sans-serif !important;
}
</style>
