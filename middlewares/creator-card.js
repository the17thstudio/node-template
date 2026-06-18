const { createHandler } = require('@app-core/server');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');

module.exports = createHandler({
  path: '/creator-cards',
  async handler(rc) {
    // Check if endpoint requires validation
    if (rc.props?.requiresValidation) {
      const contentType = rc.headers['content-type'];

      if (!contentType || !contentType.includes('application/json')) {
        throwAppError('Content-Type must be application/json', ERROR_CODE.INVLDREQ);
      }
    }

    // Pass through without augments
    return {};
  },
});
