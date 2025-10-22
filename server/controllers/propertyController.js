const properties = [];
let nextId = 1;

const normalizeString = (value) => (typeof value === 'string' ? value.trim() : '');

const parsePrice = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
};

const validatePropertyPayload = ({ title, address, price }, { isPartial = false } = {}) => {
  const errors = [];

  if (!isPartial || title !== undefined) {
    const normalizedTitle = normalizeString(title ?? '');
    if (!normalizedTitle) {
      errors.push('title is required');
    }
  }

  if (!isPartial || address !== undefined) {
    const normalizedAddress = normalizeString(address ?? '');
    if (!normalizedAddress) {
      errors.push('address is required');
    }
  }

  if (!isPartial || price !== undefined) {
    const normalizedPrice = parsePrice(price);
    if (normalizedPrice === null) {
      errors.push('price must be a number');
    } else if (normalizedPrice <= 0) {
      errors.push('price must be a positive number');
    }
  }

  return errors;
};

exports.createProperty = (req, res) => {
  const { title, description, address, price, status } = req.body || {};
  const errors = validatePropertyPayload({ title, address, price });

  if (errors.length) {
    return res.status(400).json({ errors });
  }

  const priceValue = parsePrice(price);
  const now = new Date().toISOString();
  const property = {
    id: String(nextId++),
    title: normalizeString(title),
    description: description ? normalizeString(description) : '',
    address: normalizeString(address),
    price: priceValue,
    status: status ? normalizeString(status).toLowerCase() : 'available',
    createdAt: now,
    updatedAt: now,
  };

  properties.push(property);
  return res.status(201).json(property);
};

exports.getProperties = (req, res) => {
  const { status, limit, offset } = req.query || {};
  let result = properties;

  if (status) {
    const normalizedStatus = normalizeString(status).toLowerCase();
    result = result.filter((property) => property.status.toLowerCase() === normalizedStatus);
  }

  let sliced = result;
  const offsetValue = Number.parseInt(offset, 10);
  if (!Number.isNaN(offsetValue) && offsetValue > 0) {
    sliced = sliced.slice(offsetValue);
  }

  const limitValue = Number.parseInt(limit, 10);
  if (!Number.isNaN(limitValue) && limitValue >= 0) {
    sliced = sliced.slice(0, limitValue);
  }

  return res.json(sliced);
};

exports.getPropertyById = (req, res) => {
  const property = properties.find((item) => item.id === req.params.id);

  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  return res.json(property);
};

exports.updateProperty = (req, res) => {
  const property = properties.find((item) => item.id === req.params.id);

  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ errors: ['request body is required'] });
  }

  const { title, description, address, price, status } = req.body;
  const errors = validatePropertyPayload({ title, address, price }, { isPartial: true });

  if (errors.length) {
    return res.status(400).json({ errors });
  }

  if (title !== undefined) {
    property.title = normalizeString(title);
  }

  if (description !== undefined) {
    property.description = description ? normalizeString(description) : '';
  }

  if (address !== undefined) {
    property.address = normalizeString(address);
  }

  if (price !== undefined) {
    property.price = parsePrice(price);
  }

  if (status !== undefined) {
    property.status = status ? normalizeString(status).toLowerCase() : property.status;
  }

  property.updatedAt = new Date().toISOString();

  return res.json(property);
};

exports.deleteProperty = (req, res) => {
  const propertyIndex = properties.findIndex((item) => item.id === req.params.id);

  if (propertyIndex === -1) {
    return res.status(404).json({ error: 'Property not found' });
  }

  properties.splice(propertyIndex, 1);
  return res.json({ message: 'Property deleted successfully' });
};
