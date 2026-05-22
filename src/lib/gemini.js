const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-flash-latest";

export async function callGemini(prompt, systemInstruction = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const url = `${GEMINI_BASE}/${MODEL}:generateContent?key=${apiKey}`;

  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 2048,
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Gemini API error');
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

export async function analyzeTransactions(transactions, budgets, userMessage = '') {
  const transactionSummary = transactions.slice(0, 50).map(t =>
    `${t.date}: ${t.category} - ${t.type === 'expense' ? '-' : '+'}₹${t.amount} (${t.description})`
  ).join('\n');

  const budgetSummary = budgets.map(b =>
    `${b.category}: Budget ₹${b.limit}, Spent ₹${b.spent}`
  ).join('\n');

  const prompt = userMessage
    ? `User question: "${userMessage}"\n\nTransaction history:\n${transactionSummary}\n\nBudgets:\n${budgetSummary}\n\nAnswer the user's question about their finances.`
    : `Analyze these financial transactions and budgets. Provide insights, spending patterns, and actionable advice.\n\nTransactions:\n${transactionSummary}\n\nBudgets:\n${budgetSummary}`;

  const system = `You are an expert AI financial advisor helping users track and optimize their budget. 
Be concise, specific, and actionable. Use Indian Rupee (₹) as currency. 
Format your response in a clear, readable way with bullet points where appropriate.
Focus on practical advice the user can implement immediately.`;

  return callGemini(prompt, system);
}

export async function categorizeTrans(description, amount) {
  const prompt = `Categorize this transaction: "${description}" for amount ₹${amount}. 
Choose ONE category from: Food & Dining, Shopping, Transport, Entertainment, Health, Education, Utilities, Housing, Travel, Investment, Income, Other.
Respond with ONLY the category name, nothing else.`;

  return callGemini(prompt);
}

export async function generateBudgetAdvice(income, expenses, savings) {
  const prompt = `Monthly financial summary:
- Income: ₹${income}
- Total Expenses: ₹${expenses}  
- Savings: ₹${savings}
- Savings Rate: ${income > 0 ? ((savings/income)*100).toFixed(1) : 0}%

Provide 3-5 specific, actionable budget optimization tips. Be concise and practical.`;

  return callGemini(prompt, 'You are a personal finance advisor. Give practical, specific advice for Indian users.');
}
