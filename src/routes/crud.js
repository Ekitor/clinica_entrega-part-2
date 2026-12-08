
const express = require('express');
const { mensagensDeErro } = require('../utils/erros');
const f = require('../utils/formatar');

function flash(req, tipo, mensagem) {
  req.session.flash = { tipo: tipo, mensagem: mensagem };
}

function comTratamento(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}


function valoresPadrao(recurso) {
  const valores = {};
  recurso.campos.forEach(function (c) {
    if (c.padrao !== undefined) valores[c.nome] = typeof c.padrao === 'function' ? c.padrao() : c.padrao;
  });
  return valores;
}

function valoresDoRegistro(recurso, registro) {
  const valores = {};
  recurso.campos.forEach(function (c) {
    let v = registro[c.nome];
    if (c.tipo === 'multiselect') v = (v || []).map(function (x) { return x.id; });
    else if (c.tipo === 'datetime-local') v = f.paraInputDataHora(v);
    else if (c.tipo === 'password' || v === null || v === undefined) v = '';
    valores[c.nome] = v;
  });
  return valores;
}

function idsSelecionados(body, nome) {
  const bruto = body[nome];
  if (bruto === undefined) return [];
  return (Array.isArray(bruto) ? bruto : [bruto]).map(String);
}

function valoresDoBody(recurso, body) {
  const valores = {};
  recurso.campos.forEach(function (c) {
    valores[c.nome] = c.tipo === 'multiselect' ? idsSelecionados(body, c.nome) : (body[c.nome] === undefined ? '' : body[c.nome]);
  });
  return valores;
}

function extrairDados(recurso, body, editando) {
  const dados = {};
  const erros = [];
  recurso.campos.forEach(function (c) {
    if (c.tipo === 'multiselect') return;
    let v = typeof body[c.nome] === 'string' ? body[c.nome] : '';
    if (c.tipo !== 'password') v = v.trim();
    const obrigatorio = c.obrigatorio || (c.obrigatorioNaCriacao && !editando);
    if (v === '') {
      if (obrigatorio) erros.push('O campo "' + c.rotulo + '" é obrigatório.');
      if (c.tipo === 'password' && editando) return; // mantém a senha atual
      dados[c.nome] = null;
    } else {
      dados[c.nome] = v;
    }
  });
  return { dados: dados, erros: erros };
}

async function salvarMulti(recurso, registro, body) {
  for (const c of recurso.campos) {
    if (c.tipo !== 'multiselect') continue;
    const ids = idsSelecionados(body, c.nome).map(Number).filter(Number.isInteger);
    const instancias = ids.length ? await c.fonte.modelo.findAll({ where: { id: ids } }) : [];
    await registro[c.setter](instancias);
  }
}


async function carregarOpcoes(recurso) {
  const mapa = {};
  for (const c of recurso.campos) {
    if (c.fonte) {
      const registros = await c.fonte.modelo.findAll({ include: c.fonte.include, order: c.fonte.ordem });
      mapa[c.nome] = registros.map(function (r) { return { valor: r.id, rotulo: c.fonte.rotulo(r) }; });
    } else if (c.opcoes) {
      mapa[c.nome] = c.opcoes;
    }
  }
  return mapa;
}

function montarCampos(recurso, opcoesPorCampo, valores, editando) {
  return recurso.campos.map(function (c) {
    const valor = valores[c.nome];
    const campo = {
      nome: c.nome,
      rotulo: c.rotulo,
      col: c.col || 6,
      obrigatorio: !!(c.obrigatorio || (c.obrigatorioNaCriacao && !editando)),
      ajuda: c.ajuda,
      passo: c.passo,
      maxlength: c.maxlength,
      placeholder: c.placeholder
    };
    const lista = opcoesPorCampo[c.nome] || [];

    if (c.tipo === 'multiselect') {
      const marcados = (Array.isArray(valor) ? valor : []).map(String);
      campo.isMulti = true;
      campo.opcoes = lista.map(function (o) {
        return { valor: o.valor, rotulo: o.rotulo, idHtml: c.nome + '_' + o.valor, campo: c.nome, selecionado: marcados.indexOf(String(o.valor)) !== -1 };
      });
    } else if (c.tipo === 'select') {
      const atual = valor === undefined || valor === null ? '' : String(valor);
      campo.isSelect = true;
      campo.opcoes = lista.map(function (o) {
        return { valor: o.valor, rotulo: o.rotulo, selecionado: String(o.valor) === atual };
      });
    } else if (c.tipo === 'textarea') {
      campo.isTextarea = true;
      campo.valor = valor === undefined || valor === null ? '' : valor;
    } else {
      campo.isInput = true;
      campo.tipoInput = c.tipo;
      campo.valor = c.tipo === 'password' || valor === undefined || valor === null ? '' : valor;
      if (c.tipo === 'password' && editando) campo.placeholder = 'Deixe em branco para manter';
    }
    return campo;
  });
}


