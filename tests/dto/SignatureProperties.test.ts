import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SignatureProperties } from '../../src/dto/SignatureProperties.js';
import { InvalidArgumentError } from '../../src/errors/InvalidArgumentError.js';

describe('SignatureProperties tag mode', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'esign-props-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('builds tag payload with size and never includes page coordinates', () => {
    const payload = SignatureProperties.visibleWithTag('TTE-P1-431')
      .withSize(200, 100)
      .withReason('Menyetujui Perjanjian Kinerja')
      .withLocation('Tanjungpinang')
      .toArray();

    expect(payload).toEqual({
      tampilan: 'VISIBLE',
      tag_koordinat: 'TTE-P1-431',
      width: 200,
      height: 100,
      location: 'Tanjungpinang',
      reason: 'Menyetujui Perjanjian Kinerja',
    });
    expect(payload).not.toHaveProperty('page');
    expect(payload).not.toHaveProperty('originX');
    expect(payload).not.toHaveProperty('originY');
  });

  it('rejects a tag payload without size', () => {
    expect(() =>
      SignatureProperties.visibleWithTag('TTE-P1-431').toArray(),
    ).toThrow(InvalidArgumentError);
  });

  it.each([
    ['zero width', 0, 100],
    ['negative width', -1, 100],
    ['NaN width', Number.NaN, 100],
    ['infinite width', Number.POSITIVE_INFINITY, 100],
    ['zero height', 200, 0],
    ['negative height', 200, -1],
    ['NaN height', 200, Number.NaN],
    ['non-number width', '200' as unknown as number, 100],
  ])('rejects %s', (_name, width, height) => {
    expect(() =>
      SignatureProperties.visibleWithTag('TTE-P1-431').withSize(width, height),
    ).toThrow(InvalidArgumentError);
  });

  it('passes base64 through unchanged', () => {
    const imageBase64 = Buffer.from('PNGDATA').toString('base64');
    const payload = SignatureProperties.visibleWithTag(
      'TTE-P1-431',
      imageBase64,
      false,
    )
      .withSize(200, 100)
      .toArray();

    expect(payload.imageBase64).toBe(imageBase64);
  });

  it('converts an image path to base64', () => {
    const imagePath = join(tempDir, 'ttd.png');
    writeFileSync(imagePath, 'PNGDATA');

    const payload = SignatureProperties.visibleWithTag('TTE-P1-431', imagePath)
      .withSize(200, 100)
      .toArray();

    expect(payload.imageBase64).toBe(Buffer.from('PNGDATA').toString('base64'));
  });

  it('rejects combining tag coordinates with page coordinates', () => {
    const imagePath = join(tempDir, 'ttd.png');
    writeFileSync(imagePath, 'PNGDATA');

    const props = SignatureProperties.visible(imagePath, 1, 10, 20, 30, 40);
    expect(() => props.withTagKoordinat('TTE-P1-431')).toThrow(
      InvalidArgumentError,
    );
  });

  it('keeps coordinate mode payload unchanged', () => {
    const imagePath = join(tempDir, 'ttd.png');
    writeFileSync(imagePath, 'PNGDATA');

    const payload = SignatureProperties.visible(imagePath, 2, 11, 22, 100, 50)
      .withReason('Approve')
      .toArray();

    expect(payload).toMatchObject({
      tampilan: 'VISIBLE',
      imageBase64: Buffer.from('PNGDATA').toString('base64'),
      page: 2,
      originX: 11,
      originY: 22,
      width: 100,
      height: 50,
      reason: 'Approve',
    });
    expect(payload).not.toHaveProperty('tag_koordinat');
  });

  it('keeps invisible payload unchanged', () => {
    expect(
      SignatureProperties.invisible('Persetujuan', 'Jakarta').toArray(),
    ).toEqual({
      tampilan: 'INVISIBLE',
      location: 'Jakarta',
      reason: 'Persetujuan',
    });
  });
});
