document.addEventListener("DOMContentLoaded", async () => {
  const mesAtual = new Date().getMonth();
  const anoAtual = new Date().getFullYear();

  document.getElementById("filtroMes").value = mesAtual;

  const selectAno = document.getElementById("filtroAno");
  for (let i = anoAtual - 2; i <= anoAtual + 1; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    if (i === anoAtual) option.selected = true;
    selectAno.appendChild(option);
  }

  await carregarDadosMesAtual();
});

async function carregarDadosMesAtual() {
  try {
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();

    const dados = await window.api.obterDadosFinanceiros(mesAtual, anoAtual);
    const osList = dados.osList;
    const totalCustoPecas = dados.totalCustoPecas;

    const faturamentoTotal = osList.reduce(
      (sum, os) => sum + (os.total_geral || 0),
      0
    );
    const lucroLiquido = faturamentoTotal - totalCustoPecas;

    document.getElementById("faturamentoMesAtual").textContent = `R$ ${faturamentoTotal.toFixed(2)}`;
    document.getElementById("lucroLiquido").textContent = `R$ ${lucroLiquido.toFixed(2)}`;
    document.getElementById("totalOSMes").textContent = osList.length;

    renderizarTabela(osList);
    
    await carregarResumoTecnicos(mesAtual, anoAtual);
    renderizarResumoPagamentos(osList);
  } catch (error) {
    console.error("Erro ao carregar dados:", error);
  }
}

function renderizarTabela(osList) {
  const tbody = document.getElementById("tabelaOSFechadas");

  if (osList.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="9" style="text-align:center; color:#999; padding:40px;">Nenhuma OS fechada no periodo</td></tr>';
    return;
  }

  tbody.innerHTML = osList
    .map((os) => {
      const data = new Date(os.data_fechamento).toLocaleDateString("pt-BR");
      const custo = os.custo_pecas || 0;
      const veiculo = os.veiculo_placa ? `${os.veiculo_placa} - ${os.veiculo_marca} ${os.veiculo_modelo}` : 'Sem veiculo';
      const pgto = os.forma_pagamento || '-';
      const parcelas = os.parcelas > 1 ? ` ${os.parcelas}x` : '';
      return `
        <tr>
          <td>#${os.numero}</td>
          <td>${os.cliente_nome}</td>
          <td>${veiculo}</td>
          <td>${data}</td>
          <td>R$ ${(os.total_servicos || 0).toFixed(2)}</td>
          <td>R$ ${(os.total_pecas || 0).toFixed(2)}</td>
          <td style="color: #dc3545;">R$ ${custo.toFixed(2)}</td>
          <td>${pgto}${parcelas}</td>
          <td><strong>R$ ${(os.total_geral || 0).toFixed(2)}</strong></td>
        </tr>
      `;
    })
    .join("");
}

async function filtrarPorPeriodo() {
  const mes = parseInt(document.getElementById("filtroMes").value);
  const ano = parseInt(document.getElementById("filtroAno").value);

  try {
    const dados = await window.api.obterDadosFinanceiros(mes, ano);
    const osList = dados.osList;
    const totalCustoPecas = dados.totalCustoPecas;

    const faturamentoTotal = osList.reduce(
      (sum, os) => sum + (os.total_geral || 0),
      0
    );
    const lucroLiquido = faturamentoTotal - totalCustoPecas;

    document.getElementById("faturamentoPeriodo").textContent = `R$ ${faturamentoTotal.toFixed(2)}`;
    document.getElementById("lucroPeriodo").textContent = `Lucro: R$ ${lucroLiquido.toFixed(2)}`;
    document.getElementById("osPeriodo").textContent = `${osList.length} ordens fechadas | Custo pecas: R$ ${totalCustoPecas.toFixed(2)}`;

    renderizarTabela(osList);
    
    await carregarResumoTecnicos(mes, ano);
    renderizarResumoPagamentos(osList);
  } catch (error) {
    console.error("Erro ao filtrar:", error);
    showToast("Erro ao filtrar periodo: " + error, "error");
  }
}

async function carregarResumoTecnicos(mes, ano) {
  try {
    const servicos = await window.api.listarServicosPorTecnico(mes, ano);
    const container = document.getElementById("resumoTecnicos");

    if (servicos.length === 0) {
      container.innerHTML = '<p style="color: #999; text-align: center;">Nenhum servico no periodo</p>';
      return;
    }

    const porTecnico = {};
    servicos.forEach(s => {
      const tecnico = s.tecnico || 'Nao informado';
      if (!porTecnico[tecnico]) {
        porTecnico[tecnico] = { total: 0, quantidade: 0 };
      }
      porTecnico[tecnico].total += s.valor;
      porTecnico[tecnico].quantidade++;
    });

    let html = '';
    for (const [tecnico, dados] of Object.entries(porTecnico)) {
      html += `
        <div style="padding: 12px; margin-bottom: 10px; background: #f8f9fa; border-radius: 8px; border-left: 3px solid #333;">
          <div style="font-weight: bold; color: #333;">${tecnico}</div>
          <div style="color: #666; font-size: 13px; margin-top: 5px;">
            ${dados.quantidade} servico(s) | Total: <strong style="color: #28a745;">R$ ${dados.total.toFixed(2)}</strong>
          </div>
        </div>
      `;
    }

    container.innerHTML = html;
  } catch (error) {
    console.error("Erro ao carregar resumo tecnicos:", error);
  }
}

