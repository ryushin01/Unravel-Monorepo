import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: { name: "@storybook/react-vite", options: {} },
  core: { disableTelemetry: true },
  // 웹 앱의 /storybook/ 아래에 실어 보낸다.
  viteFinal: async (viteConfig) => ({ ...viteConfig, base: "./" }),
};

export default config;
