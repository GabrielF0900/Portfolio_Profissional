/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "raw.githubusercontent.com" }],
  },
  /* endereços da versão anterior que podem ter sido compartilhados */
  async redirects() {
    return [
      {
        source: "/CV_GabrielFalcaoDaCruzBackend.pdf",
        destination: "/documents/curriculo-gabriel-falcao.pdf",
        permanent: true,
      },
      {
        source: "/:folder(icons)?/favicon-gabriel.svg",
        destination: "/icons/favicon.svg",
        permanent: true,
      },
    ];
  },
  /* os shaders ficam em arquivos .glsl e são importados como texto */
  webpack(config) {
    config.module.rules.push({ test: /\.glsl$/, type: "asset/source" });
    return config;
  },
};

export default nextConfig;
