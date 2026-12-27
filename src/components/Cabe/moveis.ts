import { CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { sorteio } from './materiais.ts';
import { ESCALA, type Montagem, type Tinta, tinta, X, Z } from './montagem.ts';

const cilindro = (cima: number, baixo: number, altura: number, lados = 18) =>
  new CylinderGeometry(cima, baixo, altura, lados);

function vaso(o: Montagem, x: number, z: number, s: number, base = 0): void {
  o.forma(tinta.barro, cilindro(0.13 * s, 0.1 * s, 0.24 * s, 22), X(x), base + 0.12 * s, Z(z));
  for (let i = 0; i < 34; i++) {
    const giro = sorteio() * Math.PI * 2;
    const raio = (0.05 + sorteio() * 0.17) * s;
    const alto = (0.3 + sorteio() * 0.55) * s;
    o.forma(
      i % 3 ? tinta.folha : tinta.folhaClara,
      new SphereGeometry(0.12 * s, 8, 6),
      X(x) + Math.cos(giro) * raio,
      base + alto,
      Z(z) + Math.sin(giro) * raio,
      { ry: -giro, rz: 0.5 + sorteio() * 0.7, escala: [1, 0.1, 0.42] },
    );
  }
}

/** Pano sobre a cama: topo com dobras leves e as laterais caindo com pregas. */
function pano(o: Montagem, t: Tinta, x0: number, z0: number, x1: number, z1: number, topo: number, queda: number): void {
  const w = (x1 - x0) / ESCALA;
  const d = (z1 - z0) / ESCALA;
  const g = new PlaneGeometry(w + queda * 2, d + queda, 72, 56);
  const pos = g.getAttribute('position');
  const fase = 2.1; // igual nos dois panos: a manta acompanha as dobras do lençol
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getY(i) + queda / 2; // sobra só para o lado dos pés
    const foraX = Math.max(0, Math.abs(px) - w / 2);
    const foraZ = Math.max(0, pz - d / 2);
    const cai = Math.max(foraX, foraZ);
    const borda = Math.min(1, cai / 0.09);
    const mz = Z((z0 + z1) / 2) - pz;
    const dobra =
      Math.sin(px * 7 + mz * 4.6 + fase) * 0.008 +
      Math.sin(px * -4.2 + mz * 11 + fase * 2) * 0.006 +
      Math.pow(Math.abs(Math.sin(px * 2.3 - mz * 3.1 + fase)), 14) * 0.018;
    const prega = Math.sin((foraX > foraZ ? mz : px) * 24 + fase) * 0.014 * borda + 0.02 * borda;
    const lado = Math.sign(px);
    const x = foraX > 0 ? lado * (w / 2 + (foraX >= foraZ ? prega : 0)) : px;
    const z = foraZ > 0 ? d / 2 + (foraZ > foraX ? prega : 0) : pz;
    // Curva na quina, em vez de dobra seca.
    const y = cai > 0 ? -cai + 0.018 * (1 - borda) : dobra;
    pos.setXYZ(i, x, y, -z);
  }
  g.computeVertexNormals();
  o.forma(t, g, X((x0 + x1) / 2), topo, Z((z0 + z1) / 2));
}

/** Cortina com pregas, presa num varão. */
function cortina(o: Montagem, x0: number, x1: number, z: number, topo: number, pe: number): void {
  const w = (x1 - x0) / ESCALA;
  const g = new PlaneGeometry(w, topo - pe, 64, 10);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const [x, y] = [pos.getX(i), pos.getY(i)];
    const solto = 0.7 + 0.5 * (0.5 - y / (topo - pe));
    pos.setZ(i, (Math.sin((x / w) * Math.PI * 13) * 0.032 + Math.sin(x * 17) * 0.008) * solto);
  }
  g.computeVertexNormals();
  o.forma(tinta.linho, g, X((x0 + x1) / 2), (topo + pe) / 2, Z(z));
}

