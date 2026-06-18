const validator = require('@app-core/validator');
const CreatorCard = require('@app/repository/creator-card/creator-card');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { CreatorCardMessages } = require('@app/messages');
const { appLogger } = require('@app-core/logger');

const spec = `root {
  slug string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>

}`;

const parsedSpec = validator.parse(spec);

async function deleteCreatorCard(serviceData) {
  const data = validator.validate(serviceData, parsedSpec);
  appLogger.info(
    {
      creator_reference: data.creator_reference,
      slug: data.slug,
    },
    'delete-creator-card'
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

    await CreatorCard.deleteOne({
      query: { slug: data.slug, creator_reference: data.creator_reference },
    });

    appLogger.info(
      {
        creator_card_id: creatorCard._id,
      },
      'creator-card-deleted'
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
    appLogger.errorX(error, 'delete-creator-card-error');
    throw error;
  }
}

module.exports = deleteCreatorCard;
