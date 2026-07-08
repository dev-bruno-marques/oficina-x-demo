let mesAtual, anoAtual;
let agendamentosDoMes = [];
const meses = ['Janeiro', 'Fevereiro', 'Marco', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

document.addEventListener('DOMContentLoaded', () => {
  const hoje = new Date();
  mesAtual = hoje.getMonth();
  anoAtual = hoje.getFullYear();

  document.getElementById('btnAnterior').addEventListener('click', () => {
    mesAtual--;
    if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
    carregarCalendario();
  });

  document.getElementById('btnProximo').addEventListener('click', () => {
    mesAtual++;
    if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
    carregarCalendario();
  });

  document.getElementById('btnHoje').addEventListener('click', () => {
    const h = new Date();
    mesAtual = h.getMonth();
    anoAtual = h.getFullYear();
    carregarCalendario();
  });

  document.getElementById('btnNovoAgendamento').addEventListener('click', () => abrirModalAgendamento());
  document.getElementById('fecharModalAg').addEventListener('click', fecharModalAgendamento);
  document.getElementById('btnCancelarModal').addEventListener('click', fecharModalAgendamento);
  document.getElementById('btnSalvarAgendamento').addEventListener('click', salvarAgendamento);
  document.getElementById('fecharModalDia').addEventListener('click', () => {
    document.getElementById('modalDia').style.display = 'none';
  });

  // Busca de cliente
  const inputCliente = document.getElementById('agBuscaCliente');
  inputCliente.addEventListener('input', debounce(buscarClienteAgendamento, 300));
  inputCliente.addEventListener('focus', () => {
    if (inputCliente.value.length >= 1) buscarClienteAgendamento();
  });

  // Busca de veiculo
  const inputVeiculo = document.getElementById('agBuscaVeiculo');
  inputVeiculo.addEventListener('input', debounce(buscarVeiculoAgendamento, 300));
  inputVeiculo.addEventListener('focus', () => {
    if (inputVeiculo.value.length >= 1) buscarVeiculoAgendamento();
  });

  // Fechar autocomplete ao clicar fora
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#agBuscaCliente') && !e.target.closest('#agResultadoCliente')) {
      document.getElementById('agResultadoCliente').classList.remove('show');
    }
    if (!e.target.closest('#agBuscaVeiculo') && !e.target.closest('#agResultadoVeiculo')) {
      document.getElementById('agResultadoVeiculo').classList.remove('show');
    }
  });

  carregarCalendario();
});

function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

async function carregarCalendario() {
  document.getElementById('tituloMes').textContent = `${meses[mesAtual]} ${anoAtual}`;
  try {
    agendamentosDoMes = await window.api.listarAgendamentosMes(mesAtual, anoAtual);
  } catch (e) {
    agendamentosDoMes = [];
  }
  renderizarCalendario();
}