export function mobiliarQuarto(o: Montagem): void {
  o.entrar(0.01);
  o.caixa(tinta.tapete, 390, 323, 574, 465, 0.002, 0.014);
  o.caixa(tinta.madeira, 458, 366, 572, 526, 0.06, 0.2, { r: 0.03, contato: true });
  o.caixa(tinta.lencol, 461, 368, 569, 522, 0.26, 0.2, { r: 0.07 });
  o.caixa(tinta.madeira, 456, 518, 574, 526, 0, 1, { r: 0.02 });
  o.entrar(0.022);
  o.caixa(tinta.linho, 385, 293.5, 531, 295, 2.36, 0.018);
  cortina(o, 383, 414, 297, 2.36, 0.03);
  cortina(o, 504, 533, 297, 2.36, 0.03);

  o.entrar(0.03);
  // Os pés da cama ficam para a janela, então o pano entra virado.
  pano(o, tinta.lencol, 460, 400, 570, 500, 0.468, 0.12);
  pano(o, tinta.manta, 458, 365.5, 572, 432, 0.49, 0.2);
  o.caixa(tinta.linho, 459, 436, 571, 460, 0.455, 0.06, { r: 0.03 });
  for (const [a, b] of [[468, 505], [524, 561]] as const) {
    o.caixa(tinta.lencol, a - 4, 489, b + 4, 517, 0.46, 0.15, { r: 0.07, rx: -0.2 });
    o.caixa(tinta.manta, a + 2, 476, b - 2, 492, 0.46, 0.14, { r: 0.06, rx: -0.3 });
  }

  o.entrar(0.045);
  o.caixa(tinta.madeira, 331, 368, 373, 524, 0, 0.05, { contato: true });
  o.caixa(tinta.madeira, 331, 485, 450, 524, 0, 0.05, { contato: true });
  o.caixa(tinta.madeira, 331, 368, 334, 524, 0, 2.05);
  o.caixa(tinta.madeira, 331, 368, 373, 371, 0, 2.05);
  o.caixa(tinta.madeira, 447, 485, 450, 524, 0, 1);
  o.caixa(tinta.madeira, 331, 368, 373, 520, 1.98, 0.05);
  o.caixa(tinta.ouro, 351, 371, 353, 520, 1.86, 0.02);
  const roupas = [tinta.linho, tinta.manta, tinta.verde, tinta.barro, tinta.sofa, tinta.lencol];
  for (let i = 0; i < 17; i++) {
    const curta = (i % 3) * 0.12;
    o.caixa(roupas[i % 6]!, 340, 378 + i * 7, 366, 381.5 + i * 7, 0.85 + curta, 1 - curta, { r: 0.015 });
  }

  o.entrar(0.055);
  vaso(o, 360, 322, 1.25);
  o.contato([349, 311, 371, 333]);

  o.entrar(0.065);
  o.caixa(tinta.madeira, 527, 291, 660, 322, 0.32, 0.26, { r: 0.02, contato: true });
  o.caixa(tinta.preto, 560, 291, 618, 294, 0.8, 0.62);
}

export function mobiliarBanheiro(o: Montagem): void {
  o.entrar(0.018);
  o.caixa(tinta.laca, 215, 758, 240, 795, 0, 0.78, { r: 0.04, contato: true });
  o.caixa(tinta.laca, 238, 760, 273, 793, 0, 0.4, { r: 0.12, contato: true });
  o.caixa(tinta.marmore, 213, 806, 240, 881, 0.8, 0.04, { r: 0.012 });
  o.caixa(tinta.laca, 216, 848, 250, 878, 0.82, 0.1, { r: 0.03 });
  o.caixa(tinta.madeira, 213, 806, 238, 881, 0.42, 0.38, { contato: true });
  o.caixa(tinta.vidro, 213, 746, 318, 748, 0, 1.3);
}

