const listaOS = document.getElementById('listaOS');
const modal = document.getElementById('modalOS');
const btnNovaOS = document.getElementById('btnNovaOS');
const btnSalvarOS = document.getElementById('btnSalvarOS');
const btnAtualizarOS = document.getElementById('btnAtualizarOS');
const btnFecharOS = document.getElementById('btnFecharOS');
const buscaClienteInput = document.getElementById('buscaClienteOS');
const buscaVeiculoInput = document.getElementById('buscaVeiculoOS');
const resultadoBuscaClientes = document.getElementById('resultadoBuscaClientes');
const resultadoBuscaVeiculos = document.getElementById('resultadoBuscaVeiculos');
const buscaInput = document.getElementById('buscaOS');
const btnBuscar = document.getElementById('btnBuscarOS');
const btnLimpar = document.getElementById('btnLimparBusca');

let osAtual = null;
let servicosAdicionados = [];
let pecasAdicionadas = [];
let filtroAtual = null;
let clienteSelecionadoId = null;
let veiculoSelecionadoId = null;
let todosClientes = [];
let veiculosDoCliente = [];

async function carregarOS(filtro = null) {
  try {
    filtroAtual = filtro;
    const ordens = await window.api.listarOS(filtro);
    renderizarListaOS(ordens);
  } catch (error) {
    console.error('Erro ao carregar OS:', error);
    listaOS.innerHTML = '<tr><td colspan="7" style="text-align:center;color:red;">Erro ao carregar OS</td></tr>';
  }
}

function renderizarListaOS(ordens) {
  listaOS.innerHTML = '';

  if (ordens.length === 0) {
    listaOS.innerHTML = '<tr><td colspan="7" style="text-align:center;">Nenhuma OS encontrada</td></tr>';
    return;
  }

  ordens.forEach(os => {
    const tr = document.createElement('tr');
    const data = new Date(os.data_abertura).toLocaleDateString('pt-BR');
    const statusDisplay = os.status === 'pendente' ? 'EM ANDAMENTO' : os.status.toUpperCase();
    const veiculo = os.veiculo_placa ? `${os.veiculo_placa} - ${os.veiculo_marca} ${os.veiculo_modelo}` : 'Sem veiculo';
    let pagamento = '';
    if (os.status === 'fechada' && os.forma_pagamento) {
      pagamento = `<br><small style="color:#666;">${os.forma_pagamento}${os.parcelas > 1 ? ' ' + os.parcelas + 'x' : ''}</small>`;
    }
    
    tr.innerHTML = `
      <td>#${os.numero}</td>
      <td>${os.cliente_nome}</td>
      <td>${veiculo}</td>
      <td>${data}</td>
      <td><span class="os-status ${os.status}">${statusDisplay}</span></td>
      <td>R$ ${os.total_geral.toFixed(2)}${pagamento}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn btn-primary" onclick="visualizarOS(${os.id})">Visualizar</button>
          <button class="action-btn btn-secondary" onclick="imprimirOS(${os.id})">Imprimir</button>
          ${os.status === 'pendente' ? `
            <button class="action-btn btn-success" onclick="fecharOSAction(${os.id})">Fechar</button>
            <button class="action-btn btn-danger" onclick="excluirOSAction(${os.id})">Cancelar</button>
          ` : ''}
        </div>
      </td>
    `;
    listaOS.appendChild(tr);
  });
}

