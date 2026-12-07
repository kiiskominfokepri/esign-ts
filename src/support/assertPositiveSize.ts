import { InvalidArgumentError } from '../errors/InvalidArgumentError.js';

export function assertPositiveSize(
  value: number,
  name: 'width' | 'height',
): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new InvalidArgumentError(`${name} must be a positive finite number`);
  }
}