export function mobiliarCozinha(o: Montagem): void {
  o.entrar(0.095);
  o.caixa(tinta.preto, 331, 540, 380, 765, 0, 0.09, { contato: true });
  o.caixa(tinta.preto, 331, 540, 528, 584, 0, 0.09, { contato: true });
  o.caixa(tinta.branco, 331, 536, 386, 765, 0.08, 0.76);
  o.caixa(tinta.branco, 331, 536, 528, 590, 0.08, 0.76);
  // Juntas das portas dos armários.
  for (const z of [634, 678, 722]) o.caixa(tinta.corte, 385.8, z, 386.4, z + 0.5, 0.1, 0.72);
  for (const x of [432, 474]) o.caixa(tinta.corte, x, 589.8, x + 0.5, 590.4, 0.1, 0.72);
  o.caixa(tinta.marmore, 330, 535, 388, 766, 0.84, 0.045, { r: 0.012 });
  o.caixa(tinta.marmore, 330, 535, 529, 592, 0.84, 0.045, { r: 0.012 });
  o.caixa(tinta.marmore, 330, 535, 332, 766, 0.88, 0.22);
  // Tanque e cuba: aro de inox e fundo escuro.
  for (const [a, b, c, d] of [[422, 543, 467, 582], [348, 636, 372, 674]] as const) {
    o.caixa(tinta.inox, a, b, c, d, 0.874, 0.016, { r: 0.006 });
    o.caixa(tinta.corte, a + 3, b + 3, c - 3, d - 3, 0.884, 0.0075);
  }
  o.caixa(tinta.preto, 341, 688, 377, 740, 0.884, 0.012, { r: 0.005 });
  for (const [a, b] of [[351, 702], [366, 702], [351, 725], [366, 725]] as const) {
    o.forma(tinta.inox, new TorusGeometry(0.055, 0.005, 6, 26), X(a), 0.9, Z(b), { rx: Math.PI / 2 });
  }
  for (let i = 0; i < 4; i++) o.caixa(tinta.ouro, 387, 600 + i * 42, 388.4, 622 + i * 42, 0.7, 0.02);
  o.forma(tinta.ouro, cilindro(0.013, 0.013, 0.3, 12), X(343), 1.03, Z(655));
  o.caixa(tinta.ouro, 343, 653.6, 358, 656.4, 1.17, 0.022, { r: 0.008 });

  o.entrar(0.11);
  o.caixa(tinta.laca, 474, 543, 526, 588, 0, 0.835, { r: 0.02, contato: true });
  o.forma(tinta.preto, cilindro(0.17, 0.17, 0.02, 32), X(500), 0.45, Z(589), { rx: Math.PI / 2 });
  o.forma(tinta.inox, new TorusGeometry(0.175, 0.012, 8, 32), X(500), 0.45, Z(589.6));
  o.caixa(tinta.inox, 334, 769, 381, 814, 0, 1.72, { r: 0.03, contato: true });
  o.caixa(tinta.preto, 381, 772, 381.8, 812, 1.12, 0.012);
  o.caixa(tinta.preto, 381.4, 775, 383, 777, 1.22, 0.34);
  o.caixa(tinta.preto, 381.4, 775, 383, 777, 0.66, 0.34);

  o.entrar(0.125);
  o.forma(tinta.verde, cilindro(0.05, 0.04, 0.1), X(358), 0.935, Z(612));
  o.forma(tinta.linho, cilindro(0.09, 0.09, 0.012, 26), X(360), 0.892, Z(588));
  o.forma(tinta.barro, new SphereGeometry(0.03, 10, 8), X(357), 0.915, Z(586), { escala: [1.3, 0.7, 0.9] });
  o.forma(tinta.inox, cilindro(0.05, 0.072, 0.19, 22), X(366), 0.995, Z(725));
  o.forma(tinta.preto, new SphereGeometry(0.016, 10, 8), X(366), 1.1, Z(725));
  o.forma(tinta.preto, new TorusGeometry(0.05, 0.008, 6, 14, Math.PI), X(366) + 0.06, 1, Z(725), { rz: -Math.PI / 2 });

  o.entrar(0.135);
  vaso(o, 351, 561, 0.5, 0.885);
}