btnNovaOS.addEventListener('click', async () => {
  limparFormularioOS();
  osAtual = null;
  servicosAdicionados = [];
  pecasAdicionadas = [];
  clienteSelecionadoId = null;
  veiculoSelecionadoId = null;
  document.getElementById('modalTitle').textContent = 'Nova Ordem de Serviço';
  btnFecharOS.style.display = 'none';
  btnSalvarOS.style.display = 'inline-block';
  btnAtualizarOS.style.display = 'none';
  document.getElementById('btnImprimirOS').style.display = 'none';
  document.getElementById('btnAdicionarServico').disabled = false;
  document.getElementById('btnAdicionarPeca').disabled = false;
  document.getElementById('servicoDescricao').disabled = false;
  document.getElementById('servicoValor').disabled = false;
  document.getElementById('buscaPecaOS').disabled = false;
  document.getElementById('pecaQuantidade').disabled = false;
  document.getElementById('pecaValor').disabled = false;
  buscaClienteInput.disabled = false;
  buscaVeiculoInput.disabled = true;
  buscaVeiculoInput.placeholder = 'Selecione um cliente primeiro...';
  modal.style.display = 'block';
  await carregarTodosClientes();
});

async function carregarTodosClientes() {
  try {
    todosClientes = await window.api.listarClientes();
  } catch (error) {
    console.error('Erro ao carregar clientes:', error);
  }
}

buscaClienteInput.addEventListener('input', (e) => {
  const termo = e.target.value.trim().toLowerCase();
  resultadoBuscaClientes.innerHTML = '';
  
  if (termo.length < 1) {
    resultadoBuscaClientes.classList.remove('show');
    return;
  }

  const clientesFiltrados = todosClientes.filter(c => 
    c.nome.toLowerCase().includes(termo) || 
    (c.documento && c.documento.includes(termo)) ||
    (c.telefone && c.telefone.includes(termo))
  ).slice(0, 8);

  if (clientesFiltrados.length === 0) {
    resultadoBuscaClientes.innerHTML = '<div class="autocomplete-item">Nenhum cliente encontrado</div>';
    resultadoBuscaClientes.classList.add('show');
    return;
  }

  clientesFiltrados.forEach(cliente => {
    const div = document.createElement('div');
    div.className = 'autocomplete-item';
    div.innerHTML = `
      <strong>${cliente.nome}</strong>
      <small>${cliente.telefone || ''} ${cliente.documento ? '- ' + cliente.documento : ''}</small>
    `;
    div.addEventListener('click', () => selecionarCliente(cliente));
    resultadoBuscaClientes.appendChild(div);
  });

  resultadoBuscaClientes.classList.add('show');
});

async function selecionarCliente(cliente) {
  clienteSelecionadoId = cliente.id;
  buscaClienteInput.value = cliente.nome;
  document.getElementById('osClienteId').value = cliente.id;
  resultadoBuscaClientes.classList.remove('show');
  
  buscaVeiculoInput.value = '';
  veiculoSelecionadoId = null;
  document.getElementById('osVeiculoId').value = '';
  buscaVeiculoInput.disabled = false;
  buscaVeiculoInput.placeholder = 'Digite para buscar veiculo...';
  
  try {
    veiculosDoCliente = await window.api.listarVeiculosPorCliente(cliente.id);
  } catch (error) {
    console.error('Erro ao carregar veiculos:', error);
    veiculosDoCliente = [];
  }
}

