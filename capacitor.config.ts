import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "studio.bercay.macrox",
  appName: "Macrox",
  webDir: "out",
  android: {
    backgroundColor: "#0f0f0f",
  },
  server: {
    androidScheme: "https",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#0f0f0f",
    },
  },
};

export default config;
