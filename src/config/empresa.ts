import { aviso, confirmado } from './campo.ts';

const PERFIL_GOOGLE = 'Perfil da N3 no Google, lido em 27/12/2026';
const CADASTRO = 'Cadastro do CNPJ (Jusbrasil), lido em 27/12/2026';

export type Telefone = { e164: string; exibicao: string };

export const empresa = {
  nome: 'N3 Construtora',
  razaoSocial: confirmado('N3 Construtora e Incorporadora Ltda', CADASTRO),
  cnpj: confirmado('26.501.249/0001-74', CADASTRO),
  // O CNPJ é de 2016. Escrever sempre "construindo desde 2010", nunca "fundada em 2010".
  construindoDesde: confirmado(2010, 'História contada pela N3 no Instagram, dezembro de 2026'),
  endereco: confirmado(
    {
      rua: 'Rua Geraldo Rebelo',
      numero: '1450',
      bairro: 'Universitário',
      cidade: 'Tijucas',
      uf: 'SC',
      cep: '88201-570',
    },
    PERFIL_GOOGLE,
  ),
  whatsapp: confirmado<Telefone>(
    { e164: '5547988306000', exibicao: '(47) 98830-6000' },
    'Google e Linktree da N3, lidos em 27/12/2026',
  ),
  email: confirmado('comercial.n3construtora@gmail.com', 'Linktree da N3, lido em 27/12/2026'),
  horario: confirmado('Segunda a sexta, das 9h às 17h30', PERFIL_GOOGLE),
  /** O mesmo horário, no formato que o Google lê. */
  expediente: confirmado(
    { dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '09:00', fecha: '17:30' },
    PERFIL_GOOGLE,
  ),
  instagram: confirmado('https://www.instagram.com/n3construtora/', 'Perfil @n3construtora'),
  notaGoogle: confirmado({ nota: 5.0, avaliacoes: 82, lidaEm: '2026-12-27' }, PERFIL_GOOGLE),

  // Busca pelo nome: não depende de um código interno do Google, que pode mudar.
  googleMaps: confirmado(
    'https://www.google.com/maps/search/?api=1&query=N3+Construtora+Tijucas+SC',
    'Busca do Google Maps pelo nome da empresa',
  ),

  telefoneAntigo: aviso<Telefone>(
    { e164: '5547999676467', exibicao: '(47) 99967-6467' },
    'Só aparece no cadastro do CNPJ. A N3 precisa dizer se ainda vale',
  ),
  origemNomeAmanda: aviso<string>(null, 'Explicar o nome do Residencial Amanda Luiza depende do aval da N3'),
  espanhol: aviso<boolean>(null, 'Versão em espanhol fica para a fase 2. A N3 precisa aprovar'),
  dominio: aviso<string>(null, 'Endereço do site ainda não definido. Até lá, o Google recebe o endereço da Vercel'),
};
