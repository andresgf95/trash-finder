import { createObjectSchema } from '@validations/object';

describe('create object validation', () => {
  const requiredBody = {
    title: 'Mesa de madera',
    description: 'En buen estado',
    location: { description: 'Centro de A Coruña' },
  };

  it('accepts a descriptive location without exposing coordinates', () => {
    const parsed = createObjectSchema.parse({ body: requiredBody });

    expect(parsed.body.location).toEqual({ description: 'Centro de A Coruña' });
  });

  it('accepts explicitly empty coordinates from the publishing form', () => {
    const parsed = createObjectSchema.parse({
      body: {
        ...requiredBody,
        location: { description: 'Centro de A Coruña', latitude: null, longitude: null },
      },
    });

    expect(parsed.body.location.latitude).toBeNull();
    expect(parsed.body.location.longitude).toBeNull();
  });

  it('requires latitude and longitude to be supplied together', () => {
    expect(() =>
      createObjectSchema.parse({
        body: {
          ...requiredBody,
          location: { description: 'Centro de A Coruña', latitude: 43.36 },
        },
      })
    ).toThrow();
  });

  it('requires a company and category for business excesses', () => {
    expect(() =>
      createObjectSchema.parse({
        body: { ...requiredBody, type: 'business_excess' },
      })
    ).toThrow();
  });
});
