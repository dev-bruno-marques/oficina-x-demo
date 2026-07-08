// OFICINA X - Dados de Demonstracao
// Carregados automaticamente na primeira visita

(function() {
  if (localStorage.getItem('demo_loaded')) return;

  const hoje = new Date();
  const hojeStr = hoje.toISOString().split('T')[0];
  const mesStr = String(hoje.getMonth() + 1).padStart(2, '0');
  const anoStr = String(hoje.getFullYear());

  function d(dias) {
    const dt = new Date(hoje);
    dt.setDate(dt.getDate() + dias);
    return dt.toISOString().split('T')[0];
  }
  function dt(dias) {
    const dd = new Date(hoje);
    dd.setDate(dd.getDate() + dias);
    return dd.toISOString();
  }

  const clientes = [
    { id: 1, nome: 'Carlos Silva', documento: '123.456.789-00', telefone: '(11) 98765-4321', email: 'carlos@email.com', endereco: 'Rua das Flores, 123 - Centro', observacoes: '', criado_em: dt(-30) },
    { id: 2, nome: 'Maria Oliveira', documento: '987.654.321-00', telefone: '(11) 91234-5678', email: 'maria@email.com', endereco: 'Av. Brasil, 456 - Jardim', observacoes: 'Cliente VIP', criado_em: dt(-25) },
    { id: 3, nome: 'Joao Santos', documento: '456.789.123-00', telefone: '(11) 99876-5432', email: '', endereco: 'Rua Sao Paulo, 789', observacoes: '', criado_em: dt(-20) },
    { id: 4, nome: 'Ana Costa', documento: '321.654.987-00', telefone: '(11) 93456-7890', email: 'ana@email.com', endereco: 'Rua Minas Gerais, 321', observacoes: 'Preferencia por atendimento manha', criado_em: dt(-15) },
    { id: 5, nome: 'Pedro Almeida', documento: '12.345.678/0001-90', telefone: '(11) 92345-6789', email: 'pedro@empresa.com', endereco: 'Av. Industrial, 1000', observacoes: 'Frota corporativa', criado_em: dt(-10) }
  ];

  const veiculos = [
    { id: 1, cliente_id: 1, placa: 'ABC-1234', marca: 'Volkswagen', modelo: 'Gol', ano: '2019', cor: 'Branco', observacoes: '', criado_em: dt(-30) },
    { id: 2, cliente_id: 1, placa: 'DEF-5678', marca: 'Fiat', modelo: 'Uno', ano: '2020', cor: 'Prata', observacoes: 'Carro da esposa', criado_em: dt(-28) },
    { id: 3, cliente_id: 2, placa: 'GHI-9012', marca: 'Chevrolet', modelo: 'Onix', ano: '2022', cor: 'Preto', observacoes: '', criado_em: dt(-25) },
    { id: 4, cliente_id: 3, placa: 'JKL-3456', marca: 'Ford', modelo: 'Ka', ano: '2018', cor: 'Vermelho', observacoes: '', criado_em: dt(-20) },
    { id: 5, cliente_id: 4, placa: 'MNO-7890', marca: 'Hyundai', modelo: 'HB20', ano: '2023', cor: 'Azul', observacoes: '', criado_em: dt(-15) },
    { id: 6, cliente_id: 4, placa: 'PQR-1122', marca: 'Toyota', modelo: 'Corolla', ano: '2021', cor: 'Prata', observacoes: '', criado_em: dt(-14) },
    { id: 7, cliente_id: 5, placa: 'STU-3344', marca: 'Fiat', modelo: 'Toro', ano: '2022', cor: 'Cinza', observacoes: 'Veiculo da empresa', criado_em: dt(-10) },
    { id: 8, cliente_id: 5, placa: 'VWX-5566', marca: 'Renault', modelo: 'Duster', ano: '2021', cor: 'Branco', observacoes: '', criado_em: dt(-9) }
  ];

  const pecas = [
    { id: 1, codigoInterno: 1, descricao: 'Filtro de Oleo', aplicacao: 'Universal', marca: 'Tecfil', fornecedor: 'Dist. Central', prateleira: 'A1', codigoMarca: 'PH6017', quantidade: 25, estoqueMinimo: 10, valorCusto: 12.00, valorVenda: 25.00 },
    { id: 2, codigoInterno: 2, descricao: 'Filtro de Ar', aplicacao: 'Gol/Voyage/Saveiro', marca: 'Mann', fornecedor: 'Dist. Central', prateleira: 'A2', codigoMarca: 'C2443', quantidade: 15, estoqueMinimo: 5, valorCusto: 18.00, valorVenda: 35.00 },
    { id: 3, codigoInterno: 3, descricao: 'Pastilha de Freio Dianteira', aplicacao: 'Onix/Prisma', marca: 'Frasle', fornecedor: 'Auto Pecas SP', prateleira: 'B1', codigoMarca: 'PD1440', quantidade: 8, estoqueMinimo: 5, valorCusto: 45.00, valorVenda: 89.90 },
    { id: 4, codigoInterno: 4, descricao: 'Amortecedor Dianteiro', aplicacao: 'HB20', marca: 'Cofap', fornecedor: 'Auto Pecas SP', prateleira: 'C1', codigoMarca: 'MP32877', quantidade: 4, estoqueMinimo: 2, valorCusto: 180.00, valorVenda: 320.00 },
    { id: 5, codigoInterno: 5, descricao: 'Oleo Motor 5W30 (Litro)', aplicacao: 'Universal', marca: 'Mobil', fornecedor: 'Dist. Lubrificantes', prateleira: 'D1', codigoMarca: 'SUP5W30', quantidade: 50, estoqueMinimo: 20, valorCusto: 22.00, valorVenda: 38.00 },
    { id: 6, codigoInterno: 6, descricao: 'Vela de Ignicao', aplicacao: 'Gol/Fox/Polo', marca: 'NGK', fornecedor: 'Dist. Central', prateleira: 'A3', codigoMarca: 'BKR6E', quantidade: 20, estoqueMinimo: 10, valorCusto: 15.00, valorVenda: 28.00 },
    { id: 7, codigoInterno: 7, descricao: 'Correia Dentada', aplicacao: 'Palio/Siena 1.0', marca: 'Gates', fornecedor: 'Auto Pecas SP', prateleira: 'B2', codigoMarca: '5PK890', quantidade: 6, estoqueMinimo: 3, valorCusto: 35.00, valorVenda: 65.00 },
    { id: 8, codigoInterno: 8, descricao: 'Bateria 60Ah', aplicacao: 'Universal', marca: 'Moura', fornecedor: 'Baterias Express', prateleira: 'E1', codigoMarca: 'M60GD', quantidade: 3, estoqueMinimo: 2, valorCusto: 280.00, valorVenda: 450.00 },
    { id: 9, codigoInterno: 9, descricao: 'Disco de Freio Dianteiro', aplicacao: 'Ka/Fiesta', marca: 'Fremax', fornecedor: 'Auto Pecas SP', prateleira: 'B3', codigoMarca: 'BD5651', quantidade: 2, estoqueMinimo: 2, valorCusto: 85.00, valorVenda: 150.00 },
    { id: 10, codigoInterno: 10, descricao: 'Fluido de Freio DOT4', aplicacao: 'Universal', marca: 'Bosch', fornecedor: 'Dist. Central', prateleira: 'D2', codigoMarca: 'DOT4500', quantidade: 12, estoqueMinimo: 5, valorCusto: 18.00, valorVenda: 32.00 },
    { id: 11, codigoInterno: 11, descricao: 'Palheta Limpador', aplicacao: 'Corolla 2020+', marca: 'Bosch', fornecedor: 'Dist. Central', prateleira: 'A4', codigoMarca: 'AE050', quantidade: 1, estoqueMinimo: 3, valorCusto: 35.00, valorVenda: 60.00 },
    { id: 12, codigoInterno: 12, descricao: 'Lampada Farol H4', aplicacao: 'Universal', marca: 'Philips', fornecedor: 'Dist. Central', prateleira: 'A5', codigoMarca: 'H4RP', quantidade: 10, estoqueMinimo: 5, valorCusto: 20.00, valorVenda: 40.00 }
  ];

  const movimentacoes = [
    { id: 1, peca_id: 1, peca_descricao: 'Filtro de Oleo', tipo: 'entrada', quantidade: 30, motivo: 'Compra fornecedor', usuario: 'Admin', criado_em: dt(-20) },
    { id: 2, peca_id: 5, peca_descricao: 'Oleo Motor 5W30 (Litro)', tipo: 'entrada', quantidade: 60, motivo: 'Reposicao estoque', usuario: 'Admin', criado_em: dt(-18) },
    { id: 3, peca_id: 1, peca_descricao: 'Filtro de Oleo', tipo: 'saida', quantidade: 5, motivo: 'Uso em OS', usuario: 'Admin', criado_em: dt(-10) },
    { id: 4, peca_id: 5, peca_descricao: 'Oleo Motor 5W30 (Litro)', tipo: 'saida', quantidade: 10, motivo: 'Uso em OS', usuario: 'Admin', criado_em: dt(-10) }
  ];

  const ordens_servico = [
    { id: 1, numero: 1, cliente_id: 1, veiculo_id: 1, quilometragem: 45000, status: 'fechada', data_abertura: dt(-15), data_fechamento: dt(-14), observacoes: 'Revisao completa', total_servicos: 250.00, total_pecas: 139.00, total_geral: 389.00, forma_pagamento: 'PIX', parcelas: 1 },
    { id: 2, numero: 2, cliente_id: 2, veiculo_id: 3, quilometragem: 32000, status: 'fechada', data_abertura: dt(-10), data_fechamento: dt(-9), observacoes: '', total_servicos: 89.90, total_pecas: 89.90, total_geral: 179.80, forma_pagamento: 'Cartao Credito', parcelas: 3 },
    { id: 3, numero: 3, cliente_id: 3, veiculo_id: 4, quilometragem: 78000, status: 'pendente', data_abertura: dt(-2), data_fechamento: null, observacoes: 'Cliente vai trazer peca', total_servicos: 150.00, total_pecas: 150.00, total_geral: 300.00, forma_pagamento: null, parcelas: 1 },
    { id: 4, numero: 4, cliente_id: 4, veiculo_id: 5, quilometragem: 15000, status: 'fechada', data_abertura: dt(-7), data_fechamento: dt(-6), observacoes: '', total_servicos: 450.00, total_pecas: 320.00, total_geral: 770.00, forma_pagamento: 'Dinheiro', parcelas: 1 },
    { id: 5, numero: 5, cliente_id: 1, veiculo_id: 2, quilometragem: 62000, status: 'cancelada', data_abertura: dt(-5), data_fechamento: null, observacoes: 'Cliente cancelou', total_servicos: 0, total_pecas: 0, total_geral: 0, forma_pagamento: null, parcelas: 1 }
  ];

  const os_servicos = [
    { id: 1, os_id: 1, descricao: 'Troca de oleo e filtro', tecnico: 'Marcos', valor: 80.00 },
    { id: 2, os_id: 1, descricao: 'Alinhamento e balanceamento', tecnico: 'Marcos', valor: 120.00 },
    { id: 3, os_id: 1, descricao: 'Revisao geral', tecnico: 'Joao', valor: 50.00 },
    { id: 4, os_id: 2, descricao: 'Troca de pastilha de freio', tecnico: 'Marcos', valor: 89.90 },
    { id: 5, os_id: 3, descricao: 'Troca de disco e pastilha', tecnico: 'Joao', valor: 150.00 },
    { id: 6, os_id: 4, descricao: 'Troca de amortecedor dianteiro', tecnico: 'Marcos', valor: 200.00 },
    { id: 7, os_id: 4, descricao: 'Geometria completa', tecnico: 'Marcos', valor: 150.00 },
    { id: 8, os_id: 4, descricao: 'Troca de oleo', tecnico: 'Joao', valor: 100.00 }
  ];

  const os_pecas = [
    { id: 1, os_id: 1, peca_id: 1, descricao: 'Filtro de Oleo', quantidade: 1, valor_unitario: 25.00, valor_total: 25.00 },
    { id: 2, os_id: 1, peca_id: 5, descricao: 'Oleo Motor 5W30 (Litro)', quantidade: 3, valor_unitario: 38.00, valor_total: 114.00 },
    { id: 3, os_id: 2, peca_id: 3, descricao: 'Pastilha de Freio Dianteira', quantidade: 1, valor_unitario: 89.90, valor_total: 89.90 },
    { id: 4, os_id: 3, peca_id: 9, descricao: 'Disco de Freio Dianteiro', quantidade: 1, valor_unitario: 150.00, valor_total: 150.00 },
    { id: 5, os_id: 4, peca_id: 4, descricao: 'Amortecedor Dianteiro', quantidade: 1, valor_unitario: 320.00, valor_total: 320.00 }
  ];

  const agendamentos = [
    { id: 1, cliente_id: 2, veiculo_id: 3, data: d(1), hora: '09:00', descricao: 'Revisao 30.000km', observacoes: '', status: 'agendado', criado_em: dt(-1) },
    { id: 2, cliente_id: 5, veiculo_id: 7, data: d(2), hora: '14:00', descricao: 'Troca de pneus', observacoes: 'Pneus ja encomendados', status: 'agendado', criado_em: dt(-1) },
    { id: 3, cliente_id: 1, veiculo_id: 1, data: d(0), hora: '10:30', descricao: 'Barulho na suspensao', observacoes: '', status: 'agendado', criado_em: dt(-2) },
    { id: 4, cliente_id: 4, veiculo_id: 6, data: d(-1), hora: '08:00', descricao: 'Troca de oleo', observacoes: '', status: 'concluido', criado_em: dt(-3) }
  ];

  localStorage.setItem('clientes', JSON.stringify(clientes));
  localStorage.setItem('veiculos', JSON.stringify(veiculos));
  localStorage.setItem('pecas', JSON.stringify(pecas));
  localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes));
  localStorage.setItem('ordens_servico', JSON.stringify(ordens_servico));
  localStorage.setItem('os_servicos', JSON.stringify(os_servicos));
  localStorage.setItem('os_pecas', JSON.stringify(os_pecas));
  localStorage.setItem('agendamentos', JSON.stringify(agendamentos));

  localStorage.setItem('nextId_clientes', '6');
  localStorage.setItem('nextId_veiculos', '9');
  localStorage.setItem('nextId_pecas', '13');
  localStorage.setItem('nextNum_pecas', '13');
  localStorage.setItem('nextId_movimentacoes', '5');
  localStorage.setItem('nextId_os', '6');
  localStorage.setItem('nextNum_os', '6');
  localStorage.setItem('nextId_os_servicos', '9');
  localStorage.setItem('nextId_os_pecas', '6');
  localStorage.setItem('nextId_agendamentos', '5');

  localStorage.setItem('demo_loaded', 'true');
  console.log('OFICINA X Demo: Dados de demonstracao carregados!');
})();