buscaVeiculoInput.addEventListener('input', (e) => {
  const termo = e.target.value.trim().toLowerCase();
  resultadoBuscaVeiculos.innerHTML = '';
  
  if (!clienteSelecionadoId) return;

  if (termo.length < 1) {
    const veiculosExibir = veiculosDoCliente.slice(0, 8);
    if (veiculosExibir.length === 0) {
      resultadoBuscaVeiculos.innerHTML = '<div class="autocomplete-item">Nenhum veiculo cadastrado para este cliente</div>';
    } else {
      veiculosExibir.forEach(veiculo => {
        const div = document.createElement('div');
        div.className = 'autocomplete-item';
        div.innerHTML = `
          <strong>${veiculo.placa}</strong>
          <small>${veiculo.marca} ${veiculo.modelo} ${veiculo.ano || ''}</small>
        `;
        div.addEventListener('click', () => selecionarVeiculo(veiculo));
        resultadoBuscaVeiculos.appendChild(div);
      });
    }
    resultadoBuscaVeiculos.classList.add('show');
    return;
  }

  const veiculosFiltrados = veiculosDoCliente.filter(v => 
    v.placa.toLowerCase().includes(termo) || 
    v.marca.toLowerCase().includes(termo) ||
    v.modelo.toLowerCase().includes(termo)
  ).slice(0, 8);

  if (veiculosFiltrados.length === 0) {
    resultadoBuscaVeiculos.innerHTML = '<div class="autocomplete-item">Nenhum veiculo encontrado</div>';
    resultadoBuscaVeiculos.classList.add('show');
    return;
  }

  veiculosFiltrados.forEach(veiculo => {
    const div = document.createElement('div');
    div.className = 'autocomplete-item';
    div.innerHTML = `
      <strong>${veiculo.placa}</strong>
      <small>${veiculo.marca} ${veiculo.modelo} ${veiculo.ano || ''}</small>
    `;
    div.addEventListener('click', () => selecionarVeiculo(veiculo));
    resultadoBuscaVeiculos.appendChild(div);
  });

  resultadoBuscaVeiculos.classList.add('show');
});

buscaVeiculoInput.addEventListener('focus', (e) => {
  if (clienteSelecionadoId && veiculosDoCliente.length > 0) {
    buscaVeiculoInput.dispatchEvent(new Event('input'));
  }
});

function selecionarVeiculo(veiculo) {
  veiculoSelecionadoId = veiculo.id;
  buscaVeiculoInput.value = `${veiculo.placa} - ${veiculo.marca} ${veiculo.modelo}`;
  document.getElementById('osVeiculoId').value = veiculo.id;
  resultadoBuscaVeiculos.classList.remove('show');
}

document.addEventListener('click', (e) => {
  if (!resultadoBuscaClientes.contains(e.target) && e.target !== buscaClienteInput) {
    resultadoBuscaClientes.classList.remove('show');
  }
  if (!resultadoBuscaVeiculos.contains(e.target) && e.target !== buscaVeiculoInput) {
    resultadoBuscaVeiculos.classList.remove('show');
  }
});

document.getElementById('btnAdicionarServico').addEventListener('click', () => {
  const descricao = document.getElementById('servicoDescricao').value.trim();
  const tecnico = document.getElementById('servicoTecnico').value.trim();
  const valor = parseFloat(document.getElementById('servicoValor').value);

  if (!descricao || !valor || valor <= 0) {
    showToast('Preencha a descrição e valor do serviço', 'error');
    return;
  }

  servicosAdicionados.push({ descricao, tecnico, valor });
  renderizarServicos();
  atualizarResumo();

  document.getElementById('servicoDescricao').value = '';
  document.getElementById('servicoTecnico').value = '';
  document.getElementById('servicoValor').value = '';
});

function renderizarServicos() {
  const lista = document.getElementById('listaServicos');
  lista.innerHTML = '';

  servicosAdicionados.forEach((servico, index) => {
    const div = document.createElement('div');
    div.className = 'item-adicionado';
    div.innerHTML = `
      <div class="item-info">
        <strong>${servico.descricao}</strong>
        ${servico.tecnico ? `<small style="color:#666;"> - Técnico: ${servico.tecnico}</small>` : ''}
      </div>
      <span class="item-valor">R$ ${servico.valor.toFixed(2)}</span>
      <button class="action-btn btn-danger" onclick="removerServico(${index})">Remover</button>
    `;
    lista.appendChild(div);
  });
}

window.removerServico = async (index) => {
  if (osAtual && servicosAdicionados[index].id) {
    try {
      await window.api.removerServico(servicosAdicionados[index].id);
      await window.api.atualizarTotaisOS(osAtual);
    } catch (error) {
      console.error('Erro ao remover serviço:', error);
    }
  }
  servicosAdicionados.splice(index, 1);
  renderizarServicos();
  atualizarResumo();
};

