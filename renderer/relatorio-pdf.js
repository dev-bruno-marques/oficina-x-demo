async function gerarRelatorioPDF() {
  try {
    const mes = parseInt(document.getElementById("filtroMes").value);
    const ano = parseInt(document.getElementById("filtroAno").value);
    const nomeMes = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ][mes];

    const todasOS = await window.api.listarOS();
    
    const osFiltradas = todasOS.filter((os) => {
      if (os.status !== "fechada" || !os.data_fechamento) return false;
      const dataFechamento = new Date(os.data_fechamento);
      return (
        dataFechamento.getMonth() === mes &&
        dataFechamento.getFullYear() === ano
      );
    });

    const faturamentoTotal = osFiltradas.reduce((sum, os) => sum + (os.total_geral || 0), 0);
    const totalServicos = osFiltradas.reduce((sum, os) => sum + (os.total_servicos || 0), 0);
    const totalPecas = osFiltradas.reduce((sum, os) => sum + (os.total_pecas || 0), 0);
    const mediaOS = osFiltradas.length > 0 ? faturamentoTotal / osFiltradas.length : 0;

    const printWindow = window.open('', '_blank');
    
    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Relatório Mensal - ${nomeMes}/${ano}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: Arial, sans-serif; 
            padding: 20px; 
            color: #333;
            font-size: 12px;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 15px;
            border-bottom: 2px solid #6d6464;
          }
          .header h1 {
            font-size: 24px;
            color: #6d6464;
            margin-bottom: 5px;
          }
          .header p {
            color: #666;
            font-size: 14px;
          }
          .periodo {
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 20px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
          }
          .resumo-cards {
            display: flex;
            justify-content: space-between;
            gap: 15px;
            margin-bottom: 30px;
          }
          .resumo-card {
            flex: 1;
            padding: 15px;
            text-align: center;
            border-radius: 8px;
            border: 1px solid #ddd;
          }
          .resumo-card.faturamento { background: #d4edda; border-color: #28a745; }
          .resumo-card.servicos { background: #e7e3ff; border-color: #6d6464; }
          .resumo-card.pecas { background: #f5e6ff; border-color: #202020; }
          .resumo-card.media { background: #fff3cd; border-color: #ffc107; }
          .resumo-card .label {
            font-size: 10px;
            text-transform: uppercase;
            color: #666;
            margin-bottom: 5px;
          }
          .resumo-card .valor {
            font-size: 18px;
            font-weight: bold;
          }
          .resumo-card.faturamento .valor { color: #28a745; }
          .resumo-card.servicos .valor { color: #6d6464; }
          .resumo-card.pecas .valor { color: #202020; }
          .resumo-card.media .valor { color: #856404; }
          .section-title {
            font-size: 14px;
            color: #6d6464;
            margin-bottom: 10px;
            padding-bottom: 5px;
            border-bottom: 1px solid #ddd;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #6d6464;
            color: white;
            font-weight: bold;
            font-size: 11px;
          }
          td { font-size: 11px; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .total-row {
            background: #f8f9fa;
            font-weight: bold;
          }
          .total-row td { font-size: 12px; }
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 10px;
            color: #666;
          }
          @media print {
            body { padding: 10mm; }
            .resumo-cards { page-break-inside: avoid; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>OFICINA X</h1>
          <p>Relatorio Financeiro Mensal</p>
        </div>
        
        <div class="periodo">
          ${nomeMes} de ${ano}
        </div>

        <div class="resumo-cards">
          <div class="resumo-card faturamento">
            <div class="label">Faturamento Total</div>
            <div class="valor">R$ ${faturamentoTotal.toFixed(2)}</div>
          </div>
          <div class="resumo-card servicos">
            <div class="label">Total Servicos</div>
            <div class="valor">R$ ${totalServicos.toFixed(2)}</div>
          </div>
          <div class="resumo-card pecas">
            <div class="label">Total Pecas</div>
            <div class="valor">R$ ${totalPecas.toFixed(2)}</div>
          </div>
          <div class="resumo-card media">
            <div class="label">Media por OS</div>
            <div class="valor">R$ ${mediaOS.toFixed(2)}</div>
          </div>
        </div>

        <h3 class="section-title">Detalhamento das Ordens de Servico (${osFiltradas.length} OS)</h3>
        
        <table>
          <thead>
            <tr>
              <th>OS</th>
              <th>Cliente</th>
              <th>Veiculo</th>
              <th>Data Fechamento</th>
              <th class="text-right">Servicos</th>
              <th class="text-right">Pecas</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${osFiltradas.length > 0 ? osFiltradas.map(os => {
              const dataFechamento = new Date(os.data_fechamento);
              const dataFormatada = dataFechamento.toLocaleDateString("pt-BR");
              return `
                <tr>
                  <td class="text-center">#${os.numero}</td>
                  <td>${os.cliente_nome}</td>
                  <td>${os.veiculo_placa} - ${os.veiculo_marca} ${os.veiculo_modelo}</td>
                  <td class="text-center">${dataFormatada}</td>
                  <td class="text-right">R$ ${(os.total_servicos || 0).toFixed(2)}</td>
                  <td class="text-right">R$ ${(os.total_pecas || 0).toFixed(2)}</td>
                  <td class="text-right">R$ ${(os.total_geral || 0).toFixed(2)}</td>
                </tr>
              `;
            }).join('') : '<tr><td colspan="7" class="text-center">Nenhuma OS fechada no periodo</td></tr>'}
            <tr class="total-row">
              <td colspan="4" class="text-right"><strong>TOTAIS:</strong></td>
              <td class="text-right"><strong>R$ ${totalServicos.toFixed(2)}</strong></td>
              <td class="text-right"><strong>R$ ${totalPecas.toFixed(2)}</strong></td>
              <td class="text-right"><strong>R$ ${faturamentoTotal.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p>Relatorio gerado em ${new Date().toLocaleDateString("pt-BR")} as ${new Date().toLocaleTimeString("pt-BR")}</p>
          <p>OFICINA X - Sistema de Gestao de Oficina</p>
        </div>

        <div class="no-print" style="position: fixed; bottom: 20px; right: 20px; display: flex; gap: 10px;">
          <button onclick="window.print()" style="padding: 12px 24px; font-size: 16px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer;">
            Imprimir
          </button>
          <button onclick="window.close()" style="padding: 12px 24px; font-size: 16px; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer;">
            Fechar
          </button>
        </div>

        <style>
          @media print {
            .no-print { display: none !important; }
          }
        </style>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();

  } catch (error) {
    console.error("Erro ao gerar relatorio:", error);
    alert("Erro ao gerar relatorio: " + error.message);
  }
}