module.exports = function criarCrud(chave, recurso) {
  const router = express.Router();
  const Modelo = recurso.modelo;
  const base = '/' + chave;
  const nomeMin = recurso.singular.toLowerCase();

  async function renderizarForm(res, opcoesRender) {
    const editando = !!opcoesRender.editando;
    const opcoesPorCampo = await carregarOpcoes(recurso);
    res.status(opcoesRender.erros && opcoesRender.erros.length ? 400 : 200).render('crud/formulario', {
      titulo: recurso.titulo,
      tituloForm: editando ? 'Editar ' + nomeMin : 'Nov' + recurso.artigo + ' ' + nomeMin,
      acao: editando ? base + '/' + opcoesRender.id + '/editar' : base,
      voltar: base,
      erros: opcoesRender.erros || [],
      campos: montarCampos(recurso, opcoesPorCampo, opcoesRender.valores, editando)
    });
  }

  router.get('/', comTratamento(async function (req, res) {
    const registros = await Modelo.findAll({ include: recurso.include, order: recurso.ordem });
    res.render('crud/lista', {
      titulo: recurso.titulo,
      recurso: { titulo: recurso.titulo, novo: 'Nov' + recurso.artigo + ' ' + nomeMin, novoUrl: base + '/novo' },
      colunas: recurso.colunas.map(function (c) { return c.rotulo; }),
      totalColunas: recurso.colunas.length + 1,
      linhas: registros.map(function (r) {
        return {
          celulas: recurso.colunas.map(function (c) {
            const v = c.valor(r);
            return v === undefined || v === null ? '' : String(v);
          }),
          editarUrl: base + '/' + r.id + '/editar',
          excluirUrl: base + '/' + r.id + '/excluir'
        };
      })
    });
  }));

  router.get('/novo', comTratamento(async function (req, res) {
    await renderizarForm(res, { editando: false, valores: valoresPadrao(recurso) });
  }));

  router.post('/', comTratamento(async function (req, res) {
    const extraido = extrairDados(recurso, req.body, false);
    const erros = extraido.erros;
    if (erros.length === 0) {
      try {
        const registro = await Modelo.create(extraido.dados);
        await salvarMulti(recurso, registro, req.body);
        flash(req, 'success', recurso.singular + ' cadastrad' + recurso.artigo + ' com sucesso!');
        return res.redirect(base);
      } catch (err) {
        mensagensDeErro(err).forEach(function (m) { erros.push(m); });
      }
    }
    await renderizarForm(res, { editando: false, valores: valoresDoBody(recurso, req.body), erros: erros });
  }));

  router.get('/:id/editar', comTratamento(async function (req, res) {
    const registro = await Modelo.findByPk(req.params.id, { include: recurso.include });
    if (!registro) {
      flash(req, 'danger', recurso.singular + ' não encontrad' + recurso.artigo + '.');
      return res.redirect(base);
    }
    await renderizarForm(res, { editando: true, id: registro.id, valores: valoresDoRegistro(recurso, registro) });
  }));

  router.post('/:id/editar', comTratamento(async function (req, res) {
    const registro = await Modelo.findByPk(req.params.id);
    if (!registro) {
      flash(req, 'danger', recurso.singular + ' não encontrad' + recurso.artigo + '.');
      return res.redirect(base);
    }
    const extraido = extrairDados(recurso, req.body, true);
    const erros = extraido.erros;
    if (erros.length === 0) {
      try {
        registro.set(extraido.dados);
        await registro.save();
        await salvarMulti(recurso, registro, req.body);
        flash(req, 'success', recurso.singular + ' atualizad' + recurso.artigo + ' com sucesso!');
        return res.redirect(base);
      } catch (err) {
        mensagensDeErro(err).forEach(function (m) { erros.push(m); });
      }
    }
    await renderizarForm(res, { editando: true, id: registro.id, valores: valoresDoBody(recurso, req.body), erros: erros });
  }));

  router.post('/:id/excluir', comTratamento(async function (req, res) {
    const registro = await Modelo.findByPk(req.params.id);
    if (!registro) {
      flash(req, 'danger', recurso.singular + ' não encontrad' + recurso.artigo + '.');
      return res.redirect(base);
    }
    try {
      if (recurso.antesExcluir) await recurso.antesExcluir(req, registro);
      await registro.destroy();
      flash(req, 'success', recurso.singular + ' excluíd' + recurso.artigo + ' com sucesso!');
    } catch (err) {
      flash(req, 'danger', mensagensDeErro(err).join(' '));
    }
    res.redirect(base);
  }));

  return router;
};