const buscaPecaInput = document.getElementById('buscaPecaOS');
const resultadoBusca = document.getElementById('resultadoBuscaPecas');

buscaPecaInput.addEventListener('input', async (e) => {
  const termo = e.target.value.trim();
  resultadoBusca.innerHTML = '';

  if (termo.length < 2) return;

  try {
    const pecas = await window.api.buscarPecas(termo);
    
    if (pecas.length === 0) {
      resultadoBusca.innerHTML = '<div style="padding:10px;color:#999;">Nenhuma peça encontrada</div>';
      return;
    }

    pecas.slice(0, 5).forEach(peca => {
      const div = document.createElement('div');
      div.className = 'item-adicionado';
      div.style.cursor = 'pointer';
      const detalhes = [peca.aplicacao, peca.marca].filter(Boolean).join(' | ');
      div.innerHTML = `
        <div class="item-info">
          <strong>${peca.descricao}</strong>${detalhes ? ` <span style="color:#666;">(${detalhes})</span>` : ''}<br>
          <small>Estoque: ${peca.quantidade} | R$ ${(peca.valorVenda || 0).toFixed(2)}</small>
        </div>
      `;
      div.addEventListener('click', () => selecionarPeca(peca));
      resultadoBusca.appendChild(div);
    });
  } catch (error) {
    console.error('Erro ao buscar peças:', error);
  }
});

function selecionarPeca(peca) {
  document.getElementById('pecaSelecionadaId').value = peca.id;
  document.getElementById('pecaSelecionadaNome').value = `${peca.descricao} ${peca.aplicacao ? '(' + peca.aplicacao + ')' : ''}`;
  document.getElementById('pecaValor').value = peca.valorVenda || 0;
  document.getElementById('pecaQuantidade').value = 1;
  resultadoBusca.innerHTML = '';
  buscaPecaInput.value = '';
}

document.getElementById('btnAdicionarPeca').addEventListener('click', () => {
  const pecaId = document.getElementById('pecaSelecionadaId').value;
  const pecaNome = document.getElementById('pecaSelecionadaNome').value;
  const quantidade = parseInt(document.getElementById('pecaQuantidade').value);
  const valorUnitario = parseFloat(document.getElementById('pecaValor').value);

  if (!pecaId || !quantidade || quantidade <= 0 || !valorUnitario || valorUnitario < 0) {
    showToast('Selecione uma peça, quantidade e valor', 'error');
    return;
  }

  const valorTotal = quantidade * valorUnitario;

  pecasAdicionadas.push({
    peca_id: parseInt(pecaId),
    descricao: pecaNome,
    quantidade,
    valor_unitario: valorUnitario,
    valor_total: valorTotal
  });

  renderizarPecas();
  atualizarResumo();

  document.getElementById('pecaSelecionadaId').value = '';
  document.getElementById('pecaSelecionadaNome').value = '';
  document.getElementById('pecaQuantidade').value = 1;
  document.getElementById('pecaValor').value = '';
});

function renderizarPecas() {
  const lista = document.getElementById('listaPecasOS');
  lista.innerHTML = '';

  pecasAdicionadas.forEach((peca, index) => {
    const div = document.createElement('div');
    div.className = 'item-adicionado';
    div.innerHTML = `
      <div class="item-info">
        <strong>${peca.descricao}</strong><br>
        <small>Qtd: ${peca.quantidade} x R$ ${peca.valor_unitario.toFixed(2)}</small>
      </div>
      <span class="item-valor">R$ ${peca.valor_total.toFixed(2)}</span>
      <button class="action-btn btn-danger" onclick="removerPeca(${index})">Remover</button>
    `;
    lista.appendChild(div);
  });
}

window.removerPeca = async (index) => {
  if (osAtual && pecasAdicionadas[index].id) {
    try {
      await window.api.removerPecaOS(pecasAdicionadas[index].id);
      await window.api.atualizarTotaisOS(osAtual);
    } catch (error) {
      console.error('Erro ao remover peça:', error);
    }
  }
  pecasAdicionadas.splice(index, 1);
  renderizarPecas();
  atualizarResumo();
};

