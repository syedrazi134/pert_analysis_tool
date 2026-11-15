"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCSVReport = exports.generatePDFReport = void 0;
const pdfkit_1 = __importDefault(require("pdfkit"));
const stream_1 = require("stream");
/**
 * Generate a beautifully formatted multi-page PDF report buffer.
 */
const generatePDFReport = (entries, summary) => {
    return new Promise((resolve, reject) => {
        const doc = new pdfkit_1.default({ margin: 40, size: 'A4' });
        const chunks = [];
        const passThrough = new stream_1.PassThrough();
        passThrough.on('data', (chunk) => chunks.push(chunk));
        passThrough.on('end', () => resolve(Buffer.concat(chunks)));
        passThrough.on('error', reject);
        doc.pipe(passThrough);
        // ── Header Banner ────────────────────────────────────────────────────────
        doc.rect(40, 40, 515, 60).fill('#1a1a2e');
        doc.fillColor('#ffffff').fontSize(20).font('Helvetica-Bold').text('Project Cost Analysis Report', 50, 52);
        doc.fillColor('#a0aec0').fontSize(9).font('Helvetica').text(`Generated: ${new Date().toLocaleString()} | Entries: ${entries.length}`, 50, 78);
        doc.y = 115;
        // ── Summary Metrics ──────────────────────────────────────────────────────
        doc.fillColor('#1a1a2e').fontSize(14).font('Helvetica-Bold').text('Executive Summary', 40, doc.y);
        doc.moveDown(0.4);
        doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.6);
        const summaryY = doc.y;
        // Box 1: Estimated
        doc.rect(40, summaryY, 120, 50).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#718096').fontSize(8).font('Helvetica-Bold').text('ESTIMATED COST', 48, summaryY + 8);
        doc.fillColor('#2d3748').fontSize(14).font('Helvetica-Bold').text(`$${summary.totalEstimated.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 48, summaryY + 24);
        // Box 2: Actual
        doc.rect(170, summaryY, 120, 50).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#718096').fontSize(8).font('Helvetica-Bold').text('ACTUAL COST', 178, summaryY + 8);
        doc.fillColor('#2d3748').fontSize(14).font('Helvetica-Bold').text(`$${summary.totalActual.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 178, summaryY + 24);
        // Box 3: Variance
        const varColor = summary.totalVariance > 0 ? '#e53e3e' : '#38a169';
        doc.rect(300, summaryY, 120, 50).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#718096').fontSize(8).font('Helvetica-Bold').text('TOTAL VARIANCE', 308, summaryY + 8);
        doc.fillColor(varColor).fontSize(14).font('Helvetica-Bold').text(`$${summary.totalVariance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 308, summaryY + 24);
        // Box 4: % Variance & Anomalies
        doc.rect(430, summaryY, 125, 50).fill('#f7fafc').stroke('#e2e8f0');
        doc.fillColor('#718096').fontSize(8).font('Helvetica-Bold').text('% VAR / ANOMALIES', 438, summaryY + 8);
        doc.fillColor(varColor).fontSize(13).font('Helvetica-Bold').text(`${summary.overallPercentageVariance.toFixed(1)}% | ${summary.anomalies.length} Flagged`, 438, summaryY + 25);
        doc.y = summaryY + 70;
        // ── Table Header Helper ──────────────────────────────────────────────────
        const colX = [40, 130, 235, 315, 395, 475];
        const colW = [85, 100, 75, 75, 75, 75];
        const headers = ['Category', 'Description', 'Estimated', 'Actual', 'Variance', '% Variance'];
        const printTableHeader = (y) => {
            doc.rect(40, y, 515, 20).fill('#edf2f7');
            doc.fillColor('#4a5568').fontSize(8).font('Helvetica-Bold');
            headers.forEach((h, i) => {
                doc.text(h, colX[i] + 4, y + 6, { width: colW[i], align: i >= 2 ? 'right' : 'left' });
            });
            return y + 22;
        };
        doc.fillColor('#1a1a2e').fontSize(14).font('Helvetica-Bold').text('Cost Entries Breakdown', 40, doc.y);
        doc.moveDown(0.4);
        let currentY = printTableHeader(doc.y);
        // ── Table Rows ───────────────────────────────────────────────────────────
        entries.forEach((e, idx) => {
            // Pagination check
            if (currentY > 750) {
                doc.addPage();
                currentY = printTableHeader(40);
            }
            const isEven = idx % 2 === 0;
            const isAnomaly = Math.abs(e.percentageVariance) > 25;
            const rowBg = isAnomaly ? '#fff5f5' : (isEven ? '#ffffff' : '#f7fafc');
            doc.rect(40, currentY, 515, 20).fill(rowBg);
            doc.fillColor('#2d3748').fontSize(8).font('Helvetica');
            doc.text(e.category, colX[0] + 4, currentY + 5, { width: colW[0] - 8, lineBreak: false });
            doc.text(e.description, colX[1] + 4, currentY + 5, { width: colW[1] - 8, lineBreak: false });
            doc.text(`$${e.estimatedCost.toFixed(2)}`, colX[2], currentY + 5, { width: colW[2], align: 'right' });
            doc.text(`$${e.actualCost.toFixed(2)}`, colX[3], currentY + 5, { width: colW[3], align: 'right' });
            const itemVarColor = e.variance > 0 ? '#e53e3e' : '#38a169';
            doc.fillColor(itemVarColor).font('Helvetica-Bold');
            doc.text(`$${e.variance.toFixed(2)}`, colX[4], currentY + 5, { width: colW[4], align: 'right' });
            doc.text(`${e.percentageVariance.toFixed(1)}%${isAnomaly ? ' *' : ''}`, colX[5], currentY + 5, { width: colW[5], align: 'right' });
            currentY += 21;
        });
        // Anomaly footnote
        if (summary.anomalies.length > 0) {
            if (currentY > 750)
                doc.addPage(), currentY = 40;
            doc.fillColor('#e53e3e').fontSize(8).font('Helvetica').text('* Marked items deviate by >25% from estimate (High variance anomaly)', 40, currentY + 8);
        }
        doc.end();
    });
};
exports.generatePDFReport = generatePDFReport;
/**
 * Generate standard CSV string.
 */
const generateCSVReport = (entries) => {
    const header = 'Category,Description,Date,Estimated Cost,Actual Cost,Variance,Percentage Variance\n';
    const rows = entries.map((e) => [
        `"${(e.category || '').replace(/"/g, '""')}"`,
        `"${(e.description || '').replace(/"/g, '""')}"`,
        new Date(e.date).toISOString().split('T')[0],
        e.estimatedCost.toFixed(2),
        e.actualCost.toFixed(2),
        e.variance.toFixed(2),
        e.percentageVariance.toFixed(2),
    ].join(','));
    return header + rows.join('\n');
};
exports.generateCSVReport = generateCSVReport;
