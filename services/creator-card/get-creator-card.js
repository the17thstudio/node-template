const validator = require('@app-core/validator');
const CreatorCard = require('@app/repository/creator-card/creator-card');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { CreatorCardMessages } = require('@app/messages');
const { appLogger } = require('@app-core/logger');

const spec = `root {
  slug string<trim|lengthBetween:5,50>
  access_code? string<trim|length:6>
}`;

const parsedSpec = validator.parse(spec);

async function getCreatorCard(serviceData, options = {}) {
  const data = validator.validate(serviceData, parsedSpec);

  appLogger.info(
    {
      slug: data.slug,
    },
    'get-creator-card'
  );

  let result;

  try {
    const creatorCard = await CreatorCard.findOne({ query: { slug: data.slug } });

    if (!creatorCard) {
      throwAppError(CreatorCardMessages.CREATOR_CARD_NOT_FOUND, ERROR_CODE.NOTFOUND, {
        details: {
          code: 'NF01',
        },
      });
    }

    if (creatorCard.status === 'draft') {
      throwAppError(CreatorCardMessages.CREATOR_CARD_IS_DRAFT, ERROR_CODE.NOTFOUND, {
        details: {
          code: 'NF02',
        },
      });
    }

    if (creatorCard.access_type === 'private' && !data.access_code) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED, ERROR_CODE.PERMERR, {
        details: {
          code: 'AC03',
        },
      });
    }

    if (creatorCard.access_type === 'private' && data.access_code !== creatorCard.access_code) {
      throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, ERROR_CODE.PERMERR, {
        details: {
          code: 'AC04',
        },
      });
    }

    appLogger.info(
      {
        creator_card_id: creatorCard._id,
      },
      'creator-card-retrieved'
    );

    result = {
      id: creatorCard._id,
      service_rates: creatorCard.service_rates,
      links: creatorCard.links,
      description: creatorCard.description,
      slug: creatorCard.slug,
      status: creatorCard.status,
      title: creatorCard.title,
      creator_reference: creatorCard.creator_reference,
      access_type: creatorCard.access_type,
      created: creatorCard.created,
      updated: creatorCard.updated,
      deleted: creatorCard.deleted,
    };

    return result;
  } catch (error) {
    appLogger.errorX(error, 'get-creator-card-error');
    throw error;
  }
}

module.exports = getCreatorCard;