/** Devolve o grupo do notebook: ele sai de cena quando o trabalho acaba. */
export function mobiliarSala(o: Montagem): { notebook: number } {
  o.entrar(0.235);
  o.caixa(tinta.madeira, 503, 736, 660, 764, 0.98, 0.05, { r: 0.012 });
  o.caixa(tinta.madeira, 505, 738, 509, 762, 0, 0.98, { contato: true });
  for (const x of [552, 625]) {
    o.forma(tinta.verde, cilindro(0.2, 0.18, 0.07, 32), X(x), 0.72, Z(716));
    o.forma(tinta.verde, new TorusGeometry(0.19, 0.028, 10, 28, Math.PI), X(x), 0.88, Z(716), { rx: -Math.PI / 2 });
    for (const [a, c] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]] as const) {
      o.forma(tinta.preto, cilindro(0.013, 0.016, 0.7, 10), X(x) + a, 0.35, Z(716) + c);
    }
    o.forma(tinta.preto, new TorusGeometry(0.19, 0.009, 6, 28), X(x), 0.24, Z(716), { rx: Math.PI / 2 });
    o.contato([x - 10, 706, x + 10, 726]);
  }

  const notebook = o.entrar(0.255);
  o.caixa(tinta.inox, 538, 741, 566, 759, 1.032, 0.014, { r: 0.005 });
  o.caixa(tinta.preto, 541, 743, 563, 752, 1.046, 0.002);
  o.caixa(tinta.preto, 538, 759, 566, 760, 1.035, 0.2, { rx: 0.28 });
  o.caixa(tinta.tela, 539.5, 758.2, 564.5, 758.8, 1.05, 0.17, { rx: 0.28 });
  o.forma(tinta.laca, cilindro(0.04, 0.033, 0.09, 18), X(582), 1.075, Z(750));

  o.entrar(0.37);
  o.caixa(tinta.tapete, 497, 764, 658, 878, 0.002, 0.014);
  o.caixa(tinta.sofa, 512, 768, 657, 784, 0.1, 0.68, { r: 0.07, contato: true });
  o.caixa(tinta.sofa, 512, 782, 584, 820, 0.1, 0.32, { r: 0.08, contato: true });
  o.caixa(tinta.sofa, 585, 782, 657, 845, 0.1, 0.32, { r: 0.08, contato: true });
  o.caixa(tinta.sofa, 512, 768, 524, 820, 0.1, 0.48, { r: 0.06 });
  o.caixa(tinta.sofa, 648, 768, 658, 845, 0.1, 0.48, { r: 0.05 });
  for (const [a, b] of [[514, 770], [652, 770], [516, 814], [652, 840]] as const) {
    o.caixa(tinta.madeira, a, b, a + 4, b + 4, 0, 0.12);
  }
  o.caixa(tinta.verde, 527, 783, 556, 794, 0.42, 0.3, { r: 0.07, rx: -0.25 });
  o.caixa(tinta.barro, 615, 783, 642, 794, 0.42, 0.28, { r: 0.07, rx: -0.25 });

  o.entrar(0.385);
  o.caixa(tinta.madeira, 496, 879, 660, 911, 0.2, 0.26, { r: 0.02, contato: true });
  o.caixa(tinta.preto, 548, 905, 620, 908, 0.52, 0.5);

  // Compras na porta.
  o.entrar(0.4);
  o.caixa(tinta.barro, 392, 868, 414, 882, 0, 0.34, { r: 0.01, contato: true });
  o.caixa(tinta.linho, 396, 850, 416, 864, 0, 0.3, { r: 0.01, contato: true });
  for (let i = 0; i < 5; i++) {
    o.forma(tinta.folha, new SphereGeometry(0.05, 9, 7), X(396 + i * 3.4), 0.36 + (i % 2) * 0.05, Z(875));
  }

  // Taças e tábua para os amigos.
  o.entrar(0.52);
  for (const [a, b] of [[600, 748], [618, 752], [640, 744]] as const) {
    o.forma(tinta.vinho, cilindro(0.034, 0.02, 0.07), X(a), 1.145, Z(b));
    o.forma(tinta.vidro, cilindro(0.005, 0.005, 0.08, 8), X(a), 1.07, Z(b));
    o.forma(tinta.vidro, cilindro(0.03, 0.03, 0.004), X(a), 1.034, Z(b));
  }
  o.caixa(tinta.madeira, 570, 742, 594, 757, 1.03, 0.02, { r: 0.008 });
  for (let i = 0; i < 7; i++) {
    const cor = i % 2 ? tinta.barro : tinta.ouro;
    o.forma(cor, new SphereGeometry(0.018, 10, 8), X(574 + i * 2.8), 1.065, Z(746 + (i % 3) * 3));
  }
  return { notebook };
}
