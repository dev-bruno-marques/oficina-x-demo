async function carregarDashboard() {
  try {
    const clientes = await window.api.listarClientes();
    const pecas = await window.api.listarPecas();
    const movimentacoes = await window.api.listarMovimentacoes();
    const todasOS = await window.api.listarOS();

    document.getElementById('totalClientes').textContent = clientes.length;
    document.getElementById('totalPecas').textContent = pecas.length;

    let totalVeiculos = 0;
    for (const cliente of clientes) {
      const veiculos = await window.api.listarVeiculosPorCliente(cliente.id);
      totalVeiculos += veiculos.length;
    }
    document.getElementById('totalVeiculos').textContent = totalVeiculos;

    const quantidadeTotal = pecas.reduce((sum, peca) => sum + (peca.quantidade || 0), 0);
    document.getElementById('quantidadeTotal').textContent = quantidadeTotal;

    const osPendentes = todasOS.filter(os => os.status === 'pendente');
    document.getElementById('totalOSPendentes').textContent = osPendentes.length;

    const agora = new Date();
    const mesAtual = agora.getMonth();
    const anoAtual = agora.getFullYear();
    const osFechadasMes = todasOS.filter(os => {
      if (os.status !== 'fechada' || !os.data_fechamento) return false;
      const d = new Date(os.data_fechamento);
      return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
    });
    const elFechadas = document.getElementById('totalOSFechadas');
    if (elFechadas) elFechadas.textContent = osFechadasMes.length;

    const estoqueBaixo = pecas.filter(peca => (peca.estoqueMinimo || 0) >= 1 && peca.quantidade < peca.estoqueMinimo).sort((a, b) => a.quantidade - b.quantidade);
    renderizarEstoqueBaixo(estoqueBaixo);

    renderizarUltimasMovimentacoes(movimentacoes.slice(0, 10));

    // Agendamentos de hoje
    try {
      const agHoje = await window.api.contarAgendamentosHoje();
      const elAg = document.getElementById('totalAgendamentosHoje');
      if (elAg) elAg.textContent = agHoje;
    } catch (e) {
      console.error('Erro ao contar agendamentos:', e);
    }

  } catch (error) {
    console.error('Erro ao carregar dashboard:', error);
  }
}

function renderizarEstoqueBaixo(pecas) {
  const container = document.getElementById('estoqueBaixo');
  
  if (pecas.length === 0) {
    container.innerHTML = '<div class="empty-state">Nenhuma peça com estoque baixo</div>';
    return;
  }

  container.innerHTML = pecas.map(peca => `
    <div class="low-stock-alert">
      <div class="low-stock-title">${peca.descricao}</div>
      <div class="item-detail">
        ${peca.aplicacao ? `Aplicação: ${peca.aplicacao} | ` : ''}
        Quantidade: <span class="low-stock-qty">${peca.quantidade}</span> unidades
      </div>
    </div>
  `).join('');
}

function renderizarUltimasMovimentacoes(movimentacoes) {
  const lista = document.getElementById('ultimasMovimentacoes');
  
  if (movimentacoes.length === 0) {
    lista.innerHTML = '<li class="empty-state">Nenhuma movimentação registrada</li>';
    return;
  }

  lista.innerHTML = movimentacoes.map(mov => {
    const data = new Date(mov.criado_em);
    const dataFormatada = data.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const tipoIcon = mov.tipo === 'entrada' ? '📥' : '📤';
    const tipoColor = mov.tipo === 'entrada' ? '#28a745' : '#dc3545';
    
    return `
      <li>
        <div>
          <span style="font-size: 1.2em; margin-right: 8px;">${tipoIcon}</span>
          <span class="item-name">${mov.peca_descricao}</span>
          <div class="item-detail">${mov.motivo || 'Sem motivo especificado'}</div>
        </div>
        <div style="text-align: right;">
          <div style="color: ${tipoColor}; font-weight: bold; font-size: 1.1em;">
            ${mov.tipo === 'entrada' ? '+' : '-'}${mov.quantidade}
          </div>
          <div class="item-detail">${dataFormatada}</div>
        </div>
      </li>
    `;
  }).join('');
}

carregarDashboard();