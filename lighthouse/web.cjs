// Lighthouse CI(유저 웹). 기준은 1.6.2에서 CI(ubuntu)로 잰 값이다. scripts/lighthouse.mjs가 부른다.
const { assertions } = require("./assertions.cjs");

module.exports = {
  ci: {
    collect: {
      startServerCommand: "yarn workspace @unravel/web next start -p 3420",
      startServerReadyPattern: "Ready in",
      url: [
        "http://localhost:3420/",
        "http://localhost:3420/problems",
        "http://localhost:3420/problems/long-threads",
      ],
      numberOfRuns: 3,
      settings: { preset: "desktop", chromeFlags: "--no-sandbox --headless=new" },
    },
    assert: { assertions: assertions.web },
    upload: { target: "filesystem", outputDir: ".lighthouseci/web" },
  },
};
