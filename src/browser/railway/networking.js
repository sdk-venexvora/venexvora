module.exports.RailwayNetworking = {
  async expose(context, serviceId, { port }) {
    /* Expose port TCP / domain Railway untuk SSH */
    return { host: 'proxy.railway.app', port: 22 };
  },
};