function atualizarResumo() {
  const totalServicos = servicosAdicionados.reduce((sum, s) => sum + s.valor, 0);
  const totalPecas = pecasAdicionadas.reduce((sum, p) => sum + p.valor_total, 0);
  const totalGeral = totalServicos + totalPecas;

  document.getElementById('totalServicos').textContent = `R$ ${totalServicos.toFixed(2)}`;
  document.getElementById('totalPecas').textContent = `R$ ${totalPecas.toFixed(2)}`;
  document.getElementById('totalGeral').textContent = `R$ ${totalGeral.toFixed(2)}`;
}

btnSalvarOS.addEventListener('click', async () => {
  const clienteId = clienteSelecionadoId || document.getElementById('osClienteId').value;
  const veiculoId = veiculoSelecionadoId || document.getElementById('osVeiculoId').value;
  const observacoes = document.getElementById('osObservacoes').value;
  const quilometragem = document.getElementById('osQuilometragem').value;

  if (!clienteId) {
    showToast('Selecione um cliente', 'error');
    return;
  }

  if (servicosAdicionados.length === 0 && pecasAdicionadas.length === 0) {
    showToast('Adicione pelo menos um serviço ou peça', 'error');
    return;
  }

  try {
    const totalServicos = servicosAdicionados.reduce((sum, s) => sum + s.valor, 0);
    const totalPecas = pecasAdicionadas.reduce((sum, p) => sum + p.valor_total, 0);
    const totalGeral = totalServicos + totalPecas;

    const resultado = await window.api.criarOS({
      cliente_id: parseInt(clienteId),
      veiculo_id: veiculoId ? parseInt(veiculoId) : null,
      quilometragem: quilometragem ? parseInt(quilometragem) : null,
      observacoes,
      total_servicos: totalServicos,
      total_pecas: totalPecas,
      total_geral: totalGeral
    });

    osAtual = resultado.id;

    for (const servico of servicosAdicionados) {
      await window.api.adicionarServico(osAtual, servico);
    }

    for (const peca of pecasAdicionadas) {
      await window.api.adicionarPecaOS(osAtual, peca);
    }

    showToast(`OS #${resultado.numero} criada com sucesso!`, 'success');
    fecharModalOS();
    carregarOS(filtroAtual);
  } catch (error) {
    showToast('Erro ao criar OS: ' + error, 'error');
    console.error(error);
  }
});

