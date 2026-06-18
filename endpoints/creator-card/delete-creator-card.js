const { createHandler } = require('@app-core/server');
const deleteCreatorCard = require('@app/services/creator-card/delete-creator-card');
const creatorCard = require('@app/middlewares/creator-card');

module.exports = createHandler({
  path: '/creator-cards/:slug',
  method: 'delete',
  middlewares: [creatorCard],

  async handler(rc, helpers) {
    const payload = {
      ...rc.params,
      ...rc.body,
    };

    const response = await deleteCreatorCard(payload);

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: 'Creator card deleted successfully',
      data: response,
    };
  },
});
