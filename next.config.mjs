/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // PREVIEW_EXPORT builds a static, form-less copy for design review only.
  ...(process.env.PREVIEW_EXPORT ? { output: 'export', assetPrefix: './', images: { unoptimized: true } } : {}),
  // O site novo passou a morar na raiz. Links antigos /nova/* vão para as URLs limpas.
  // /nova/editar (o editor) NÃO é redirecionado.
  async redirects() {
    if (process.env.PREVIEW_EXPORT) return [];
    const pages = ['sobre', 'jogos', 'assinar', 'amostra', 'minha-assinatura', 'termos', 'privacidade', 'obrigada'];
    return [
      { source: '/nova', destination: '/', permanent: false },
      ...pages.map((p) => ({ source: `/nova/${p}`, destination: `/${p}`, permanent: false })),
      { source: '/nova/edicao/:n', destination: '/edicao/:n', permanent: false },
    ];
  },
};
export default nextConfig;
