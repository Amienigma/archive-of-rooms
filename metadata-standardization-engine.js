/**
 * MetadataStandardizationEngine
 * Standardizes and validates metadata across Archive of Rooms entries.
 * Supports schema mapping, normalization, and enrichment.
 */

class MetadataStandardizationEngine {
  constructor() {
    this.schemas = {
      room: {
        required: ['id', 'title', 'created'],
        optional: ['description', 'tags', 'location', 'author', 'period'],
        types: { id: 'string', title: 'string', created: 'date' }
      },
      artifact: {
        required: ['id', 'type', 'date'],
        optional: ['description', 'condition', 'provenance']
      }
    };
  }

  standardize(metadata, schemaName = 'room') {
    const schema = this.schemas[schemaName];
    if (!schema) throw new Error(`Unknown schema: ${schemaName}`);
    const standardized = {};
    for (const field of schema.required) {
      if (metadata[field] === undefined) {
        standardized[field] = this.getDefault(field);
      } else {
        standardized[field] = this.normalizeValue(metadata[field], field);
      }
    }
    for (const field of schema.optional || []) {
      if (metadata[field] !== undefined) {
        standardized[field] = this.normalizeValue(metadata[field], field);
      }
    }
    standardized._standardizedAt = Date.now();
    standardized._schema = schemaName;
    return standardized;
  }

  normalizeValue(value, field) {
    if (field.includes('date') || field === 'created') {
      return this.normalizeDate(value);
    }
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) return value.map(v => String(v).trim());
    return value;
  }

  normalizeDate(date) {
    if (date instanceof Date) return date.toISOString();
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
  }

  getDefault(field) {
    if (field === 'id') return `gen-${Date.now()}`;
    if (field.includes('date') || field === 'created') return new Date().toISOString();
    return '';
  }

  validate(metadata, schemaName = 'room') {
    const schema = this.schemas[schemaName];
    const errors = [];
    for (const field of schema.required) {
      if (!metadata[field]) errors.push(`Missing required field: ${field}`);
    }
    return { valid: errors.length === 0, errors };
  }

  mapSchema(fromSchema, toSchema, metadata) {
    // Simple field mapping; extend as needed
    const mapped = { ...metadata };
    if (fromSchema === 'artifact' && toSchema === 'room') {
      mapped.title = metadata.description || metadata.id;
      mapped.created = metadata.date;
    }
    return this.standardize(mapped, toSchema);
  }

  enrich(metadata, externalData) {
    return { ...metadata, ...externalData, _enriched: true };
  }

  batchStandardize(items, schemaName) {
    return items.map(item => this.standardize(item, schemaName));
  }

  getSchemas() {
    return Object.keys(this.schemas);
  }

  addCustomSchema(name, schema) {
    this.schemas[name] = schema;
  }
}

module.exports = MetadataStandardizationEngine;
