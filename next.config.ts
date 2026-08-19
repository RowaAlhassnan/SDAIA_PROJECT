import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Hides the floating Next.js dev-tools badge and the panel it opens.
   *
   * It only ever appears in development, but it sits on top of the app and
   * gets in the way when demonstrating or screenshotting. Build output,
   * compile errors and the error overlay are unaffected — those still appear
   * in the terminal and on the page when something is genuinely wrong.
   */
  devIndicators: false,
};

export default nextConfig;
