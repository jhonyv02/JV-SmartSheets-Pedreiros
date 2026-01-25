import { Transaction, Work } from "../types";
import { GoogleGenAI } from "@google/genai";

// Função auxiliar para formatar moeda
const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// --- MOCK E FUNÇÕES EXISTENTES ---

export const generateFinancialAdvice = async (
  transactions: Transaction[],
  works: Work[]
): Promise<string> => {
  // Simular um pequeno delay para sensação de processamento
  await new Promise(resolve => setTimeout(resolve, 800));

  const income = transactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
  
  const pendingIncome = transactions.filter(t => t.type === 'income' && t.status === 'pending').reduce((acc, t) => acc + t.amount, 0);
  const pendingExpense = transactions.filter(t => t.type === 'expense' && t.status === 'pending').reduce((acc, t) => acc + t.amount, 0);

  const profit = income - expense;
  const margin = income > 0 ? (profit / income) * 100 : 0;

  let advice = `**📊 Relatório de Saúde Financeira (Caixa Real)**\n\n`;

  // 1. Análise de Lucro Líquido (O que entrou vs O que saiu)
  if (profit < 0) {
    advice += `🔴 **ALERTA VERMELHO: Prejuízo no Bolso**\n`;
    advice += `Você gastou ${formatCurrency(expense)} mas só recebeu ${formatCurrency(income)}. Seu caixa está negativo em ${formatCurrency(Math.abs(profit))}.\n\n`;
  } else if (margin < 20) {
    advice += `⚠️ **Atenção: Margem Baixa (${margin.toFixed(1)}%)**\n`;
    advice += `Sua margem está apertada. De cada R$ 100,00 que entra, sobra apenas R$ ${margin.toFixed(0)},00.\n\n`;
  } else if (margin > 60) {
     advice += `✅ **Margem Alta (${margin.toFixed(1)}%)**\n`;
     advice += `Seu lucro está excelente! \n🧐 **Observação:** Uma margem acima de 60% é rara. Verifique se você não **esqueceu de lançar alguma despesa** (material, ajudante, gasolina) no sistema.\n\n`;
  } else {
    advice += `✅ **Saúde Saudável**\n`;
    advice += `Parabéns! Você está operando com uma margem de ${margin.toFixed(1)}%, dentro do ideal para construção.\n\n`;
  }

  // 2. Análise de Pendências (Previsão Futura)
  if (pendingIncome > 0 || pendingExpense > 0) {
    advice += `**🔮 Previsão Futura:**\n`;
    
    if (pendingIncome > 0) {
        const totalPotentialRevenue = income + pendingIncome;
        const riskRatio = (pendingIncome / totalPotentialRevenue) * 100;
        
        advice += `• A Receber: **${formatCurrency(pendingIncome)}**\n`;
        advice += `Isso representa ${riskRatio.toFixed(0)}% de tudo que você combinou receber (Recebido + A Receber).\n`;
        
        if (riskRatio > 40) {
             advice += `👉 **Cuidado:** Muita grana na mão do cliente. Tente pedir adiantamentos maiores nas próximas.\n`;
        }
    }
    
    if (pendingExpense > 0) {
        advice += `• Contas a Pagar: **${formatCurrency(pendingExpense)}**\n`;
    }

    const projectedBalance = (income + pendingIncome) - (expense + pendingExpense);
    advice += `\n💰 **Saldo Final Previsto:** ${formatCurrency(projectedBalance)}\n\n`;
  }

  // 3. Obras Ativas
  const activeWorks = works.filter(w => w.status === 'active');
  if (activeWorks.length > 2) {
     advice += `**🏗️ Capacidade:**\n`;
     advice += `Você está com ${activeWorks.length} obras simultâneas. Mantenha os registros em dia para não perder o controle.`;
  }

  return advice;
};

export const generatePricingAnalysis = async (transactions: Transaction[], works: Work[]): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  let report = `**💰 Auditoria de Orçamentos**\n\n`;
  
  if (works.length === 0) {
    return "Nenhuma obra cadastrada para analisar. Cadastre uma obra e vincule gastos a ela.";
  }

  let hasData = false;

  works.forEach(work => {
    // Calcular gastos específicos dessa obra
    const workExpenses = transactions
      .filter(t => t.workId === work.id && t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    // Se não tiver gastos lançados, ignora ou dá aviso simples
    if (workExpenses === 0) return;

    hasData = true;
    const projectedProfit = work.budget - workExpenses;
    const realMargin = (projectedProfit / work.budget) * 100;

    report += `**Obra: ${work.name}**\n`;
    report += `• Orçamento: ${formatCurrency(work.budget)}\n`;
    report += `• Gastos Reais: ${formatCurrency(workExpenses)}\n`;
    
    if (realMargin < 30) {
      report += `• Resultado: ⚠️ **Margem Baixa (${realMargin.toFixed(1)}%)**\n`;
      report += `👉 **Diagnóstico:** Você cobrou barato demais ou houve desperdício de material. Para essa obra valer a pena, o gasto máximo deveria ter sido ${formatCurrency(work.budget * 0.7)}.\n`;
    } else {
      report += `• Resultado: ✅ **Lucro Excelente (${realMargin.toFixed(1)}%)**\n`;
      report += `👉 **Diagnóstico:** Preço bem calculado. Mantenha esse padrão nos próximos orçamentos.\n`;
    }
    report += `-------------------\n`;
  });

  if (!hasData) {
    return "**Sem dados suficientes.**\nPara eu analisar se você cobrou caro ou barato, vá em 'Livro Caixa' e adicione despesas vinculando-as a uma Obra específica.";
  }

  return report;
};