window.visualizarOS = async (osId) => {
  try {
    console.log('=== INICIANDO VISUALIZAÇÃO DA OS ===');
    console.log('OS ID:', osId);
    
    const os = await window.api.obterOS(osId);
    console.log('OS carregada com sucesso:', os);
    
    osAtual = os.id;

    await carregarTodosClientes();
    console.log('Clientes carregados');
    
    clienteSelecionadoId = os.cliente_id;
    veiculoSelecionadoId = os.veiculo_id;
    
    buscaClienteInput.value = os.cliente_nome;
    document.getElementById('osClienteId').value = os.cliente_id;
    
    buscaVeiculoInput.value = `${os.veiculo_placa} - ${os.veiculo_marca} ${os.veiculo_modelo}`;
    document.getElementById('osVeiculoId').value = os.veiculo_id;
    
    veiculosDoCliente = await window.api.listarVeiculosPorCliente(os.cliente_id);

    document.getElementById('osObservacoes').value = os.observacoes || '';
    document.getElementById('osQuilometragem').value = os.quilometragem || '';

    servicosAdicionados = (os.servicos || []).map(s => {
      console.log('Processando serviço:', s);
      return {
        id: s.id,
        descricao: s.descricao,
        tecnico: s.tecnico || '',
        valor: parseFloat(s.valor)
      };
    });

    pecasAdicionadas = (os.pecas || []).map(p => {
      console.log('Processando peça:', p);
      return {
        id: p.id,
        peca_id: p.peca_id,
        descricao: p.peca_descricao,
        quantidade: p.quantidade,
        valor_unitario: parseFloat(p.valor_unitario),
        valor_total: parseFloat(p.valor_total)
      };
    });

    console.log('Serviços adicionados:', servicosAdicionados);
    console.log('Peças adicionadas:', pecasAdicionadas);

    renderizarServicos();
    renderizarPecas();
    atualizarResumo();

    const statusDisplay = os.status === 'pendente' ? 'EM ANDAMENTO' : os.status.toUpperCase();
    document.getElementById('modalTitle').textContent = `OS #${os.numero} - ${statusDisplay}`;
    
    const pendente = os.status === 'pendente';
    console.log('OS pendente?', pendente);
    
    btnSalvarOS.style.display = 'none';
    btnAtualizarOS.style.display = pendente ? 'inline-block' : 'none';
    btnFecharOS.style.display = pendente ? 'inline-block' : 'none';
    document.getElementById('btnImprimirOS').style.display = 'inline-block';
    
    buscaClienteInput.disabled = !pendente;
    buscaVeiculoInput.disabled = !pendente;
    document.getElementById('btnAdicionarServico').disabled = !pendente;
    document.getElementById('btnAdicionarPeca').disabled = !pendente;
    document.getElementById('servicoDescricao').disabled = !pendente;
    document.getElementById('servicoValor').disabled = !pendente;
    document.getElementById('buscaPecaOS').disabled = !pendente;
    document.getElementById('pecaQuantidade').disabled = !pendente;
    document.getElementById('pecaValor').disabled = !pendente;

    modal.style.display = 'block';
    console.log('=== VISUALIZAÇÃO CONCLUÍDA ===');
  } catch (error) {
    console.error('=== ERRO AO VISUALIZAR OS ===');
    console.error('Erro completo:', error);
    console.error('Stack trace:', error.stack);
    showToast('Erro ao carregar OS: ' + error.message, 'error');
  }
};

btnAtualizarOS.addEventListener('click', async () => {
  if (!osAtual) return;

  const observacoes = document.getElementById('osObservacoes').value;
  const quilometragem = document.getElementById('osQuilometragem').value;

  try {
    const totalServicos = servicosAdicionados.reduce((sum, s) => sum + s.valor, 0);
    const totalPecas = pecasAdicionadas.reduce((sum, p) => sum + p.valor_total, 0);
    const totalGeral = totalServicos + totalPecas;

    await window.api.atualizarOS(osAtual, {
      observacoes,
      quilometragem: quilometragem ? parseInt(quilometragem) : null,
      total_servicos: totalServicos,
      total_pecas: totalPecas,
      total_geral: totalGeral
    });

    await window.api.limparServicosOS(osAtual);
    await window.api.limparPecasOS(osAtual);

    for (const servico of servicosAdicionados) {
      await window.api.adicionarServico(osAtual, servico);
    }

    for (const peca of pecasAdicionadas) {
      await window.api.adicionarPeca(osAtual, peca);
    }

    showToast('OS atualizada com sucesso!', 'success');
    fecharModalOS();
    carregarOS(filtroAtual);
  } catch (error) {
    showToast('Erro ao atualizar OS: ' + error, 'error');
    console.error(error);
  }
});

let osParaFechar = null;

btnFecharOS.addEventListener('click', () => {
  osParaFechar = osAtual;
  abrirModalPagamento();
});

window.fecharOSAction = (osId) => {
  osParaFechar = osId;
  abrirModalPagamento();
};

function abrirModalPagamento() {
  document.getElementById('formaPagamento').value = '';
  document.getElementById('parcelas').value = '1';
  document.getElementById('grupoParcelas').style.display = 'none';
  document.getElementById('valorParcela').textContent = '';
  document.getElementById('modalPagamento').style.display = 'flex';
}

