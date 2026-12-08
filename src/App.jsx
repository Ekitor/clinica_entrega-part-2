import { useEffect, useMemo, useState } from 'react';

function calcularIdade(dataNascimento) {
  if (!dataNascimento) return '-';
  const nasc = new Date(dataNascimento + 'T00:00:00');
  const hoje = new Date();
  let anos = hoje.getFullYear() - nasc.getFullYear();
  let meses = hoje.getMonth() - nasc.getMonth();
  if (hoje.getDate() < nasc.getDate()) meses--;
  if (meses < 0) {
    anos--;
    meses += 12;
  }
  if (anos > 0) return anos + (anos === 1 ? ' ano' : ' anos');
  return meses + (meses === 1 ? ' mês' : ' meses');
}

export default function App() {
  const [animais, setAnimais] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    fetch('/api/animais', { credentials: 'same-origin' })
      .then((resposta) => {
        if (resposta.status === 401) throw new Error('sessao');
        if (resposta.status === 403) throw new Error('permissao');
        if (!resposta.ok) throw new Error('erro');
        return resposta.json();
      })
      .then((dados) => setAnimais(dados))
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return animais;
    return animais.filter((a) =>
      [a.nome, a.especie, a.raca, a.tutor && a.tutor.nome]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo))
    );
  }, [animais, busca]);

  function mensagemDeErro() {
    if (erro === 'sessao') {
      return (
        <>Sua sessão expirou. <a href="/login">Faça login novamente</a>.</>
      );
    }
    if (erro === 'permissao') return 'Você não tem permissão para ver os animais.';
    return 'Não foi possível carregar os animais.';
  }

  return (
    <>
      <nav className="navbar navbar-dark bg-success">
        <div className="container">
          <a className="navbar-brand fw-bold" href="/">Clínica Veterinária</a>
          <a className="btn btn-outline-light btn-sm" href="/">Voltar ao sistema</a>
        </div>
      </nav>

      <main className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <h2 className="mb-0">Animais cadastrados</h2>
          <input
            type="search"
            className="form-control w-auto"
            placeholder="Buscar por nome, espécie, raça ou tutor"
            style={{ minWidth: 280 }}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {carregando && <p className="text-muted">Carregando...</p>}
        {erro && <div className="alert alert-danger">{mensagemDeErro()}</div>}

        {!carregando && !erro && (
          <>
            <p className="text-muted">
              {filtrados.length} animal(is) encontrado(s)
            </p>
            <div className="table-responsive shadow-sm">
              <table className="table table-striped table-hover align-middle mb-0 bg-white">
                <thead className="table-success">
                  <tr>
                    <th>Nome</th>
                    <th>Espécie</th>
                    <th>Raça</th>
                    <th>Sexo</th>
                    <th>Idade</th>
                    <th>Peso</th>
                    <th>Tutor</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-4">
                        Nenhum animal encontrado.
                      </td>
                    </tr>
                  )}
                  {filtrados.map((a) => (
                    <tr key={a.id}>
                      <td>{a.nome}</td>
                      <td>{a.especie}</td>
                      <td>{a.raca || '-'}</td>
                      <td>{a.sexo === 'macho' ? 'Macho' : 'Fêmea'}</td>
                      <td>{calcularIdade(a.dataNascimento)}</td>
                      <td>{a.peso ? a.peso + ' kg' : '-'}</td>
                      <td>{a.tutor ? a.tutor.nome : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </>
  );
}
