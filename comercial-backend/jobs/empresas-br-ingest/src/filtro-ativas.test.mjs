import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ehSituacaoAtiva,
  montarCnpj,
  montarRegistroCurated,
  parsearLinhaCsv,
} from './filtro-ativas.mjs';

describe('ehSituacaoAtiva', () => {
  it('aceita 02', () => {
    assert.equal(ehSituacaoAtiva('02'), true);
    assert.equal(ehSituacaoAtiva('2'), true);
  });

  it('rejeita inativas', () => {
    for (const s of ['01', '03', '04', '08', '99', '']) {
      assert.equal(ehSituacaoAtiva(s), false, s);
    }
  });
});

describe('montarCnpj', () => {
  it('monta 14 dígitos', () => {
    assert.equal(montarCnpj('123', '1', '9'), '00000123000109');
  });
});

describe('parsearLinhaCsv', () => {
  it('respeita aspas', () => {
    assert.deepEqual(parsearLinhaCsv('"a;b";c'), ['a;b', 'c']);
  });
});

describe('montarRegistroCurated', () => {
  it('descarta não ativas', () => {
    const reg = montarRegistroCurated({
      estabelecimento: {
        cnpjBasico: '12345678',
        cnpjOrdem: '0001',
        cnpjDv: '90',
        situacaoCadastral: '08',
        uf: 'SP',
      },
      empresa: { razaoSocial: 'X' },
      anoMes: '2026-07',
    });
    assert.equal(reg, null);
  });

  it('monta registro ativo', () => {
    const reg = montarRegistroCurated({
      estabelecimento: {
        cnpjBasico: '12345678',
        cnpjOrdem: '0001',
        cnpjDv: '90',
        situacaoCadastral: '02',
        nomeFantasia: 'Loja',
        cnaePrincipal: '6201501',
        uf: 'sp',
        email: 'a@b.com',
        ddd1: '11',
        telefone1: '99999999',
      },
      empresa: { razaoSocial: 'ACME LTDA', porte: '05' },
      anoMes: '2026-07',
    });
    assert.equal(reg.cnpj, '12345678000190');
    assert.equal(reg.situacao_cadastral, '02');
    assert.equal(reg.uf, 'SP');
    assert.equal(reg.telefone_1, '1199999999');
  });
});
