const form = document.getElementById('formPeca');
const lista = document.getElementById('listaPecas');
const buscaInput = document.getElementById('buscaPeca');
const btnBuscar = document.getElementById('btnBuscarPeca');
const btnLimpar = document.getElementById('btnLimparBusca');
const btnCancelar = document.getElementById('btnCancelar');
const modal = document.getElementById('modalMovimentacao');
const formMovimentacao = document.getElementById('formMovimentacao');

let pecaEmEdicao = null;
let movimentacaoAtual = null;

async function carregarPecas() {
  const pecas = await window.api.listarPecas();
  renderizarLista(pecas);
}

function renderizarLista(pecas) {
  lista.innerHTML = '';

  if (pecas.length === 0) {
    lista.innerHTML = '<tr><td colspan="8" style="text-align:center;">Nenhuma peça cadastrada</td></tr>';
    return;
  }

  pecas.forEach(peca => {
    const tr = document.createElement('tr');
    const estoqueMin = peca.estoqueMinimo || 5;
    const qtdClass = peca.quantidade < estoqueMin ? 'low-stock' : '';
    
    tr.innerHTML = `
      <td>${peca.codigoInterno || '-'}</td>
      <td>${peca.descricao}</td>
      <td>${peca.aplicacao || '-'}</td>
      <td>${peca.marca || '-'}</td>
      <td>${peca.prateleira || '-'}</td>
      <td class="${qtdClass}">${peca.quantidade}</td>
      <td>R$ ${(peca.valorVenda || 0).toFixed(2)}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn btn-success" onclick="abrirModalEntrada(${peca.id}, '${peca.descricao.replace(/'/g, "\\'")}')">+ Entrada</button>
          <button class="action-btn btn-danger" onclick="abrirModalSaida(${peca.id}, '${peca.descricao.replace(/'/g, "\\'")}')">- Saída</button>
          <button class="action-btn btn-primary" onclick="editarPeca(${peca.id})">Editar</button>
          <button class="action-btn btn-secondary" onclick="excluirPeca(${peca.id})">Excluir</button>
        </div>
      </td>
    `;
    lista.appendChild(tr);
  });
}

form.addEventListener('submit', async (e) => { 
  e.preventDefault();

  const peca = {
    descricao: document.getElementById('descricao').value.trim(),
    aplicacao: document.getElementById('aplicacao').value.trim(),
    marca: document.getElementById('marca').value.trim(),
    fornecedor: document.getElementById('fornecedor').value.trim(),
    prateleira: document.getElementById('prateleira').value.trim(),
    codigoMarca: document.getElementById('codigoMarca').value.trim(),
    quantidade: Number(document.getElementById('quantidade').value) || 0,
    estoqueMinimo: parseInt(document.getElementById('estoqueMinimo').value, 10),
    valorCusto: Number(document.getElementById('valorCusto').value) || 0,
    valorVenda: Number(document.getElementById('valorVenda').value) || 0
  };

  if (!peca.descricao) {
    showToast('Descrição é obrigatória!', 'error');
    return;
  }

  console.log('Salvando peça:', peca);

  try {
    if (pecaEmEdicao) {
      console.log('Atualizando peça ID:', pecaEmEdicao);
      await window.api.atualizarPeca(pecaEmEdicao, peca);
      showToast('Peça atualizada com sucesso!', 'success');
      pecaEmEdicao = null;
      btnCancelar.style.display = 'none';
    } else {
      console.log('Criando nova peça');
      const resultado = await window.api.criarPeca(peca);
      console.log('Peça criada:', resultado);
      showToast('Peça cadastrada com sucesso!', 'success');
    }
    
    form.reset();
    document.getElementById('estoqueMinimo').value = '5';
    await carregarPecas();
    refocusApp();
  } catch (error) {
    console.error('Erro completo ao salvar peça:', error);
    showToast('Erro ao salvar peça: ' + error, 'error');
  }
});