async function gerarRelatorioTecnicos() {
  try {
    const mes = parseInt(document.getElementById("filtroMes").value);
    const ano = parseInt(document.getElementById("filtroAno").value);
    const nomeMes = [
      "Janeiro", "Fevereiro", "Marco", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ][mes];

    const servicos = await window.api.listarServicosPorTecnico(mes, ano);

    if (servicos.length === 0) {
      showToast("Nenhum servico encontrado no periodo", "warning");
      return;
    }

    const porTecnico = {};
    servicos.forEach(s => {
      const tecnico = s.tecnico || 'Nao informado';
      if (!porTecnico[tecnico]) {
        porTecnico[tecnico] = { servicos: [], total: 0 };
      }
      porTecnico[tecnico].servicos.push(s);
      porTecnico[tecnico].total += s.valor;
    });

    const printWindow = window.open('', '_blank');
    
    let tecnicosHtml = '';
    for (const [tecnico, dados] of Object.entries(porTecnico)) {
      tecnicosHtml += `
        <div class="tecnico-section">
          <h3>${tecnico}</h3>
          <table>
            <thead>
              <tr>
                <th>OS</th>
                <th>Cliente</th>
                <th>Servico</th>
                <th>Data</th>
                <th class="text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${dados.servicos.map(s => {
                const data = new Date(s.data_fechamento).toLocaleDateString("pt-BR");
                return `
                  <tr>
                    <td>#${s.os_numero}</td>
                    <td>${s.cliente_nome}</td>
                    <td>${s.descricao}</td>
                    <td>${data}</td>
                    <td class="text-right">R$ ${s.valor.toFixed(2)}</td>
                  </tr>
                `;
              }).join('')}
              <tr class="total-row">
                <td colspan="4" class="text-right"><strong>Total ${tecnico}:</strong></td>
                <td class="text-right"><strong>R$ ${dados.total.toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }

    const totalGeral = Object.values(porTecnico).reduce((sum, t) => sum + t.total, 0);

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Relatorio por Tecnico - ${nomeMes}/${ano}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; font-size: 12px; }
          .header { text-align: center; margin-bottom: 30px; padding-bottom: 15px; border-bottom: 2px solid #333; }
          .header h1 { font-size: 24px; color: #333; margin-bottom: 5px; }
          .header p { color: #666; font-size: 14px; }
          .periodo { text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; padding: 10px; background: #f8f9fa; border-radius: 5px; }
          .tecnico-section { margin-bottom: 30px; page-break-inside: avoid; }
          .tecnico-section h3 { font-size: 14px; color: #333; background: #e9ecef; padding: 10px; border-radius: 5px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #333; color: white; font-weight: bold; font-size: 11px; }
          td { font-size: 11px; }
          .text-right { text-align: right; }
          .total-row { background: #f8f9fa; font-weight: bold; }
          .grand-total { margin-top: 20px; padding: 15px; background: #333; color: white; border-radius: 8px; text-align: center; font-size: 18px; }
          .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; text-align: center; font-size: 10px; color: #666; }
          .no-print { position: fixed; bottom: 20px; right: 20px; display: flex; gap: 10px; }
          .no-print button { padding: 12px 24px; font-size: 16px; border: none; border-radius: 8px; cursor: pointer; }
          @media print { .no-print { display: none !important; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>OFICINA X</h1>
          <p>Relatorio de Servicos por Tecnico</p>
        </div>
        
        <div class="periodo">${nomeMes} de ${ano}</div>

        ${tecnicosHtml}

        <div class="grand-total">
          TOTAL GERAL: R$ ${totalGeral.toFixed(2)}
        </div>

        <div class="footer">
          <p>Relatorio gerado em ${new Date().toLocaleDateString("pt-BR")} as ${new Date().toLocaleTimeString("pt-BR")}</p>
          <p>OFICINA X - Sistema de Gestao de Oficina</p>
        </div>

        <div class="no-print">
          <button onclick="window.print()" style="background: #333; color: white;">Imprimir</button>
          <button onclick="window.close()" style="background: #6c757d; color: white;">Fechar</button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();

  } catch (error) {
    console.error("Erro ao gerar relatorio:", error);
    showToast("Erro ao gerar relatorio: " + error.message, "error");
  }
}

function renderizarResumoPagamentos(osList) {
  const container = document.getElementById("resumoPagamentos");
  if (!container) return;

  if (osList.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center;">Nenhuma OS no periodo</p>';
    return;
  }

  const porForma = {};
  osList.forEach(os => {
    const forma = os.forma_pagamento || 'Nao informado';
    if (!porForma[forma]) {
      porForma[forma] = { total: 0, quantidade: 0 };
    }
    porForma[forma].total += (os.total_geral || 0);
    porForma[forma].quantidade++;
  });

  const totalGeral = osList.reduce((sum, os) => sum + (os.total_geral || 0), 0);
  const cores = {
    'Dinheiro': '#28a745',
    'PIX': '#17a2b8',
    'Cartao Debito': '#6f42c1',
    'Cartao Credito': '#fd7e14',
    'Boleto': '#ffc107',
    'Transferencia': '#20c997',
    'Nao informado': '#999'
  };

  let html = '';
  for (const [forma, dados] of Object.entries(porForma)) {
    const pct = totalGeral > 0 ? ((dados.total / totalGeral) * 100).toFixed(1) : 0;
    const cor = cores[forma] || '#666';
    html += `
      <div style="padding: 12px; margin-bottom: 10px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid ${cor};">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <strong style="color: #333;">${forma}</strong>
            <div style="color: #666; font-size: 12px; margin-top: 3px;">${dados.quantidade} OS (${pct}%)</div>
          </div>
          <strong style="color: ${cor}; font-size: 16px;">R$ ${dados.total.toFixed(2)}</strong>
        </div>
        <div style="margin-top: 8px; background: #e9ecef; border-radius: 4px; height: 6px; overflow: hidden;">
          <div style="width: ${pct}%; background: ${cor}; height: 100%; border-radius: 4px;"></div>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}