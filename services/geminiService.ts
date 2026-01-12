
import { GoogleGenAI } from "@google/genai";
import type { ScanResult, Finding } from '../types.ts';

// Ensure the API key is available in the environment
if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function buildPrompt(scanResult: ScanResult): string {
    const { summary, findings } = scanResult;

    const criticalFindings = findings
        .filter(f => f.severity === 'critical')
        .slice(0, 2) // Limit to top 2 critical findings for brevity
        .map(f => `- Issue: ${f.issue}\n  Resource: ${f.resource_id}`)
        .join('\n');

    return `
        You are a principal cloud security architect providing a high-level summary of a security scan.
        The user is a DevSecOps engineer who needs a quick, actionable overview.

        **Scan Summary:**
        - Total Findings: ${summary.total_findings}
        - Critical: ${summary.critical}
        - High: ${summary.high}
        - Medium: ${summary.medium}
        - Low: ${summary.low}
        - Overall Risk Score: ${summary.risk_score} (out of 1000)

        **Top Critical Findings:**
        ${criticalFindings || "No critical findings."}

        **Your Task:**
        Based on the data above, provide a brief, professional summary (2-3 sentences) of the overall security posture.
        Then, identify the single most urgent action the engineer should take right now.
        Format your response in simple markdown. Start with a "Security Posture" heading and then an "Urgent Action" heading.
    `;
}

export async function getAiScanSummary(scanResult: ScanResult): Promise<string> {
    if (!process.env.API_KEY) {
        return Promise.resolve("AI analysis is unavailable. API key is not configured.");
    }
    
    try {
        const prompt = buildPrompt(scanResult);
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        if (response.text) {
            return response.text;
        } else {
            throw new Error("Received an empty response from the AI.");
        }
    } catch (error) {
        console.error("Error getting AI summary:", error);
        return "An error occurred while analyzing the scan results with AI.";
    }
}