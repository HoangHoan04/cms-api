import { Type } from 'class-transformer';
import {
  IsOptional,
  IsNumber as libIsNumber,
  IsPhoneNumber as libIsPhoneNumber,
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { CountryCode } from 'libphonenumber-js';

export interface IValidationOptions extends ValidationOptions {
  required?: boolean;
}

export function IsPhoneNumber(
  region: CountryCode,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return function (target: Object, propertyKey: string | symbol) {
    Type((t) => String)(target, propertyKey as string);
    libIsPhoneNumber(region, validationOptions)(target, propertyKey as string);
  };
}

export function IsNumber(
  validationOptions?: IValidationOptions,
): PropertyDecorator {
  return function (target: Object, propertyKey: string | symbol) {
    let required = false;
    if (validationOptions && validationOptions.required) {
      required = validationOptions.required;
    }
    if (!required) {
      IsOptional({
        each: true,
      })(target, propertyKey as string);
    }
    Type((t) => Number)(target, propertyKey as string);
    libIsNumber({ allowNaN: false }, validationOptions)(
      target,
      propertyKey as string,
    );
  };
}

export function IsLongerThan(
  property: string,
  validationOptions: ValidationOptions = {},
) {
  return function (object: Object, propertyName: string | symbol) {
    if (!validationOptions.message) {
      Object.assign(validationOptions, {
        message: `${String(propertyName)} must be longer than `,
      });
    }
    registerDecorator({
      name: 'isLongerThan',
      target: object.constructor,
      propertyName: propertyName as string,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints;
          const relatedValue = (args.object as any)[relatedPropertyName];
          return (
            typeof value === 'string' &&
            typeof relatedValue === 'string' &&
            value.length > relatedValue.length
          );
        },
      },
    });
  };
}
