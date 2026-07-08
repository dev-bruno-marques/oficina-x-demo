// OFICINA X - API Layer (localStorage)
// Substitui o backend Electron/SQLite por localStorage para versão web demo

(function() {
  function getStore(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
  function setStore(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  function nextId(entity) {
    const k = 'nextId_' + entity;
    const id = parseInt(localStorage.getItem(k) || '1');
    localStorage.setItem(k, String(id + 1));
    return id;
  }
  function nextNumero(entity) {
    const k = 'nextNum_' + entity;
    const n = parseInt(localStorage.getItem(k) || '1');
    localStorage.setItem(k, String(n + 1));
    return n;
  }

  // ===== CLIENTES =====
  function listarClientes() {
    return Promise.resolve(getStore('clientes'));
  }
  function criarCliente(c) {
    const clientes = getStore('clientes');
    c.id = nextId('clientes');
    c.criado_em = new Date().toISOString();
    clientes.push(c);
    setStore('clientes', clientes);
    return Promise.resolve(c);
  }
  function atualizarCliente(id, dados) {
    const clientes = getStore('clientes');
    const idx = clientes.findIndex(c => c.id === id);
    if (idx === -1) return Promise.reject('Cliente não encontrado');
    Object.assign(clientes[idx], dados);
    setStore('clientes', clientes);
    return Promise.resolve(clientes[idx]);
  }
  function excluirCliente(id) {
    let clientes = getStore('clientes');
    clientes = clientes.filter(c => c.id !== id);
    setStore('clientes', clientes);
    return Promise.resolve({ changes: 1 });
  }
  function buscarClientes(termo) {
    const t = (termo || '').toLowerCase();
    const clientes = getStore('clientes');
    const r = clientes.filter(c =>
      (c.nome || '').toLowerCase().includes(t) ||
      (c.documento || '').includes(t) ||
      (c.telefone || '').includes(t)
    );
    return Promise.resolve(r);
  }

  // ===== VEICULOS =====
  function listarVeiculosPorCliente(clienteId) {
    const veiculos = getStore('veiculos');
    return Promise.resolve(veiculos.filter(v => v.cliente_id === clienteId));
  }
  function criarVeiculo(v) {
    const veiculos = getStore('veiculos');
    v.id = nextId('veiculos');
    v.criado_em = new Date().toISOString();
    veiculos.push(v);
    setStore('veiculos', veiculos);
    return Promise.resolve(v);
  }
  function atualizarVeiculo(id, dados) {
    const veiculos = getStore('veiculos');
    const idx = veiculos.findIndex(v => v.id === id);
    if (idx === -1) return Promise.reject('Veículo não encontrado');
    Object.assign(veiculos[idx], dados);
    setStore('veiculos', veiculos);
    return Promise.resolve(veiculos[idx]);
  }
  function excluirVeiculo(id) {
    let veiculos = getStore('veiculos');
    veiculos = veiculos.filter(v => v.id !== id);
    setStore('veiculos', veiculos);
    return Promise.resolve({ changes: 1 });
  }
  function buscarVeiculos(clienteId, termo) {
    const veiculos = getStore('veiculos');
    const t = (termo || '').toLowerCase();
    let result = veiculos;
    if (clienteId) result = result.filter(v => v.cliente_id == clienteId);
    if (t) result = result.filter(v =>
      (v.placa || '').toLowerCase().includes(t) ||
      (v.marca || '').toLowerCase().includes(t) ||
      (v.modelo || '').toLowerCase().includes(t)
    );
    return Promise.resolve(result);
  }

  // ===== PECAS =====
  function listarPecas() {
    return Promise.resolve(getStore('pecas'));
  }
  function criarPeca(p) {
    const pecas = getStore('pecas');
    p.id = nextId('pecas');
    p.codigoInterno = nextNumero('pecas');
    pecas.push(p);
    setStore('pecas', pecas);
    return Promise.resolve(p);
  }
  function atualizarPeca(id, dados) {
    const pecas = getStore('pecas');
    const idx = pecas.findIndex(p => p.id === id);
    if (idx === -1) return Promise.reject('Peça não encontrada');
    Object.assign(pecas[idx], dados);
    setStore('pecas', pecas);
    return Promise.resolve(pecas[idx]);
  }
  function excluirPeca(id) {
    let pecas = getStore('pecas');
    pecas = pecas.filter(p => p.id !== id);
    setStore('pecas', pecas);
    return Promise.resolve({ changes: 1 });
  }
  function buscarPecas(termo) {
    const t = (termo || '').toLowerCase();
    const pecas = getStore('pecas');
    return Promise.resolve(pecas.filter(p =>
      (p.descricao || '').toLowerCase().includes(t) ||
      (p.aplicacao || '').toLowerCase().includes(t) ||
      (p.marca || '').toLowerCase().includes(t)
    ));
  }
  function entradaEstoque(pecaId, qtd, motivo, usuario) {
    const pecas = getStore('pecas');
    const idx = pecas.findIndex(p => p.id === pecaId);
    if (idx === -1) return Promise.reject('Peça não encontrada');
    pecas[idx].quantidade = (pecas[idx].quantidade || 0) + qtd;
    setStore('pecas', pecas);
    const movs = getStore('movimentacoes');
    movs.push({
      id: nextId('movimentacoes'),
      peca_id: pecaId,
      peca_descricao: pecas[idx].descricao,
      tipo: 'entrada',
      quantidade: qtd,
      motivo: motivo || '',
      usuario: usuario || '',
      criado_em: new Date().toISOString()
    });
    setStore('movimentacoes', movs);
    return Promise.resolve({ ok: true });
  }
  function saidaEstoque(pecaId, qtd, motivo, usuario) {
    const pecas = getStore('pecas');
    const idx = pecas.findIndex(p => p.id === pecaId);
    if (idx === -1) return Promise.reject('Peça não encontrada');
    if (pecas[idx].quantidade < qtd) return Promise.reject('Estoque insuficiente');
    pecas[idx].quantidade -= qtd;
    setStore('pecas', pecas);
    const movs = getStore('movimentacoes');
    movs.push({
      id: nextId('movimentacoes'),
      peca_id: pecaId,
      peca_descricao: pecas[idx].descricao,
      tipo: 'saida',
      quantidade: qtd,
      motivo: motivo || '',
      usuario: usuario || '',
      criado_em: new Date().toISOString()
    });
    setStore('movimentacoes', movs);
    return Promise.resolve({ ok: true });
  }
  function listarMovimentacoes(pecaId) {
    let movs = getStore('movimentacoes');
    if (pecaId) movs = movs.filter(m => m.peca_id === pecaId);
    return Promise.resolve(movs.sort((a,b) => new Date(b.criado_em) - new Date(a.criado_em)));
  }

  // ===== ORDENS DE SERVICO =====
  function criarOS(os) {
    const ordens = getStore('ordens_servico');
    os.id = nextId('os');
    os.numero = nextNumero('os');
    os.status = 'pendente';
    os.data_abertura = new Date().toISOString();
    os.data_fechamento = null;
    os.forma_pagamento = null;
    os.parcelas = 1;
    ordens.push(os);
    setStore('ordens_servico', ordens);
    return Promise.resolve(os);
  }
  function atualizarOS(osId, dados) {
    const ordens = getStore('ordens_servico');
    const idx = ordens.findIndex(o => o.id === osId);
    if (idx === -1) return Promise.reject('OS não encontrada');
    Object.assign(ordens[idx], dados);
    setStore('ordens_servico', ordens);
    return Promise.resolve(ordens[idx]);
  }
  function adicionarServico(osId, servico) {
    const servicos = getStore('os_servicos');
    servico.id = nextId('os_servicos');
    servico.os_id = osId;
    servicos.push(servico);
    setStore('os_servicos', servicos);
    return Promise.resolve(servico);
  }
  function adicionarPeca(osId, peca) {
    const pecasOS = getStore('os_pecas');
    peca.id = nextId('os_pecas');
    peca.os_id = osId;
    pecasOS.push(peca);
    setStore('os_pecas', pecasOS);
    return Promise.resolve(peca);
  }
  function removerServico(servicoId) {
    let servicos = getStore('os_servicos');
    servicos = servicos.filter(s => s.id !== servicoId);
    setStore('os_servicos', servicos);
    return Promise.resolve({ changes: 1 });
  }
  function removerPeca(pecaId) {
    let pecasOS = getStore('os_pecas');
    pecasOS = pecasOS.filter(p => p.id !== pecaId);
    setStore('os_pecas', pecasOS);
    return Promise.resolve({ changes: 1 });
  }
  function limparServicosOS(osId) {
    let servicos = getStore('os_servicos');
    servicos = servicos.filter(s => s.os_id !== osId);
    setStore('os_servicos', servicos);
    return Promise.resolve({ ok: true });
  }
  function limparPecasOS(osId) {
    let pecasOS = getStore('os_pecas');
    pecasOS = pecasOS.filter(p => p.os_id !== osId);
    setStore('os_pecas', pecasOS);
    return Promise.resolve({ ok: true });
  }
  function atualizarTotaisOS(osId) {
    const ordens = getStore('ordens_servico');
    const servicos = getStore('os_servicos').filter(s => s.os_id === osId);
    const pecasOS = getStore('os_pecas').filter(p => p.os_id === osId);
    const idx = ordens.findIndex(o => o.id === osId);
    if (idx === -1) return Promise.resolve();
    ordens[idx].total_servicos = servicos.reduce((s, sv) => s + (sv.valor || 0), 0);
    ordens[idx].total_pecas = pecasOS.reduce((s, p) => s + (p.valor_total || 0), 0);
    ordens[idx].total_geral = ordens[idx].total_servicos + ordens[idx].total_pecas;
    setStore('ordens_servico', ordens);
    return Promise.resolve(ordens[idx]);
  }
  function listarOS(filtro) {
    const ordens = getStore('ordens_servico');
    const clientes = getStore('clientes');
    const veiculos = getStore('veiculos');
    let result = ordens.map(os => {
      const c = clientes.find(cl => cl.id === os.cliente_id) || {};
      const v = veiculos.find(vl => vl.id === os.veiculo_id) || {};
      return {
        ...os,
        cliente_nome: c.nome || 'N/A',
        veiculo_placa: v.placa || null,
        veiculo_marca: v.marca || '',
        veiculo_modelo: v.modelo || ''
      };
    });
    if (filtro) result = result.filter(o => o.status === filtro);
    return Promise.resolve(result.sort((a,b) => new Date(b.data_abertura) - new Date(a.data_abertura)));
  }
  function buscarOS(termo) {
    const t = (termo || '').toLowerCase();
    return listarOS().then(ordens => ordens.filter(o =>
      String(o.numero).includes(t) ||
      (o.cliente_nome || '').toLowerCase().includes(t) ||
      (o.veiculo_placa || '').toLowerCase().includes(t)
    ));
  }
  function obterOS(osId) {
    const ordens = getStore('ordens_servico');
    const os = ordens.find(o => o.id === osId);
    if (!os) return Promise.reject('OS não encontrada');
    const c = getStore('clientes').find(cl => cl.id === os.cliente_id) || {};
    const v = getStore('veiculos').find(vl => vl.id === os.veiculo_id) || {};
    const servicos = getStore('os_servicos').filter(s => s.os_id === osId);
    const pecasOS = getStore('os_pecas').filter(p => p.os_id === osId);
    const pecasCatalogo = getStore('pecas');
    const pecasComNome = pecasOS.map(p => {
      const cat = pecasCatalogo.find(pc => pc.id === p.peca_id) || {};
      return { ...p, peca_descricao: p.descricao || cat.descricao || 'Peça' };
    });
    return Promise.resolve({
      ...os,
      cliente_nome: c.nome || 'N/A',
      cliente_documento: c.documento || '',
      cliente_telefone: c.telefone || '',
      veiculo_placa: v.placa || '',
      veiculo_marca: v.marca || '',
      veiculo_modelo: v.modelo || '',
      veiculo_ano: v.ano || '',
      veiculo_cor: v.cor || '',
      servicos,
      pecas: pecasComNome
    });
  }
  function fecharOS(osId, formaPagamento, parcelas) {
    const ordens = getStore('ordens_servico');
    const idx = ordens.findIndex(o => o.id === osId);
    if (idx === -1) return Promise.reject('OS não encontrada');
    ordens[idx].status = 'fechada';
    ordens[idx].data_fechamento = new Date().toISOString();
    ordens[idx].forma_pagamento = formaPagamento;
    ordens[idx].parcelas = parcelas || 1;
    setStore('ordens_servico', ordens);
    return Promise.resolve(ordens[idx]);
  }
  function cancelarOS(osId) {
    const ordens = getStore('ordens_servico');
    const idx = ordens.findIndex(o => o.id === osId);
    if (idx === -1) return Promise.reject('OS não encontrada');
    ordens[idx].status = 'cancelada';
    setStore('ordens_servico', ordens);
    return Promise.resolve(ordens[idx]);
  }
  function excluirOS(osId) { return cancelarOS(osId); }
  function listarServicosPorTecnico(mes, ano) {
    const ordens = getStore('ordens_servico');
    const clientes = getStore('clientes');
    const servicos = getStore('os_servicos');
    const result = [];
    ordens.forEach(os => {
      if (os.status !== 'fechada' || !os.data_fechamento) return;
      const d = new Date(os.data_fechamento);
      if (d.getMonth() !== mes || d.getFullYear() !== ano) return;
      const c = clientes.find(cl => cl.id === os.cliente_id) || {};
      const osServicos = servicos.filter(s => s.os_id === os.id);
      osServicos.forEach(s => {
        result.push({
          ...s,
          os_numero: os.numero,
          cliente_nome: c.nome || 'N/A',
          data_fechamento: os.data_fechamento
        });
      });
    });
    return Promise.resolve(result);
  }
  function obterDadosFinanceiros(mes, ano) {
    const ordens = getStore('ordens_servico');
    const clientes = getStore('clientes');
    const veiculos = getStore('veiculos');
    const pecasCatalogo = getStore('pecas');
    const pecasOS = getStore('os_pecas');
    const osFechadas = ordens.filter(os => {
      if (os.status !== 'fechada' || !os.data_fechamento) return false;
      const d = new Date(os.data_fechamento);
      return d.getMonth() === mes && d.getFullYear() === ano;
    });
    let totalCustoPecas = 0;
    const osList = osFechadas.map(os => {
      const c = clientes.find(cl => cl.id === os.cliente_id) || {};
      const v = veiculos.find(vl => vl.id === os.veiculo_id) || {};
      const pecasDaOS = pecasOS.filter(p => p.os_id === os.id);
      let custoPecas = 0;
      pecasDaOS.forEach(p => {
        const cat = pecasCatalogo.find(pc => pc.id === p.peca_id);
        if (cat) custoPecas += (cat.valorCusto || 0) * p.quantidade;
      });
      totalCustoPecas += custoPecas;
      return {
        ...os,
        cliente_nome: c.nome || 'N/A',
        veiculo_placa: v.placa || '',
        veiculo_marca: v.marca || '',
        veiculo_modelo: v.modelo || '',
        custo_pecas: custoPecas
      };
    });
    return Promise.resolve({ osList, totalCustoPecas });
  }

  // ===== AGENDAMENTOS =====
  function criarAgendamento(ag) {
    const ags = getStore('agendamentos');
    ag.id = nextId('agendamentos');
    ag.status = 'agendado';
    ag.criado_em = new Date().toISOString();
    ags.push(ag);
    setStore('agendamentos', ags);
    return Promise.resolve(ag);
  }
  function listarAgendamentosMes(mes, ano) {
    const mesStr = String(mes + 1).padStart(2, '0');
    const prefix = `${ano}-${mesStr}`;
    const ags = getStore('agendamentos');
    const clientes = getStore('clientes');
    const veiculos = getStore('veiculos');
    const result = ags.filter(a => a.data && a.data.startsWith(prefix)).map(a => {
      const c = clientes.find(cl => cl.id == a.cliente_id) || {};
      const v = veiculos.find(vl => vl.id == a.veiculo_id) || {};
      return {
        ...a,
        cliente_nome: c.nome || null,
        veiculo_placa: v.placa || null,
        veiculo_marca: v.marca || '',
        veiculo_modelo: v.modelo || ''
      };
    });
    return Promise.resolve(result.sort((a,b) => (a.data+a.hora).localeCompare(b.data+b.hora)));
  }
  function obterAgendamento(id) {
    const ags = getStore('agendamentos');
    const ag = ags.find(a => a.id === id);
    if (!ag) return Promise.reject('Agendamento não encontrado');
    const c = getStore('clientes').find(cl => cl.id == ag.cliente_id) || {};
    const v = getStore('veiculos').find(vl => vl.id == ag.veiculo_id) || {};
    return Promise.resolve({
      ...ag,
      cliente_nome: c.nome || '',
      veiculo_placa: v.placa || '',
      veiculo_marca: v.marca || '',
      veiculo_modelo: v.modelo || ''
    });
  }
  function atualizarAgendamento(id, dados) {
    const ags = getStore('agendamentos');
    const idx = ags.findIndex(a => a.id === id);
    if (idx === -1) return Promise.reject('Agendamento não encontrado');
    Object.assign(ags[idx], dados);
    setStore('agendamentos', ags);
    return Promise.resolve(ags[idx]);
  }
  function atualizarStatusAgendamento(id, status) {
    const ags = getStore('agendamentos');
    const idx = ags.findIndex(a => a.id === id);
    if (idx === -1) return Promise.reject('Agendamento não encontrado');
    ags[idx].status = status;
    setStore('agendamentos', ags);
    return Promise.resolve(ags[idx]);
  }
  function excluirAgendamento(id) {
    let ags = getStore('agendamentos');
    ags = ags.filter(a => a.id !== id);
    setStore('agendamentos', ags);
    return Promise.resolve({ changes: 1 });
  }
  function listarAgendamentosDia(data) {
    return listarAgendamentosMes(
      parseInt(data.split('-')[1]) - 1,
      parseInt(data.split('-')[0])
    ).then(ags => ags.filter(a => a.data === data));
  }
  function contarAgendamentosHoje() {
    const hoje = new Date().toISOString().split('T')[0];
    const ags = getStore('agendamentos');
    return Promise.resolve(ags.filter(a => a.data === hoje && a.status === 'agendado').length);
  }

  // ===== EXPOSE API =====
  window.api = {
    listarClientes, criarCliente, atualizarCliente, excluirCliente, buscarClientes,
    listarVeiculosPorCliente, criarVeiculo, atualizarVeiculo, excluirVeiculo, buscarVeiculos,
    listarPecas, criarPeca, atualizarPeca, excluirPeca, buscarPecas,
    entradaEstoque, saidaEstoque, listarMovimentacoes,
    criarOS, atualizarOS, adicionarServico, adicionarPeca, adicionarPecaOS: adicionarPeca,
    removerServico, removerPecaOS: removerPeca,
    limparServicosOS, limparPecasOS, atualizarTotaisOS,
    listarOS, buscarOS, obterOS, fecharOS, cancelarOS, excluirOS,
    listarServicosPorTecnico, obterDadosFinanceiros,
    criarAgendamento, listarAgendamentosMes, obterAgendamento,
    atualizarAgendamento, atualizarStatusAgendamento,
    excluirAgendamento, listarAgendamentosDia, contarAgendamentosHoje
  };
})();
