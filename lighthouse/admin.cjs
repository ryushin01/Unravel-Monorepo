// Lighthouse CI(백오피스 로그인 화면). 기준은 1.6.2에서 CI(ubuntu)로 잰 값이다.
const { assertions } = require("./assertions.cjs");

module.exports = {
  ci: {
    collect: {
      startServerCommand: "yarn workspace @unravel/admin next start -p 3421",
      startServerReadyPattern: "Ready in",
      url: ["http://localhost:3421/login"],
      numberOfRuns: 3,
      settings: { preset: "desktop", chromeFlags: "--no-sandbox --headless=new" },
    },
    assert: { assertions: assertions.admin },
    upload: { target: "filesystem", outputDir: ".lighthouseci/admin" },
  },
};
