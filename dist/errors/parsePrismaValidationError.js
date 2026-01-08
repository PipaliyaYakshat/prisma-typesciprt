"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const parsePrismaValidationError = (errorMessage) => {
    const missingFieldsRegex = /Argument `(.+?)` is missing\./g;
    const invalidValueRegex = /Argument `(.+?)`: Invalid value provided\. Expected (.+), provided (.+)\./g;
    const missingFields = [];
    const invalidValues = [];
    let match;
    while ((match = missingFieldsRegex.exec(errorMessage)) !== null) {
        missingFields.push(match[1]);
    }
    while ((match = invalidValueRegex.exec(errorMessage)) !== null) {
        const [_, field, expectedType, providedValue] = match;
        invalidValues.push(`${field}: Expected ${expectedType}, provided ${providedValue}`);
    }
    const missingFieldsMessage = missingFields.length > 0
        ? `Missing fields: ${missingFields.join(', ')}`
        : '';
    const invalidValuesMessage = invalidValues.length > 0
        ? `Invalid values: ${invalidValues.join('; ')}`
        : '';
    const separator = missingFieldsMessage && invalidValuesMessage ? '; ' : '';
    return (`${missingFieldsMessage}${separator}${invalidValuesMessage}` ||
        'Unknown Prisma validation error');
};
exports.default = parsePrismaValidationError;
