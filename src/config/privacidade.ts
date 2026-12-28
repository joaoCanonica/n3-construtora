import { bloqueante } from './campo.ts';

export const ATUALIZADA_EM = '2026-12-28';

export const privacidade = {
  guarda: bloqueante<string>(
    null,
    'A N3 precisa dizer por quanto tempo guarda o cadastro do corretor. Sugestão: enquanto durar a parceria ou até a pessoa pedir para apagar',
  ),
};
