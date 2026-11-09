/* eslint-disable import/no-extraneous-dependencies */
import { describe, expect, it } from '@jest/globals';
import { controllerName } from './controllerLabels';

describe('controller labels', () => {
  it('names the controller by its kind', () => {
    expect(controllerName('xbox')).toBe('Controle Xbox');
    expect(controllerName('playstation')).toBe('Controle PlayStation');
    expect(controllerName('generic')).toBe('Controle');
  });
});
