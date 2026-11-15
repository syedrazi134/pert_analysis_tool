"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCostAnalysis = void 0;
const generative_ai_1 = require("@google/generative-ai");
/**
 * Build a structured prompt for cost-analysis summarisation.
 */
const buildPrompt = (entries, summary) => {
    const entriesText = entries
        .map((e) => `• [${e.category}] ${e.description}: Estimated $${e.estimatedCost.toFixed(2)}, ` +
        `Actual $${e.actualCost.toFixed(2)}, Variance $${e.variance.toFixed(2)} ` +
        `(${e.percentageVariance.toFixed(1)}%)`)
        .join('\n');
    return `You are a financial analyst specializing in cost management and project budget control.
Analyze the following cost data and provide:
1. **Executive Summary** (3-4 sentences on overall budget health).
2. **Key Variance Drivers** (which categories exceeded or saved money).
3. **Anomalies & Cost Outliers** (variance exceeding ±25%).
4. **Actionable Recommendations** (concrete steps to optimize project spend).

## Aggregate Summary
- Total Estimated: $${summary.totalEstimated.toFixed(2)}
- Total Actual:    $${summary.totalActual.toFixed(2)}
- Total Variance:  $${summary.totalVariance.toFixed(2)} (${summary.overallPercentageVariance.toFixed(1)}%)
- Flagged Anomalies: ${summary.anomalies.length}

## Individual Line Items
${entriesText}

Format your response in professional Markdown with clear section headings.`;
};
/**
 * Intelligent local financial analysis engine used as a seamless fallback
 * when GEMINI_API_KEY is not configured or when offline.
 */
const generateLocalAnalysis = (entries, summary, note) => {
    const isOverBudget = summary.totalVariance > 0;
    const absVariance = Math.abs(summary.totalVariance).toFixed(2);
    const pctVariance = summary.overallPercentageVariance.toFixed(1);
    // Group variance by category
    const categoryVariance = {};
    entries.forEach((e) => {
        if (!categoryVariance[e.category]) {
            categoryVariance[e.category] = { est: 0, act: 0, var: 0 };
        }
        categoryVariance[e.category].est += e.estimatedCost;
        categoryVariance[e.category].act += e.actualCost;
        categoryVariance[e.category].var += e.variance;
    });
    const overBudgetCats = Object.entries(categoryVariance)
        .filter(([, val]) => val.var > 0)
        .sort((a, b) => b[1].var - a[1].var);
    const underBudgetCats = Object.entries(categoryVariance)
        .filter(([, val]) => val.var < 0)
        .sort((a, b) => a[1].var - b[1].var);
    const topOver = overBudgetCats[0];
    const topUnder = underBudgetCats[0];
    let output = `## 📊 Executive Summary\n\n`;
    output += `The project currently reflects a **total actual spend of \$${summary.totalActual.toFixed(2)}** against an **estimated budget of \$${summary.totalEstimated.toFixed(2)}**. `;
    if (isOverBudget) {
        output += `This represents an overall net cost overrun of **\$${absVariance} (+${pctVariance}%)**, indicating a need for budget tightening and cost containment.`;
    }
    else if (summary.totalVariance < 0) {
        output += `This represents an overall favorable cost variance of **\$${absVariance} (${pctVariance}%)**, indicating strong spending discipline across planned deliverables.`;
    }
    else {
        output += `Expenses are tracking exactly on budget at **0.0% variance**.`;
    }
    output += `\n\n## 🔍 Key Variance Drivers\n\n`;
    if (topOver) {
        output += `- **Primary Cost Overrun:** \`${topOver[0]}\` exceeded estimated expenditure by **\$${topOver[1].var.toFixed(2)}** (${topOver[1].est > 0 ? ((topOver[1].var / topOver[1].est) * 100).toFixed(1) : 'N/A'}% overrun).\n`;
    }
    if (topUnder) {
        output += `- **Primary Savings:** \`${topUnder[0]}\` generated savings of **\$${Math.abs(topUnder[1].var).toFixed(2)}** below initial projection.\n`;
    }
    if (!topOver && !topUnder) {
        output += `- All categories are tracking strictly within initial allocations.\n`;
    }
    output += `\n## ⚠️ Anomalies & High-Risk Outliers\n\n`;
    if (summary.anomalies.length > 0) {
        output += `**${summary.anomalies.length} item(s)** exceeded the ±25% variance anomaly threshold:\n\n`;
        summary.anomalies.forEach((a) => {
            const direction = a.variance > 0 ? 'over budget' : 'under budget';
            output += `- **[${a.category}] ${a.description}**: Actual \$${a.actualCost.toFixed(2)} vs Estimated \$${a.estimatedCost.toFixed(2)} (**${a.variance > 0 ? '+' : ''}${a.percentageVariance.toFixed(1)}% ${direction}**)\n`;
        });
    }
    else {
        output += `✅ **No critical anomalies detected.** All individual expense items remain within standard deviation limits (±25%).\n`;
    }
    output += `\n## 💡 Strategic Recommendations\n\n`;
    if (summary.anomalies.length > 0) {
        output += `1. **Investigate Outliers:** Conduct immediate variance audits on the ${summary.anomalies.length} flagged line item(s) to isolate scope creep from rate inflation.\n`;
    }
    if (topOver) {
        output += `2. **Cap Spending on \`${topOver[0]}\`:** Implement purchase requisition thresholds for \`${topOver[0]}\` to prevent further margin erosion.\n`;
    }
    output += `3. **Reallocate Surpluses:** Channel savings from under-budget areas to cushion unexpected operational adjustments.\n`;
    output += `4. **Update Baseline Estimates:** Adjust future PERT three-point estimates based on current actual variance patterns.\n`;
    if (note) {
        output += `\n---\n*${note}*`;
    }
    return output;
};
/**
 * Send cost data to Gemini AI or fallback seamlessly to the local financial engine.
 */
const generateCostAnalysis = async (entries, summary) => {
    const apiKey = process.env.GEMINI_API_KEY;
    // If no API key or default placeholder, use the intelligent local engine
    if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
        return generateLocalAnalysis(entries, summary, 'ℹ️ Note: Powered by Antigravity Financial Intelligence Engine. Add a GEMINI_API_KEY in backend/.env to enable Google Gemini Cloud AI.');
    }
    try {
        const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = buildPrompt(entries, summary);
        const result = await model.generateContent(prompt);
        return result.response.text();
    }
    catch (err) {
        console.warn(`[Gemini API Warning] ${err.message}. Falling back to local analysis engine.`);
        return generateLocalAnalysis(entries, summary, `ℹ️ Note: Gemini Cloud AI request encountered: ${err.message}. Displaying fallback financial analysis.`);
    }
};
exports.generateCostAnalysis = generateCostAnalysis;