function renderizarCalendario() {
  const container = document.getElementById('diasCalendario');
  container.innerHTML = '';

  // Headers dos dias da semana
  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
  diasSemana.forEach(d => {
    const h = document.createElement('div');
    h.className = 'calendario-dia-header';
    h.textContent = d;
    container.appendChild(h);
  });

  const primeiroDia = new Date(anoAtual, mesAtual, 1);
  const ultimoDia = new Date(anoAtual, mesAtual + 1, 0);
  const diasNoMes = ultimoDia.getDate();
  const diaSemanaInicio = primeiroDia.getDay();

  const hoje = new Date();
  const hojeStr = hoje.toISOString().split('T')[0];

  // Dias do mes anterior
  const mesAnteriorUltimo = new Date(anoAtual, mesAtual, 0).getDate();
  for (let i = diaSemanaInicio - 1; i >= 0; i--) {
    const dia = mesAnteriorUltimo - i;
    const el = criarDiaElement(dia, true, '');
    container.appendChild(el);
  }

  // Dias do mes atual
  for (let d = 1; d <= diasNoMes; d++) {
    const dataStr = `${anoAtual}-${String(mesAtual + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isHoje = dataStr === hojeStr;
    const el = criarDiaElement(d, false, dataStr, isHoje);
    container.appendChild(el);
  }

  // Dias do proximo mes
  const totalCells = diaSemanaInicio + diasNoMes;
  const restante = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= restante; i++) {
    const el = criarDiaElement(i, true, '');
    container.appendChild(el);
  }
}

function criarDiaElement(dia, outroMes, dataStr, isHoje = false) {
  const el = document.createElement('div');
  el.className = 'calendario-dia';
  if (outroMes) el.classList.add('outro-mes');
  if (isHoje) el.classList.add('hoje');

  const numEl = document.createElement('div');
  numEl.className = 'dia-numero';
  numEl.textContent = dia;
  el.appendChild(numEl);

  if (!outroMes && dataStr) {
    const agsDia = agendamentosDoMes.filter(a => a.data === dataStr);
    if (agsDia.length > 0) {
      const listEl = document.createElement('div');
      listEl.className = 'dia-agendamentos';
      const mostrar = agsDia.slice(0, 3);
      mostrar.forEach(ag => {
        const item = document.createElement('div');
        item.className = `dia-agendamento-item ${ag.status}`;
        item.textContent = `${ag.hora.substring(0, 5)} ${ag.cliente_nome || ag.descricao || 'Agendamento'}`;
        listEl.appendChild(item);
      });
      if (agsDia.length > 3) {
        const mais = document.createElement('div');
        mais.className = 'dia-mais';
        mais.textContent = `+${agsDia.length - 3} mais`;
        listEl.appendChild(mais);
      }
      el.appendChild(listEl);
    }

    el.addEventListener('click', () => abrirModalDia(dataStr, dia));
  }

  return el;
}

function abrirModalDia(dataStr, dia) {
  const agsDia = agendamentosDoMes.filter(a => a.data === dataStr);
  const modal = document.getElementById('modalDia');
  document.getElementById('tituloDia').textContent = `Agendamentos - ${String(dia).padStart(2, '0')}/${String(mesAtual + 1).padStart(2, '0')}/${anoAtual}`;

  const lista = document.getElementById('listaAgendamentosDia');
  if (agsDia.length === 0) {
    lista.innerHTML = `
      <div class="sem-agendamentos">
        <p>Nenhum agendamento para este dia.</p>
        <button class="btn btn-success" onclick="abrirModalAgendamento('${dataStr}')">+ Novo Agendamento</button>
      </div>`;
  } else {
    lista.innerHTML = agsDia.map(ag => `
      <div class="agendamento-dia-card ${ag.status}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="ag-hora">${ag.hora.substring(0, 5)}</span>
          <span class="ag-status ${ag.status}">${ag.status === 'agendado' ? 'Agendado' : ag.status === 'concluido' ? 'Concluido' : 'Cancelado'}</span>
        </div>
        <div class="ag-cliente">${ag.cliente_nome || 'Cliente nao informado'}</div>
        <div class="ag-descricao">${ag.descricao || ''}</div>
        ${ag.veiculo_placa ? `<div class="ag-veiculo">${ag.veiculo_placa} - ${ag.veiculo_marca || ''} ${ag.veiculo_modelo || ''}</div>` : ''}
        ${ag.observacoes ? `<div class="ag-veiculo" style="font-style:italic">${ag.observacoes}</div>` : ''}
        <div class="ag-acoes">
          ${ag.status === 'agendado' ? `
            <button class="btn btn-success" onclick="marcarConcluido(${ag.id})">Concluir</button>
            <button class="btn btn-primary" onclick="editarAgendamento(${ag.id})">Editar</button>
            <button class="btn btn-danger" onclick="marcarCancelado(${ag.id})">Cancelar</button>
          ` : ''}
          <button class="btn btn-danger" onclick="excluirAgendamento(${ag.id})" style="font-size:11px">Excluir</button>
        </div>
      </div>
    `).join('') + `
      <div style="text-align:center;margin-top:10px;">
        <button class="btn btn-success" onclick="abrirModalAgendamento('${dataStr}')">+ Novo Agendamento</button>
      </div>`;
  }

  modal.style.display = 'flex';
}

function abrirModalAgendamento(data = null) {
  // Fechar modal do dia automaticamente
  document.getElementById('modalDia').style.display = 'none';
  const modal = document.getElementById('modalAgendamento');
  document.getElementById('tituloModalAg').textContent = 'Novo Agendamento';
  document.getElementById('agendamentoId').value = '';
  document.getElementById('agData').value = data || new Date().toISOString().split('T')[0];
  document.getElementById('agHora').value = '08:00';
  document.getElementById('agBuscaCliente').value = '';
  document.getElementById('agClienteId').value = '';
  document.getElementById('agBuscaVeiculo').value = '';
  document.getElementById('agBuscaVeiculo').disabled = true;
  document.getElementById('agVeiculoId').value = '';
  document.getElementById('agDescricao').value = '';
  document.getElementById('agObservacoes').value = '';
  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('agDescricao').focus(), 100);
}

function fecharModalAgendamento() {
  document.getElementById('modalAgendamento').style.display = 'none';
}

async function salvarAgendamento() {
  const data = document.getElementById('agData').value;
  const hora = document.getElementById('agHora').value;
  const descricao = document.getElementById('agDescricao').value;

  if (!data || !hora) {
    showToast('Preencha data e hora.', 'error');
    return;
  }

  const dados = {
    data,
    hora,
    descricao,
    observacoes: document.getElementById('agObservacoes').value,
    cliente_id: document.getElementById('agClienteId').value || null,
    veiculo_id: document.getElementById('agVeiculoId').value || null
  };

  try {
    const id = document.getElementById('agendamentoId').value;
    if (id) {
      await window.api.atualizarAgendamento(parseInt(id), dados);
      showToast('Agendamento atualizado com sucesso!', 'success');
    } else {
      await window.api.criarAgendamento(dados);
      showToast('Agendamento criado com sucesso!', 'success');
    }
    fecharModalAgendamento();
    await carregarCalendario();
    // Reabrir modal do dia se estava aberto
    const modalDia = document.getElementById('modalDia');
    if (modalDia.style.display === 'flex') {
      const diaParts = data.split('-');
      abrirModalDia(data, parseInt(diaParts[2]));
    }
  } catch (e) {
    showToast('Erro ao salvar: ' + e, 'error');
  }
}

async function editarAgendamento(id) {
  try {
    const ag = await window.api.obterAgendamento(id);
    if (!ag) { showToast('Agendamento nao encontrado', 'error'); return; }

    document.getElementById('agendamentoId').value = ag.id;
    document.getElementById('agData').value = ag.data;
    document.getElementById('agHora').value = ag.hora;
    document.getElementById('agDescricao').value = ag.descricao || '';
    document.getElementById('agObservacoes').value = ag.observacoes || '';
    document.getElementById('agClienteId').value = ag.cliente_id || '';
    document.getElementById('agBuscaCliente').value = ag.cliente_nome || '';

    if (ag.cliente_id) {
      document.getElementById('agBuscaVeiculo').disabled = false;
      document.getElementById('agVeiculoId').value = ag.veiculo_id || '';
      document.getElementById('agBuscaVeiculo').value = ag.veiculo_placa ? `${ag.veiculo_placa} - ${ag.veiculo_marca || ''} ${ag.veiculo_modelo || ''}` : '';
    }

    document.getElementById('tituloModalAg').textContent = 'Editar Agendamento';
    document.getElementById('modalAgendamento').style.display = 'flex';
  } catch (e) {
    showToast('Erro ao carregar agendamento: ' + e, 'error');
  }
}

async function marcarConcluido(id) {
  try {
    await window.api.atualizarStatusAgendamento(id, 'concluido');
    showToast('Agendamento concluido!', 'success');
    await carregarCalendario();
    // Atualizar modal do dia
    recarregarModalDia();
  } catch (e) {
    showToast('Erro: ' + e, 'error');
  }
}

async function marcarCancelado(id) {
  if (!confirm('Deseja cancelar este agendamento?')) return;
  try {
    await window.api.atualizarStatusAgendamento(id, 'cancelado');
    showToast('Agendamento cancelado.', 'success');
    await carregarCalendario();
    recarregarModalDia();
  } catch (e) {
    showToast('Erro: ' + e, 'error');
  }
}

async function excluirAgendamento(id) {
  if (!confirm('Deseja excluir permanentemente este agendamento?')) return;
  try {
    await window.api.excluirAgendamento(id);
    showToast('Agendamento excluido.', 'success');
    await carregarCalendario();
    recarregarModalDia();
  } catch (e) {
    showToast('Erro: ' + e, 'error');
  }
}

function recarregarModalDia() {
  const modalDia = document.getElementById('modalDia');
  if (modalDia.style.display === 'flex') {
    const titulo = document.getElementById('tituloDia').textContent;
    const match = titulo.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (match) {
      const dataStr = `${match[3]}-${match[2]}-${match[1]}`;
      abrirModalDia(dataStr, parseInt(match[1]));
    }
  }
}

// Busca de clientes
async function buscarClienteAgendamento() {
  const termo = document.getElementById('agBuscaCliente').value.trim();
  const container = document.getElementById('agResultadoCliente');
  if (termo.length < 1) { container.classList.remove('show'); return; }

  try {
    const clientes = await window.api.buscarClientes(termo);
    if (clientes.length === 0) {
      container.innerHTML = '<div class="autocomplete-item" style="color:#999">Nenhum cliente encontrado</div>';
    } else {
      container.innerHTML = clientes.map(c => `
        <div class="autocomplete-item" data-id="${c.id}" data-nome="${c.nome}">
          <strong>${c.nome}</strong> - ${c.documento || ''} ${c.telefone ? '| ' + c.telefone : ''}
        </div>
      `).join('');
      container.querySelectorAll('.autocomplete-item[data-id]').forEach(item => {
        item.addEventListener('click', () => {
          document.getElementById('agClienteId').value = item.dataset.id;
          document.getElementById('agBuscaCliente').value = item.dataset.nome;
          container.classList.remove('show');
          // Habilitar busca de veiculo
          document.getElementById('agBuscaVeiculo').disabled = false;
          document.getElementById('agBuscaVeiculo').placeholder = 'Buscar veiculo por placa, marca, modelo...';
          document.getElementById('agVeiculoId').value = '';
          document.getElementById('agBuscaVeiculo').value = '';
        });
      });
    }
    container.classList.add('show');
  } catch (e) {
    container.classList.remove('show');
  }
}

// Busca de veiculos do cliente
async function buscarVeiculoAgendamento() {
  const clienteId = document.getElementById('agClienteId').value;
  const termo = document.getElementById('agBuscaVeiculo').value.trim();
  const container = document.getElementById('agResultadoVeiculo');

  if (!clienteId) { container.classList.remove('show'); return; }

  try {
    const veiculos = await window.api.buscarVeiculos(clienteId, termo);

    if (veiculos.length === 0) {
      container.innerHTML = '<div class="autocomplete-item" style="color:#999">Nenhum veiculo encontrado para este cliente</div>';
    } else {
      container.innerHTML = veiculos.map(v => `
        <div class="autocomplete-item" data-id="${v.id}">
          <strong>${v.placa}</strong> - ${v.marca || ''} ${v.modelo || ''} ${v.ano || ''}
        </div>
      `).join('');
      container.querySelectorAll('.autocomplete-item[data-id]').forEach(item => {
        item.addEventListener('click', () => {
          document.getElementById('agVeiculoId').value = item.dataset.id;
          document.getElementById('agBuscaVeiculo').value = item.textContent.trim();
          container.classList.remove('show');
        });
      });
    }
    container.classList.add('show');
  } catch (e) {
    container.classList.remove('show');
  }
}