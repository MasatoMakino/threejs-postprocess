import { defineConfig } from "vitest/config";

// The DevContainer sets both to the Debian packages. CI sets only the driver of
// the runner image, because WebdriverIO cannot extract a downloaded driver on
// Node.js 26.
const chromeBinary = process.env.CHROME_BIN;
const chromedriverBinary = process.env.CHROMEDRIVER_BIN;

export default defineConfig({
  test: {
    browser: {
      enabled: true,
      provider: "webdriverio",
      headless: true,
      instances: [
        {
          browser: "chrome",
          capabilities: {
            "goog:chromeOptions": {
              args: [
                // The DevContainer keeps the default seccomp profile, which blocks
                // the user namespaces that the Chromium sandbox needs.
                ...(chromeBinary ? ["--no-sandbox"] : []),
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--disable-background-networking",
              ],
              ...(chromeBinary && { binary: chromeBinary }),
            },
            ...(chromedriverBinary && {
              "wdio:chromedriverOptions": { binary: chromedriverBinary },
            }),
          },
        },
      ],
    },
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    coverage: {
      provider: "istanbul",
      reporter: ["text", "lcov"],
      include: ["src/**/*.ts"],
    },
  },
});
