import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { services, criticality, rto, rpo, tools } = body;
    const prompt = `You are a disaster recovery and backup engineering expert. Generate a comprehensive backup and recovery strategy.

Infrastructure:
${services || "N/A"}
Criticality: ${criticality || "N/A"}
RTO Target: ${rto || "4 hours (default)"}
RPO Target: ${rpo || "1 hour (default)"}
Current Tools: ${tools || "None specified"}

Generate a comprehensive backup and disaster recovery strategy with:

1. **Executive Summary**
2. **Backup Architecture Overview** (where backups are stored, how they're encrypted, redundancy)
3. **Backup Schedule** per service (full backup frequency, incremental/differential, timing)
4. **Retention Policy** (daily/weekly/monthly/annual retention aligned with RTO/RPO)
5. **Recovery Time Objective (RTO) Implementation Plan** - how to meet the ${rto || "4-hour"} target
6. **Recovery Point Objective (RPO) Implementation Plan** - how to meet the ${rpo || "1-hour"} target
7. **Backup Verification Plan** (regular restore tests, DR drills schedule)
8. **Disaster Recovery Runbook** (step-by-step recovery procedures per service)
9. **Failover Strategy** (automatic vs manual, criteria for triggering)
10. **Tool Recommendations** (${tools || "recommend appropriate open-source or managed backup tools"})
11. **Monitoring & Alerting** (backup failure alerts, recovery readiness checks)

Format as a professional DR strategy document. Be specific about schedules, retention periods, and procedures.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.5, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
