async function imprimirOS(osId) {
  try {
    const os = await window.api.obterOS(osId);
    
    const dataAbertura = new Date(os.data_abertura).toLocaleDateString("pt-BR");
    const dataFechamento = os.data_fechamento 
      ? new Date(os.data_fechamento).toLocaleDateString("pt-BR")
      : "-";

    const statusDisplay = os.status === 'pendente' ? 'EM ANDAMENTO' : os.status.toUpperCase();

    const printWindow = window.open('', '_blank');
    
    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>OS #${os.numero}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: Arial, sans-serif; 
            padding: 15px; 
            color: #333;
            font-size: 11px;
            max-width: 800px;
            margin: 0 auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #333;
          }
          .header-left h1 {
            font-size: 22px;
            color: #333;
            margin-bottom: 3px;
          }
          .header-left p {
            color: #666;
            font-size: 11px;
          }
          .header-right {
            text-align: right;
          }
          .os-numero {
            font-size: 24px;
            font-weight: bold;
            color: #333;
          }
          .os-status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 15px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            margin-top: 5px;
          }
          .os-status.pendente { background: #ffc107; color: #856404; }
          .os-status.fechada { background: #28a745; color: white; }
          .os-status.cancelada { background: #dc3545; color: white; }
          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
          }
          .info-box {
            padding: 12px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 3px solid #333;
          }
          .info-box h3 {
            font-size: 11px;
            color: #333;
            margin-bottom: 8px;
            text-transform: uppercase;
          }
          .info-row {
            display: flex;
            margin-bottom: 4px;
          }
          .info-label {
            width: 80px;
            font-size: 10px;
            color: #666;
          }
          .info-value {
            flex: 1;
            font-size: 11px;
            font-weight: 500;
          }
          .section {
            margin-bottom: 15px;
          }
          .section-title {
            font-size: 12px;
            color: #333;
            margin-bottom: 8px;
            padding-bottom: 4px;
            border-bottom: 1px solid #ddd;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 6px 8px;
            text-align: left;
          }
          th {
            background-color: #333;
            color: white;
            font-weight: bold;
            font-size: 10px;
          }
          td { font-size: 10px; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .subtotal-row {
            background: #f8f9fa;
          }
          .totais-box {
            margin-top: 15px;
            padding: 12px;
            background: #f8f9fa;
            border-radius: 8px;
            border: 2px solid #333;
          }
          .totais-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
            border-bottom: 1px solid #eee;
          }
          .totais-row:last-child {
            border-bottom: none;
            padding-top: 8px;
            margin-top: 4px;
            border-top: 2px solid #333;
          }
          .totais-row .label {
            color: #666;
          }
          .totais-row .valor {
            font-weight: bold;
          }
          .totais-row:last-child .label,
          .totais-row:last-child .valor {
            font-size: 14px;
            color: #333;
          }
          .observacoes {
            margin-top: 15px;
            padding: 10px;
            background: #fff9e6;
            border-radius: 5px;
            border-left: 3px solid #ffc107;
          }
          .observacoes h4 {
            font-size: 10px;
            color: #856404;
            margin-bottom: 5px;
          }
          .observacoes p {
            font-size: 10px;
            color: #333;
          }
          .assinaturas {
            margin-top: 40px;
            display: flex;
            justify-content: space-around;
          }
          .assinatura-box {
            text-align: center;
            width: 180px;
          }
          .assinatura-box hr {
            border: none;
            border-top: 1px solid #333;
            margin-bottom: 5px;
          }
          .assinatura-box span {
            font-size: 9px;
            color: #666;
          }
          .footer {
            margin-top: 25px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 9px;
            color: #666;
          }
          .datas-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            padding: 8px;
            background: #e9ecef;
            border-radius: 5px;
          }
          .data-item {
            text-align: center;
          }
          .data-item .label {
            font-size: 9px;
            color: #666;
            text-transform: uppercase;
          }
          .data-item .valor {
            font-size: 11px;
            font-weight: bold;
          }
          .tecnico-tag {
            background: #e9ecef;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 9px;
            color: #666;
          }
          @media print {
            body { padding: 10mm; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="header-left">
            <h1>OFICINA X</h1>
            <p>Ordem de Servico</p>
          </div>
          <div class="header-right">
            <div class="os-numero">OS #${os.numero}</div>
            <span class="os-status ${os.status}">${statusDisplay}</span>
          </div>
        </div>

        <div class="datas-info">
          <div class="data-item">
            <div class="label">Data Abertura</div>
            <div class="valor">${dataAbertura}</div>
          </div>
          <div class="data-item">
            <div class="label">Data Fechamento</div>
            <div class="valor">${dataFechamento}</div>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-box">
            <h3>Cliente</h3>
            <div class="info-row">
              <span class="info-label">Nome:</span>
              <span class="info-value">${os.cliente_nome}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Documento:</span>
              <span class="info-value">${os.cliente_documento || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Telefone:</span>
              <span class="info-value">${os.cliente_telefone || '-'}</span>
            </div>
          </div>
          <div class="info-box">
            <h3>Veiculo</h3>
            <div class="info-row">
              <span class="info-label">Placa:</span>
              <span class="info-value">${os.veiculo_placa}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Veiculo:</span>
              <span class="info-value">${os.veiculo_marca} ${os.veiculo_modelo}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Ano:</span>
              <span class="info-value">${os.veiculo_ano || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Cor:</span>
              <span class="info-value">${os.veiculo_cor || '-'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">KM:</span>
              <span class="info-value">${os.quilometragem ? os.quilometragem.toLocaleString('pt-BR') + ' km' : '-'}</span>
            </div>
          </div>
        </div>

        ${os.servicos && os.servicos.length > 0 ? `
        <div class="section">
          <h3 class="section-title">Servicos</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 50%">Descricao</th>
                <th>Tecnico</th>
                <th class="text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${os.servicos.map(s => `
                <tr>
                  <td>${s.descricao}</td>
                  <td>${s.tecnico || '-'}</td>
                  <td class="text-right">R$ ${parseFloat(s.valor).toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr class="subtotal-row">
                <td colspan="2" class="text-right"><strong>Subtotal Servicos:</strong></td>
                <td class="text-right"><strong>R$ ${(os.total_servicos || 0).toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        ` : ''}

        ${os.pecas && os.pecas.length > 0 ? `
        <div class="section">
          <h3 class="section-title">Pecas</h3>
          <table>
            <thead>
              <tr>
                <th style="width: 40%">Descricao</th>
                <th class="text-center">Qtd</th>
                <th class="text-right">Valor Unit.</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${os.pecas.map(p => `
                <tr>
                  <td>${p.peca_descricao}</td>
                  <td class="text-center">${p.quantidade}</td>
                  <td class="text-right">R$ ${parseFloat(p.valor_unitario).toFixed(2)}</td>
                  <td class="text-right">R$ ${parseFloat(p.valor_total).toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr class="subtotal-row">
                <td colspan="3" class="text-right"><strong>Subtotal Pecas:</strong></td>
                <td class="text-right"><strong>R$ ${(os.total_pecas || 0).toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        ` : ''}

        <div class="totais-box">
          <div class="totais-row">
            <span class="label">Total Servicos:</span>
            <span class="valor">R$ ${(os.total_servicos || 0).toFixed(2)}</span>
          </div>
          <div class="totais-row">
            <span class="label">Total Pecas:</span>
            <span class="valor">R$ ${(os.total_pecas || 0).toFixed(2)}</span>
          </div>
          <div class="totais-row">
            <span class="label">TOTAL GERAL:</span>
            <span class="valor">R$ ${(os.total_geral || 0).toFixed(2)}</span>
          </div>
        </div>

        ${os.observacoes ? `
        <div class="observacoes">
          <h4>Observacoes</h4>
          <p>${os.observacoes}</p>
        </div>
        ` : ''}

        ${os.forma_pagamento ? `
        <div style="margin-top: 15px; padding: 12px; background: #f8f9fa; border-radius: 8px; border: 1px solid #ddd;">
          <strong>Forma de Pagamento:</strong> ${os.forma_pagamento}${os.parcelas > 1 ? ` em ${os.parcelas}x de R$ ${(os.total_geral / os.parcelas).toFixed(2)}` : ''}
        </div>
        ` : ''}

        <div class="assinaturas">
          <div class="assinatura-box">
            <hr>
            <span>Responsavel Tecnico</span>
          </div>
          <div class="assinatura-box">
            <hr>
            <span>Cliente</span>
          </div>
        </div>

        <div class="footer">
          <p>Documento impresso em ${new Date().toLocaleDateString("pt-BR")} as ${new Date().toLocaleTimeString("pt-BR")}</p>
          <p>OFICINA X - Sistema de Gestao de Oficina</p>
        </div>

        <div class="no-print" style="position: fixed; bottom: 20px; right: 20px; display: flex; gap: 10px;">
          <button onclick="window.print()" style="padding: 12px 24px; font-size: 16px; background: #333; color: white; border: none; border-radius: 8px; cursor: pointer;">
            Imprimir
          </button>
          <button onclick="window.close()" style="padding: 12px 24px; font-size: 16px; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer;">
            Fechar
          </button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();

  } catch (error) {
    console.error("Erro ao imprimir OS:", error);
    showToast("Erro ao imprimir OS: " + error.message, 'error');
  }
}