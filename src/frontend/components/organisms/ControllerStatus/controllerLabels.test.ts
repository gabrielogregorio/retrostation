/* eslint-disable import/no-extraneous-dependencies */
import { describe, expect, it } from '@jest/globals';
import { controllerName, hintsFor } from './controllerLabels';

describe('controller labels', () => {
  it('uses the colored letters of the Xbox controller', () => {
    const hints = hintsFor('xbox');

    expect(hints.slice(0, 4).map((hint) => `${hint.key}:${hint.tone}`)).toEqual(['A:a', 'B:b', 'X:x', 'Y:y']);
    expect(hints.map((hint) => hint.label)).toEqual([
      'Selecionar',
      'Voltar',
      'Favoritos',
      'Opções',
      'Plataformas',
      'Buscar',
    ]);
  });

  it('keeps the same actions with the PlayStation symbols', () => {
    expect(hintsFor('playstation').map((hint) => hint.key)).toEqual(['✕', '◯', '□', '△', 'L1 R1', 'Options']);
  });

  it('shows the keys when there is no controller', () => {
    expect(hintsFor('keyboard')[0]).toEqual({ key: 'Enter', tone: 'neutral', label: 'Selecionar' });
    expect(hintsFor('generic')[1].key).toBe('2');
  });

  it('names the controller by its kind', () => {
    expect(controllerName('xbox')).toBe('Controle Xbox');
    expect(controllerName('playstation')).toBe('Controle PlayStation');
    expect(controllerName('generic')).toBe('Controle');
  });
});
