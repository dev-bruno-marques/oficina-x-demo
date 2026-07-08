const formVeiculo = document.getElementById('formVeiculo');
const clienteIdInput = document.getElementById('cliente');
const buscaClienteInput = document.getElementById('buscaClienteVeiculo');
const resultadoBuscaCliente = document.getElementById('resultadoBuscaClienteVeiculo');
const listaVeiculos = document.getElementById('listaVeiculos');
const buscaInput = document.getElementById('buscaVeiculo');
const btnBuscar = document.getElementById('btnBuscarVeiculo');
const btnLimpar = document.getElementById('btnLimparBusca');
const btnCancelar = document.getElementById('btnCancelar');

let veiculoEmEdicao = null;
let todosVeiculos = [];
let todosClientes = [];
let clienteSelecionadoId = null;

async function carregarClientes() {
  todosClientes = await window.api.listarClientes();
}

buscaClienteInput.addEventListener('input', (e) => {
  const termo = e.target.value.trim().toLowerCase();
  resultadoBuscaCliente.innerHTML = '';
  
  if (termo.length < 1) {
    resultadoBuscaCliente.classList.remove('show');
    return;
  }

  const clientesFiltrados = todosClientes.filter(c => 
    c.nome.toLowerCase().includes(termo) || 
    (c.documento && c.documento.includes(termo)) ||
    (c.telefone && c.telefone.includes(termo))
  ).slice(0, 8);

  if (clientesFiltrados.length === 0) {
    resultadoBuscaCliente.innerHTML = '<div class="autocomplete-item">Nenhum cliente encontrado</div>';
    resultadoBuscaCliente.classList.add('show');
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
    resultadoBuscaCliente.appendChild(div);
  });

  resultadoBuscaCliente.classList.add('show');
});

function selecionarCliente(cliente) {
  clienteSelecionadoId = cliente.id;
  clienteIdInput.value = cliente.id;
  buscaClienteInput.value = cliente.nome;
  resultadoBuscaCliente.classList.remove('show');
}

document.addEventListener('click', (e) => {
  if (!resultadoBuscaCliente.contains(e.target) && e.target !== buscaClienteInput) {
    resultadoBuscaCliente.classList.remove('show');
  }
});

async function carregarTodosVeiculos() {
  const clientes = await window.api.listarClientes();
  todosVeiculos = [];

  for (const cliente of clientes) {
    const veiculos = await window.api.listarVeiculosPorCliente(cliente.id);
    veiculos.forEach(v => {
      todosVeiculos.push({ ...v, nomeCliente: cliente.nome });
    });
  }

  renderizarLista(todosVeiculos);
}

function renderizarLista(veiculos) {
  listaVeiculos.innerHTML = '';

  if (veiculos.length === 0) {
    listaVeiculos.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhum veículo cadastrado</td></tr>';
    return;
  }

  veiculos.forEach(veiculo => {
    const tr = document.createElement('tr');
    
    tr.innerHTML = `
      <td>${veiculo.placa}</td>
      <td>${veiculo.marca}</td>
      <td>${veiculo.modelo}</td>
      <td>${veiculo.ano || '-'}</td>
      <td>${veiculo.nomeCliente}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn btn-primary" onclick="editarVeiculo(${veiculo.id})">Editar</button>
          <button class="action-btn btn-danger" onclick="excluirVeiculo(${veiculo.id})">Excluir</button>
        </div>
      </td>
    `;
    listaVeiculos.appendChild(tr);
  });
}

formVeiculo.addEventListener('submit', async (e) => { 
  e.preventDefault();

  const veiculo = {
    cliente_id: clienteIdInput.value,
    placa: document.getElementById('placa').value.trim().toUpperCase(),
    marca: document.getElementById('marca').value.trim(),
    modelo: document.getElementById('modelo').value.trim(),
    ano: document.getElementById('ano').value.trim(),
    cor: document.getElementById('cor').value.trim(),
    observacoes: document.getElementById('observacoes').value.trim()
  };

  if (!veiculo.cliente_id) {
    showToast('Selecione um cliente', 'error');
    return;
  }

  if (!veiculo.placa || !veiculo.marca || !veiculo.modelo) {
    showToast('Placa, marca e modelo são obrigatórios', 'error');
    return;
  }

  try {
    if (veiculoEmEdicao) {
      await window.api.atualizarVeiculo(veiculoEmEdicao, veiculo);
      showToast('Veículo atualizado com sucesso!', 'success');
      veiculoEmEdicao = null;
      btnCancelar.style.display = 'none';
    } else {
      await window.api.criarVeiculo(veiculo);
      showToast('Veículo cadastrado com sucesso!', 'success');
    }
    
    formVeiculo.reset();
    buscaClienteInput.value = '';
    clienteSelecionadoId = null;
    carregarTodosVeiculos();
    refocusApp();
  } catch (error) {
    showToast('Erro ao salvar veículo: ' + error, 'error');
  }
});

btnCancelar.addEventListener('click', () => {
  formVeiculo.reset();
  buscaClienteInput.value = '';
  clienteSelecionadoId = null;
  veiculoEmEdicao = null;
  btnCancelar.style.display = 'none';
});

window.editarVeiculo = async (id) => {
  const veiculo = todosVeiculos.find(v => v.id === id);
  if (!veiculo) return;

  clienteIdInput.value = veiculo.cliente_id;
  clienteSelecionadoId = veiculo.cliente_id;
  buscaClienteInput.value = veiculo.nomeCliente;
  document.getElementById('placa').value = veiculo.placa;
  document.getElementById('marca').value = veiculo.marca;
  document.getElementById('modelo').value = veiculo.modelo;
  document.getElementById('ano').value = veiculo.ano || '';
  document.getElementById('cor').value = veiculo.cor || '';
  document.getElementById('observacoes').value = veiculo.observacoes || '';

  veiculoEmEdicao = id;
  btnCancelar.style.display = 'inline-block';
  window.scrollTo(0, 0);
};

window.excluirVeiculo = async (id) => {
  if (!confirm('Deseja realmente excluir este veículo?')) return;
  
  try {
    await window.api.excluirVeiculo(id);
    showToast('Veículo excluído com sucesso!', 'success');
    carregarTodosVeiculos();
    refocusApp();
  } catch (error) {
    showToast('Erro ao excluir veículo: ' + error, 'error');
  }
};

btnBuscar.addEventListener('click', async () => {
  const termo = buscaInput.value.trim().toLowerCase();
  if (!termo) {
    carregarTodosVeiculos();
    return;
  }

  const resultado = todosVeiculos.filter(v =>
    v.placa.toLowerCase().includes(termo) ||
    v.marca.toLowerCase().includes(termo) ||
    v.modelo.toLowerCase().includes(termo) ||
    v.nomeCliente.toLowerCase().includes(termo)
  );
  
  renderizarLista(resultado);
});

btnLimpar.addEventListener('click', () => {
  buscaInput.value = '';
  carregarTodosVeiculos();
});

buscaInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    btnBuscar.click();
  }
});

carregarClientes();
carregarTodosVeiculos();