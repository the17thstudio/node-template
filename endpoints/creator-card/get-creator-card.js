const { createHandler } = require('@app-core/server');
const getCreatorCard = require('@app/services/creator-card/get-creator-card');
const creatorCard = require('@app/middlewares/creator-card');

module.exports = createHandler({
  path: '/creator-cards/:slug',
  method: 'get',
  middlewares: [creatorCard],

  async handler(rc, helpers) {
    const payload = {
      ...rc.params,
      ...rc.query,
    };

    const response = await getCreatorCard(payload);

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: 'Retrieved creator card successfully',
      data: response,
    };
  },
});