window.fecharModalPagamento = () => {
  document.getElementById('modalPagamento').style.display = 'none';
  osParaFechar = null;
};

window.toggleParcelas = () => {
  const forma = document.getElementById('formaPagamento').value;
  const grupo = document.getElementById('grupoParcelas');
  if (forma === 'Cartao Credito' || forma === 'Boleto') {
    grupo.style.display = 'block';
    atualizarValorParcela();
  } else {
    grupo.style.display = 'none';
    document.getElementById('parcelas').value = '1';
  }
};

function atualizarValorParcela() {
  const parcelas = parseInt(document.getElementById('parcelas').value) || 1;
  const totalServicos = servicosAdicionados.reduce((sum, s) => sum + s.valor, 0);
  const totalPecas = pecasAdicionadas.reduce((sum, p) => sum + p.valor_total, 0);
  const total = totalServicos + totalPecas;
  if (total > 0 && parcelas > 1) {
    document.getElementById('valorParcela').textContent = `${parcelas}x de R$ ${(total / parcelas).toFixed(2)}`;
  } else {
    document.getElementById('valorParcela').textContent = '';
  }
}

document.getElementById('parcelas').addEventListener('change', atualizarValorParcela);

window.confirmarFechamento = async () => {
  const forma = document.getElementById('formaPagamento').value;
  if (!forma) {
    showToast('Selecione a forma de pagamento', 'error');
    return;
  }
  const parcelas = parseInt(document.getElementById('parcelas').value) || 1;

  try {
    await window.api.fecharOS(osParaFechar, forma, parcelas);
    showToast('OS fechada com sucesso!', 'success');
    fecharModalPagamento();
    fecharModalOS();
    carregarOS(filtroAtual);
  } catch (error) {
    showToast('Erro ao fechar OS: ' + error, 'error');
    console.error(error);
  }
};

window.excluirOSAction = async (osId) => {
  if (!confirm('Deseja cancelar esta OS?')) return;

  try {
    await window.api.excluirOS(osId);
    showToast('OS cancelada!', 'success');
    carregarOS(filtroAtual);
  } catch (error) {
    showToast('Erro ao cancelar OS: ' + error, 'error');
    console.error(error);
  }
};

window.fecharModalOS = () => {
  modal.style.display = 'none';
  limparFormularioOS();
};

function limparFormularioOS() {
  buscaClienteInput.value = '';
  buscaVeiculoInput.value = '';
  document.getElementById('osClienteId').value = '';
  document.getElementById('osVeiculoId').value = '';
  clienteSelecionadoId = null;
  veiculoSelecionadoId = null;
  veiculosDoCliente = [];
  document.getElementById('osObservacoes').value = '';
  document.getElementById('osQuilometragem').value = '';
  document.getElementById('listaServicos').innerHTML = '';
  document.getElementById('listaPecasOS').innerHTML = '';
  servicosAdicionados = [];
  pecasAdicionadas = [];
  atualizarResumo();
}

document.querySelector('.close').addEventListener('click', fecharModalOS);

document.querySelectorAll('.filtros-os button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('.filtros-os button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    
    const filtro = e.target.dataset.filtro;
    carregarOS(filtro === 'todas' ? null : filtro);
  });
});

btnBuscar.addEventListener('click', async () => {
  const termo = buscaInput.value.trim();
  if (!termo) {
    carregarOS(filtroAtual);
    return;
  }

  try {
    const resultado = await window.api.buscarOS(termo);
    renderizarListaOS(resultado);
  } catch (error) {
    showToast('Erro ao buscar OS: ' + error, 'error');
    console.error(error);
  }
});

btnLimpar.addEventListener('click', () => {
  buscaInput.value = '';
  carregarOS(filtroAtual);
});

buscaInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    btnBuscar.click();
  }
});

carregarOS();