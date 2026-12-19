module.exports.RailwayProject = {
  async create(context, { name }) {
    const page = await context.newPage();
    /* Implementasi nyata: navigasi ke dashboard Railway, klik New Project, isi nama */
    throw new Error('Railway Project creation via UI belum diimplementasikan. Gunakan Railway GraphQL API sebagai alternatif yang lebih stabil.');
  },
};