export const generateSpendingTrends = async (transactions: Transaction[]): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);

  if (totalExpense === 0) return "Nenhuma despesa registrada para analisar.";

  // Agrupar por categoria
  const categories: Record<string, number> = {};
  expenses.forEach(t => {
    categories[t.category] = (categories[t.category] || 0) + t.amount;
  });

  // Ordenar
  const sortedCategories = Object.entries(categories)
    .sort(([, a], [, b]) => b - a);

  let report = `**📉 Para onde foi seu dinheiro?**\n\n`;
  report += `Gasto Total Analisado: **${formatCurrency(totalExpense)}**\n\n`;

  sortedCategories.forEach(([cat, amount]) => {
    const percent = (amount / totalExpense) * 100;
    let icon = '📦';
    let tip = '';

    // Lógica específica por categoria
    if (cat.includes('Transporte') || cat.includes('Combustível')) {
      icon = '⛽';
      if (percent > 15) tip = "Seu gasto com transporte está muito alto. Tente planejar as compras para ir menos vezes ao depósito.";
    } else if (cat.includes('Alimentação')) {
      icon = '🍱';
      if (percent > 10) tip = "A quentinha está comendo seu lucro. Levar marmita de casa pode te economizar R$ 400/mês.";
    } else if (cat.includes('Material')) {
      icon = '🧱';
      tip = "Verifique se está cobrando o material adiantado do cliente.";
    } else if (cat.includes('Ajudante')) {
      icon = '👷';
    }

    report += `${icon} **${cat}:** ${formatCurrency(amount)} (${percent.toFixed(1)}%)\n`;
    if (tip) report += `   💡 *Dica: ${tip}*\n`;
    report += `\n`;
  });

  return report;
};

// --- ORÇAMENTO INTELIGENTE (NOVO) ---

export interface BudgetEstimate {
  estimatedDays: number;
  materials: { name: string; quantity: number; unitPrice: number }[];
}

export const generateBudgetEstimation = async (description: string): Promise<BudgetEstimate> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Complex Text Task
      contents: {
        parts: [
          {
            text: `Você é um mestre de obras experiente. Com base na descrição do serviço abaixo, estime os materiais necessários (com quantidade aproximada) e o tempo em dias para uma equipe de 1 pedreiro + 1 ajudante.
            
            Descrição do serviço: "${description}"
            
            Retorne APENAS um JSON válido no seguinte formato, sem explicações adicionais:
            {
              "estimatedDays": numero_de_dias (inteiro),
              "materials": [
                { "name": "nome do material", "quantity": numero (apenas numero), "unitPrice": numero (preço unitário estimado em reais no Brasil) }
              ]
            }`
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Sem resposta do Gemini");
    
    return JSON.parse(text) as BudgetEstimate;

  } catch (error: any) {
    console.error("Erro no orçamento IA:", error);
    if (error.message?.includes('429') || error.status === 429) {
      return getBudgetSimulation();
    }
    return getBudgetSimulation();
  }
};

const getBudgetSimulation = (): BudgetEstimate => {
  return {
    estimatedDays: 3,
    materials: [
      { name: "Cimento (Saco 50kg)", quantity: 5, unitPrice: 35 },
      { name: "Areia (m³)", quantity: 1, unitPrice: 120 },
      { name: "Tijolos (unid)", quantity: 200, unitPrice: 1.5 },
      { name: "Cal (Saco 20kg)", quantity: 2, unitPrice: 18 }
    ]
  };
};

// --- VISÃO COMPUTACIONAL ---

interface MeasureResult {
  objeto: string;
  largura_cm: number | null;
  altura_cm: number | null;
  profundidade_cm: number | null;
  precisao: string;
}

export const analyzeConstructionImage = async (base64Image: string): Promise<MeasureResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Removendo prefixo data:image/... se existir
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // Multimodal Task
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          {
            text: `Você é um sistema de visão computacional para construção civil.
            Analise a imagem e estime as medidas do objeto principal (parede, janela, porta, piso).
            Retorne APENAS um JSON válido no seguinte formato, sem markdown:
            {
              "objeto": "nome do objeto identificado",
              "largura_cm": numero (estimado),
              "altura_cm": numero (estimado),
              "profundidade_cm": numero ou null,
              "precisao": "estimativa (ex: ±5%)"
            }`
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Sem resposta do Gemini");

    return JSON.parse(text) as MeasureResult;

  } catch (error: any) {
    console.error("Erro na análise de imagem:", error);
    
    // Tratamento robusto para Erro 429 (Cota Excedida no Plano Gratuito)
    // O app não quebrará, apenas avisará que está simulando
    if (error.message?.includes('429') || error.status === 429 || error.status === 503) {
      console.warn("Cota gratuita do Gemini excedida ou serviço ocupado. Usando simulação.");
      return {
        ...getSimulationData(),
        precisao: "Cota Free (Simulado)",
        objeto: "Parede (Modo Offline)"
      };
    }

    // Fallback genérico
    return getSimulationData();
  }
};

// Dados de simulação para fallback ou falta de chave
const getSimulationData = (): MeasureResult => {
  return {
    objeto: "Objeto Detectado (Simulado)",
    largura_cm: Math.floor(Math.random() * (400 - 200) + 200), // Random entre 200 e 400
    altura_cm: 280,
    profundidade_cm: null,
    precisao: "Simulação"
  };
};