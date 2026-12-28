import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { publico } from '../src/config/campo.ts';
import { historia, porTrasDaParede } from '../src/config/home.ts';
import { midia } from '../src/lib/midia.ts';

describe('home', () => {
  it('os três fatos têm texto confirmado e só foto liberada', () => {
    expect(porTrasDaParede).toHaveLength(3);
    for (const f of porTrasDaParede) {
      expect(publico(f.texto)).toBeTruthy();
      if (f.foto) expect(midia(f.foto.arquivo).alt).toBeTruthy();
    }
  });

  it('a história está em ordem e só com texto confirmado', () => {
    const anos = historia.map((h) => h.ano);
    expect(anos).toEqual([...anos].sort());
    for (const h of historia) expect(publico(h.texto)).toBeTruthy();
  });

  it('nenhum texto usa expressão proibida', () => {
    const proibido = /garantid|excelência|sonho|40% ao ano|70 mil|100 mil|patrimônio que conta|AggregateRating/i;
    for (const a of globSync('src/{pages,components,config,layouts,lib}/**/*.{astro,ts,md}')) {
      expect(readFileSync(a, 'utf8'), a).not.toMatch(proibido);
    }
  });
});
