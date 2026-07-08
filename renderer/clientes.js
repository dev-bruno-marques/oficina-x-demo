const lista = document.getElementById('listaClientes');
const form = document.getElementById('formCliente');
const buscaInput = document.getElementById('buscaCliente');
const btnBuscar = document.getElementById('btnBuscarCliente');
const btnLimpar = document.getElementById('btnLimparBusca');
const btnCancelar = document.getElementById('btnCancelar');

let clienteEmEdicao = null;

async function carregarClientes() {
  const clientes = await window.api.listarClientes();
  renderizarLista(clientes);
}

function renderizarLista(clientes) {
  lista.innerHTML = '';

  if (clientes.length === 0) {
    lista.innerHTML = '<tr><td colspan="5" style="text-align:center;">Nenhum cliente cadastrado</td></tr>';
    return;
  }

  clientes.forEach(cliente => {
    const tr = document.createElement('tr');
    
    tr.innerHTML = `
      <td>${cliente.nome}</td>
      <td>${cliente.documento || '-'}</td>
      <td>${cliente.telefone || '-'}</td>
      <td>${cliente.email || '-'}</td>
      <td>
        <div class="action-buttons">
          <button class="action-btn btn-primary" onclick="editarCliente(${cliente.id})">Editar</button>
          <button class="action-btn btn-danger" onclick="excluirCliente(${cliente.id})">Excluir</button>
        </div>
      </td>
    `;
    lista.appendChild(tr);
  });
}

form.addEventListener('submit', async (e) => { 
  e.preventDefault();

  const cliente = {
    nome: document.getElementById('nome').value.trim(),
    documento: document.getElementById('documento').value.trim(),
    telefone: document.getElementById('telefone').value.trim(),
    email: document.getElementById('email').value.trim(),
    endereco: document.getElementById('endereco').value.trim(),
    observacoes: document.getElementById('observacoes').value.trim()
  };

  if (!cliente.nome) {
    showToast('Nome é obrigatório', 'error');
    return;
  }

  try {
    if (clienteEmEdicao) {
      await window.api.atualizarCliente(clienteEmEdicao, cliente);
      showToast('Cliente atualizado com sucesso!', 'success');
      clienteEmEdicao = null;
      btnCancelar.style.display = 'none';
    } else {
      await window.api.criarCliente(cliente);
      showToast('Cliente cadastrado com sucesso!', 'success');
    }
    
    form.reset();
    carregarClientes();
    refocusApp();
  } catch (error) {
    showToast('Erro ao salvar cliente: ' + error, 'error');
  }
});

btnCancelar.addEventListener('click', () => {
  form.reset();
  clienteEmEdicao = null;
  btnCancelar.style.display = 'none';
});

window.editarCliente = async (id) => {
  const clientes = await window.api.listarClientes();
  const cliente = clientes.find(c => c.id === id);
  if (!cliente) return;

  document.getElementById('nome').value = cliente.nome;
  document.getElementById('documento').value = cliente.documento || '';
  document.getElementById('telefone').value = cliente.telefone || '';
  document.getElementById('email').value = cliente.email || '';
  document.getElementById('endereco').value = cliente.endereco || '';
  document.getElementById('observacoes').value = cliente.observacoes || '';

  clienteEmEdicao = id;
  btnCancelar.style.display = 'inline-block';
  window.scrollTo(0, 0);
};

window.excluirCliente = async (id) => {
  if (!confirm('Deseja realmente excluir este cliente?')) return;
  
  try {
    await window.api.excluirCliente(id);
    showToast('Cliente excluído com sucesso!', 'success');
    carregarClientes();
    refocusApp();
  } catch (error) {
    showToast('Erro ao excluir cliente: ' + error, 'error');
  }
};

btnBuscar.addEventListener('click', async () => {
  const termo = buscaInput.value.trim();
  if (!termo) {
    carregarClientes();
    return;
  }

  try {
    const resultado = await window.api.buscarClientes(termo);
    renderizarLista(resultado);
  } catch (error) {
    showToast('Erro ao buscar clientes: ' + error, 'error');
  }
});

btnLimpar.addEventListener('click', () => {
  buscaInput.value = '';
  carregarClientes();
});

buscaInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    btnBuscar.click();
  }
});

carregarClientes();