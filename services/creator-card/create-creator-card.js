const validator = require('@app-core/validator');
const CreatorCard = require('@app/repository/creator-card/creator-card');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { CreatorCardMessages } = require('@app/messages');
const { randomBytes } = require('@app-core/randomness');
const { appLogger } = require('@app-core/logger');

const spec = `root {
  title string<trim|lengthBetween:3,100>
  description? string<trim|maxLength:500>
  slug? string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>
  links[]? {
    title string<trim|lengthBetween:1,100>
    url string
  }
  service_rates? {
    currency string(NGN|USD|GBP|GHS)
    rates[] {
      name string<trim|lengthBetween:3,100>
      description string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<trim|length:6>
}`;

const parsedSpec = validator.parse(spec);

function generateSlug(title) {
  const allowed = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_';

  let slug = '';

  title
    .trim()
    .split('')
    .forEach((char) => {
      const isWhitespace = char === ' ' || char === '\t' || char === '\n' || char === '\r';

      if (isWhitespace) {
        if (slug.length > 0 && !slug.endsWith('-')) {
          slug += '-';
        }
      } else if (allowed.includes(char)) {
        slug += char.toLowerCase();
      }
    });

  while (slug.endsWith('-')) {
    slug = slug.slice(0, -1);
  }

  return slug;
}

function serializeCreatorCard(card) {
  return {
    id: card._id,
    service_rates: card.service_rates,
    links: card.links,
    description: card.description,
    slug: card.slug,
    status: card.status,
    title: card.title,
    creator_reference: card.creator_reference,
    access_type: card.access_type,
    access_code: card.access_code,
    created: card.created,
    updated: card.updated,
    deleted: card.deleted,
  };
}

async function createCreatorCard(serviceData) {
  const data = validator.validate(serviceData, parsedSpec);
  appLogger.info(
    {
      creator_reference: serviceData.creator_reference,
    },
    'create-creator-card'
  );

  try {
    const accessType = data.access_type || 'public';

    if (accessType === 'private' && !data.access_code) {
      throwAppError(CreatorCardMessages.MISSING_ACCESS_CODE, ERROR_CODE.VALIDATIONERR, {
        details: { code: 'AC01' },
      });
    }

    if (accessType !== 'private' && data.access_code) {
      throwAppError(CreatorCardMessages.ACCESS_CODE_NOT_REQUIRED, ERROR_CODE.VALIDATIONERR, {
        details: { code: 'AC05' },
      });
    }

    data.access_type = accessType;

    if (!data.slug) {
      const baseSlug = generateSlug(data.title);

      let slug = baseSlug.length < 5 ? `${baseSlug}-${randomBytes(6)}` : baseSlug;

      const existingSlug = await CreatorCard.findOne({
        query: { slug },
      });

      if (existingSlug) {
        slug = `${baseSlug}-${randomBytes(6)}`;
      }

      data.slug = slug;
    } else {
      const existingCreatorCard = await CreatorCard.findOne({
        query: { slug: data.slug },
      });

      if (existingCreatorCard) {
        throwAppError(CreatorCardMessages.SLUG_ALREADY_EXISTS, ERROR_CODE.VALIDATIONERR, {
          details: { code: 'SL02' },
        });
      }
    }

    const now = Date.now();

    const creatorCardData = {
      ...data,
      description: data.description ?? null,
      links: data.links ?? [],
      service_rates: data.service_rates ?? null,
      access_code: accessType === 'private' ? data.access_code : null,
      created: now,
      updated: now,
      deleted: 0,
    };

    const creatorCard = await CreatorCard.create(creatorCardData);

    appLogger.info(
      {
        creator_card_id: creatorCard._id,
      },
      'creator-card-created'
    );

    return serializeCreatorCard(creatorCard);
  } catch (error) {
    appLogger.errorX(error, 'create-creator-card-error');
    throw error;
  }
}

module.exports = createCreatorCard;