btnCancelar.addEventListener('click', () => {
  form.reset();
  pecaEmEdicao = null;
  btnCancelar.style.display = 'none';
});

window.editarPeca = async (id) => {
  const pecas = await window.api.listarPecas();
  const peca = pecas.find(p => p.id === id);
  if (!peca) return;

  document.getElementById('descricao').value = peca.descricao;
  document.getElementById('aplicacao').value = peca.aplicacao || '';
  document.getElementById('marca').value = peca.marca || '';
  document.getElementById('fornecedor').value = peca.fornecedor || '';
  document.getElementById('prateleira').value = peca.prateleira || '';
  document.getElementById('codigoMarca').value = peca.codigoMarca || '';
  document.getElementById('quantidade').value = peca.quantidade;
  document.getElementById('estoqueMinimo').value = peca.estoqueMinimo != null ? peca.estoqueMinimo : 5;
  document.getElementById('valorCusto').value = peca.valorCusto || 0;
  document.getElementById('valorVenda').value = peca.valorVenda || 0;

  pecaEmEdicao = id;
  btnCancelar.style.display = 'inline-block';
  window.scrollTo(0, 0);
};

window.excluirPeca = async (id) => {
  if (!confirm('Deseja realmente excluir esta peça?')) return;
  
  try {
    await window.api.excluirPeca(id);
    showToast('Peça excluída com sucesso!', 'success');
    carregarPecas();
    refocusApp();
  } catch (error) {
    showToast('Erro ao excluir peça: ' + error, 'error');
  }
};

btnBuscar.addEventListener('click', async () => {
  const termo = buscaInput.value.trim();
  if (!termo) {
    carregarPecas();
    return;
  }

  try {
    const resultado = await window.api.buscarPecas(termo);
    renderizarLista(resultado);
  } catch (error) {
    showToast('Erro ao buscar peças: ' + error, 'error');
  }
});

btnLimpar.addEventListener('click', () => {
  buscaInput.value = '';
  carregarPecas();
});

buscaInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    btnBuscar.click();
  }
});

window.abrirModalEntrada = (pecaId, pecaNome) => {
  movimentacaoAtual = { pecaId, tipo: 'entrada' };
  document.getElementById('modalTitle').textContent = 'Entrada de Estoque';
  document.getElementById('modalPecaNome').value = pecaNome;
  document.getElementById('modalQuantidade').value = '';
  document.getElementById('modalMotivo').value = '';
  modal.style.display = 'block';
};

window.abrirModalSaida = (pecaId, pecaNome) => {
  movimentacaoAtual = { pecaId, tipo: 'saida' };
  document.getElementById('modalTitle').textContent = 'Saída de Estoque';
  document.getElementById('modalPecaNome').value = pecaNome;
  document.getElementById('modalQuantidade').value = '';
  document.getElementById('modalMotivo').value = '';
  modal.style.display = 'block';
};

window.fecharModal = () => {
  modal.style.display = 'none';
  movimentacaoAtual = null;
  refocusApp();
};

document.querySelector('.close').addEventListener('click', window.fecharModal);

window.addEventListener('click', (e) => {
  if (e.target === modal) {
    window.fecharModal();
  }
});

formMovimentacao.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  if (!movimentacaoAtual) return;

  const quantidade = Number(document.getElementById('modalQuantidade').value);
  const motivo = document.getElementById('modalMotivo').value;

  try {
    if (movimentacaoAtual.tipo === 'entrada') {
      await window.api.entradaEstoque(movimentacaoAtual.pecaId, quantidade, motivo, 'Usuário');
      showToast('Entrada registrada com sucesso!', 'success');
    } else {
      await window.api.saidaEstoque(movimentacaoAtual.pecaId, quantidade, motivo, 'Usuário');
      showToast('Saída registrada com sucesso!', 'success');
    }
    
    window.fecharModal();
    carregarPecas();
  } catch (error) {
    showToast('Erro: ' + error, 'error');
  }
});

carregarPecas();
