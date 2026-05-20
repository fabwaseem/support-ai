import {
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator';

const HOSTNAME_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function IsHostname(options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isHostname',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate(value: unknown) {
          if (typeof value !== 'string') return false;
          return HOSTNAME_RE.test(value) && value.length <= 253;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be a valid hostname (e.g. example.com)`;
        },
      },
    });
  };
}
