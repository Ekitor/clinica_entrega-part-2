const {
  Usuario, Tutor, Animal, Veterinario, Consulta, Servico, Prontuario, Pagamento
} = require('../models');
const { ErroNegocio } = require('../utils/erros');
const f = require('../utils/formatar');

const SEXO = { macho: 'Macho', femea: 'Fêmea' };
const STATUS_CONSULTA = { agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada' };
const FORMAS = { dinheiro: 'Dinheiro', pix: 'Pix', cartao_credito: 'Cartão de crédito', cartao_debito: 'Cartão de débito' };
const STATUS_PAGAMENTO = { pendente: 'Pendente', pago: 'Pago', cancelado: 'Cancelado' };
const PERFIS = { administrador: 'Administrador', funcionario: 'Funcionário' };

function opcoes(mapa) {
  return Object.keys(mapa).map(function (k) { return { valor: k, rotulo: mapa[k] }; });
}

const recursos = {
  tutores: {
    modelo: Tutor,
    titulo: 'Tutores',
    descricao: 'Responsáveis pelos animais.',
    singular: 'Tutor',
    artigo: 'o',
    ordem: [['nome', 'ASC']],
    colunas: [
      { rotulo: 'Nome', valor: (r) => r.nome },
      { rotulo: 'CPF', valor: (r) => r.cpf },
      { rotulo: 'Telefone', valor: (r) => r.telefone },
      { rotulo: 'E-mail', valor: (r) => r.email }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, col: 6 },
      { nome: 'cpf', rotulo: 'CPF', tipo: 'text', obrigatorio: true, col: 3, maxlength: 14 },
      { nome: 'telefone', rotulo: 'Telefone', tipo: 'text', obrigatorio: true, col: 3 },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', col: 6 },
      { nome: 'endereco', rotulo: 'Endereço', tipo: 'text', col: 6 }
    ]
  },

  animais: {
    modelo: Animal,
    titulo: 'Animais',
    descricao: 'Pacientes da clínica.',
    singular: 'Animal',
    artigo: 'o',
    include: [{ model: Tutor, as: 'tutor' }],
    ordem: [['nome', 'ASC']],
    colunas: [
      { rotulo: 'Nome', valor: (r) => r.nome },
      { rotulo: 'Espécie', valor: (r) => r.especie },
      { rotulo: 'Raça', valor: (r) => r.raca },
      { rotulo: 'Sexo', valor: (r) => SEXO[r.sexo] },
      { rotulo: 'Nascimento', valor: (r) => f.data(r.dataNascimento) },
      { rotulo: 'Peso', valor: (r) => (r.peso ? r.peso + ' kg' : '') },
      { rotulo: 'Tutor', valor: (r) => (r.tutor ? r.tutor.nome : '') }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, col: 4 },
      { nome: 'especie', rotulo: 'Espécie', tipo: 'text', obrigatorio: true, col: 4, placeholder: 'Cachorro, Gato...' },
      { nome: 'raca', rotulo: 'Raça', tipo: 'text', col: 4 },
      { nome: 'sexo', rotulo: 'Sexo', tipo: 'select', obrigatorio: true, col: 3, opcoes: opcoes(SEXO) },
      { nome: 'dataNascimento', rotulo: 'Nascimento', tipo: 'date', col: 3 },
      { nome: 'peso', rotulo: 'Peso (kg)', tipo: 'number', passo: '0.01', col: 2 },
      {
        nome: 'tutorId', rotulo: 'Tutor', tipo: 'select', obrigatorio: true, col: 4,
        fonte: { modelo: Tutor, ordem: [['nome', 'ASC']], rotulo: (t) => t.nome + ' (' + t.cpf + ')' }
      }
    ]
  },

  veterinarios: {
    modelo: Veterinario,
    titulo: 'Veterinários',
    descricao: 'Profissionais da clínica.',
    singular: 'Veterinário',
    artigo: 'o',
    ordem: [['nome', 'ASC']],
    colunas: [
      { rotulo: 'Nome', valor: (r) => r.nome },
      { rotulo: 'CRMV', valor: (r) => r.crmv },
      { rotulo: 'Especialidade', valor: (r) => r.especialidade },
      { rotulo: 'Telefone', valor: (r) => r.telefone },
      { rotulo: 'E-mail', valor: (r) => r.email }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, col: 6 },
      { nome: 'crmv', rotulo: 'CRMV', tipo: 'text', obrigatorio: true, col: 3 },
      { nome: 'especialidade', rotulo: 'Especialidade', tipo: 'text', col: 3 },
      { nome: 'telefone', rotulo: 'Telefone', tipo: 'text', col: 6 },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', col: 6 }
    ]
  },

 servicos: {
    modelo: Servico,
    titulo: 'Serviços',
    descricao: 'Serviços veterinários oferecidos.',
    singular: 'Serviço',
    artigo: 'o',
    ordem: [['nome', 'ASC']],
    colunas: [
      { rotulo: 'Nome', valor: (r) => r.nome },
      { rotulo: 'Descrição', valor: (r) => f.resumir(r.descricao, 70) },
      { rotulo: 'Valor', valor: (r) => f.moeda(r.valor) }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, col: 8 },
      { nome: 'valor', rotulo: 'Valor (R$)', tipo: 'number', passo: '0.01', obrigatorio: true, col: 4 },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', col: 12 }
    ],
    antesExcluir: async function (req, registro) {
      const total = await registro.countConsultas();
      if (total > 0) {
        throw new ErroNegocio('Este serviço está vinculado a ' + total + ' consulta(s) e não pode ser excluído.');
      }
    }
  },


  consultas: {
    modelo: Consulta,
    titulo: 'Consultas',
    descricao: 'Agendamento e atendimentos.',
    singular: 'Consulta',
    artigo: 'a',
    include: [
      { model: Animal, as: 'animal' },
      { model: Veterinario, as: 'veterinario' },
      { model: Servico, as: 'servicos', through: { attributes: [] } }
    ],
    ordem: [['dataHora', 'DESC']],
    colunas: [
      { rotulo: 'Data/Hora', valor: (r) => f.dataHora(r.dataHora) },
      { rotulo: 'Animal', valor: (r) => (r.animal ? r.animal.nome : '') },
      { rotulo: 'Veterinário', valor: (r) => (r.veterinario ? r.veterinario.nome : '') },
      { rotulo: 'Motivo', valor: (r) => r.motivo },
      { rotulo: 'Serviços', valor: (r) => (r.servicos || []).map((s) => s.nome).join(', ') },
      { rotulo: 'Status', valor: (r) => STATUS_CONSULTA[r.status] }
    ],
    campos: [
      { nome: 'dataHora', rotulo: 'Data e hora', tipo: 'datetime-local', obrigatorio: true, col: 4 },
      {
        nome: 'animalId', rotulo: 'Animal', tipo: 'select', obrigatorio: true, col: 4,
        fonte: {
          modelo: Animal,
          include: [{ model: Tutor, as: 'tutor' }],
          ordem: [['nome', 'ASC']],
          rotulo: (a) => a.nome + (a.tutor ? ' (' + a.tutor.nome + ')' : '')
        }
      },
      {
        nome: 'veterinarioId', rotulo: 'Veterinário', tipo: 'select', obrigatorio: true, col: 4,
        fonte: { modelo: Veterinario, ordem: [['nome', 'ASC']], rotulo: (v) => v.nome }
      },
      { nome: 'motivo', rotulo: 'Motivo', tipo: 'text', obrigatorio: true, col: 8 },
      { nome: 'status', rotulo: 'Status', tipo: 'select', obrigatorio: true, col: 4, opcoes: opcoes(STATUS_CONSULTA), padrao: 'agendada' },
      {
        nome: 'servicos', rotulo: 'Serviços realizados', tipo: 'multiselect', col: 12, setter: 'setServicos',
        fonte: { modelo: Servico, ordem: [['nome', 'ASC']], rotulo: (s) => s.nome + ' - ' + f.moeda(s.valor) }
      }
    ]
  },


  prontuarios: {
    modelo: Prontuario,
    titulo: 'Prontuários',
    descricao: 'Histórico clínico dos animais.',
    singular: 'Prontuário',
    artigo: 'o',
    include: [
      { model: Animal, as: 'animal' },
      { model: Consulta, as: 'consulta' }
    ],
    ordem: [['data', 'DESC']],
    colunas: [
      { rotulo: 'Data', valor: (r) => f.data(r.data) },
      { rotulo: 'Animal', valor: (r) => (r.animal ? r.animal.nome : '') },
      { rotulo: 'Diagnóstico', valor: (r) => f.resumir(r.diagnostico, 60) },
      { rotulo: 'Consulta', valor: (r) => (r.consulta ? '#' + r.consulta.id + ' - ' + f.dataHora(r.consulta.dataHora) : '') }
    ],
    campos: [
      { nome: 'data', rotulo: 'Data', tipo: 'date', obrigatorio: true, col: 3, padrao: () => f.hoje() },
      {
        nome: 'animalId', rotulo: 'Animal', tipo: 'select', obrigatorio: true, col: 5,
        fonte: { modelo: Animal, ordem: [['nome', 'ASC']], rotulo: (a) => a.nome + ' (' + a.especie + ')' }
      },
      {
        nome: 'consultaId', rotulo: 'Consulta (opcional)', tipo: 'select', col: 4,
        fonte: {
          modelo: Consulta,
          include: [{ model: Animal, as: 'animal' }],
          ordem: [['dataHora', 'DESC']],
          rotulo: (c) => '#' + c.id + ' - ' + (c.animal ? c.animal.nome : '') + ' - ' + f.dataHora(c.dataHora)
        }
      },
      { nome: 'diagnostico', rotulo: 'Diagnóstico', tipo: 'textarea', obrigatorio: true, col: 12 },
      { nome: 'tratamento', rotulo: 'Tratamento', tipo: 'textarea', col: 6 },
      { nome: 'observacoes', rotulo: 'Observações', tipo: 'textarea', col: 6 }
    ]
  },

 
  pagamentos: {
    modelo: Pagamento,
    titulo: 'Pagamentos',
    descricao: 'Pagamentos das consultas.',
    singular: 'Pagamento',
    artigo: 'o',
    include: [{ model: Consulta, as: 'consulta', include: [{ model: Animal, as: 'animal' }] }],
    ordem: [['id', 'DESC']],
    colunas: [
      { rotulo: 'Consulta', valor: (r) => (r.consulta ? '#' + r.consulta.id + ' - ' + (r.consulta.animal ? r.consulta.animal.nome : '') : '') },
      { rotulo: 'Valor', valor: (r) => f.moeda(r.valor) },
      { rotulo: 'Forma', valor: (r) => FORMAS[r.formaPagamento] },
      { rotulo: 'Status', valor: (r) => STATUS_PAGAMENTO[r.status] },
      { rotulo: 'Data do pagamento', valor: (r) => f.dataHora(r.dataPagamento) }
    ],
    campos: [
      {
        nome: 'consultaId', rotulo: 'Consulta', tipo: 'select', obrigatorio: true, col: 6,
        ajuda: 'Cada consulta possui apenas um pagamento.',
        fonte: {
          modelo: Consulta,
          include: [{ model: Animal, as: 'animal' }],
          ordem: [['dataHora', 'DESC']],
          rotulo: (c) => '#' + c.id + ' - ' + (c.animal ? c.animal.nome : '') + ' - ' + f.dataHora(c.dataHora)
        }
      },
      { nome: 'valor', rotulo: 'Valor (R$)', tipo: 'number', passo: '0.01', obrigatorio: true, col: 3 },
      { nome: 'formaPagamento', rotulo: 'Forma de pagamento', tipo: 'select', obrigatorio: true, col: 3, opcoes: opcoes(FORMAS) },
      { nome: 'status', rotulo: 'Status', tipo: 'select', obrigatorio: true, col: 6, opcoes: opcoes(STATUS_PAGAMENTO), padrao: 'pendente' },
      { nome: 'dataPagamento', rotulo: 'Data do pagamento', tipo: 'datetime-local', col: 6 }
    ]
  },

  
  usuarios: {
    modelo: Usuario,
    titulo: 'Usuários',
    descricao: 'Acesso ao sistema (somente administrador).',
    singular: 'Usuário',
    artigo: 'o',
    ordem: [['nome', 'ASC']],
    colunas: [
      { rotulo: 'Nome', valor: (r) => r.nome },
      { rotulo: 'E-mail', valor: (r) => r.email },
      { rotulo: 'Perfil', valor: (r) => PERFIS[r.perfil] }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', tipo: 'text', obrigatorio: true, col: 6 },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true, col: 6 },
      { nome: 'perfil', rotulo: 'Perfil', tipo: 'select', obrigatorio: true, col: 4, opcoes: opcoes(PERFIS), padrao: 'funcionario' },
      { nome: 'senha', rotulo: 'Senha', tipo: 'password', obrigatorioNaCriacao: true, col: 4, ajuda: 'Na edição, deixe em branco para manter a senha atual.' }
    ],
    antesExcluir: async function (req, registro) {
      if (registro.id === req.session.usuario.id) {
        throw new ErroNegocio('Você não pode excluir o próprio usuário.');
      }
      if (registro.perfil === 'administrador') {
        const admins = await Usuario.count({ where: { perfil: 'administrador' } });
        if (admins <= 1) throw new ErroNegocio('Não é possível excluir o único administrador.');
      }
    }
  }
};

module.exports = recursos;
