import type { NextConfig } from "next";

// Every page is generated at build time from content/ and data/. Cache
// Components is left off: it removes `dynamicParams`, which the persona and
// practice routes use to return 404 for anything not generated.
const nextConfig: NextConfig = {};

export default nextConfig;
