
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const parseError = (error: any): string => {
  const errStr = JSON.stringify(error).toLowerCase();
  
  if (errStr.includes("region not supported") || errStr.includes("permission_denied")) {
    return "情报源访问受限：您的 API Key 或当前网络节点不支持 Gemini 搜索模型。请切换至支持的地区。";
  }
  
  if (errStr.includes("xhr") || errStr.includes("rpc") || errStr.includes("6") || errStr.includes("500")) {
    return "情报侦测链路拥塞（通常因实时搜索任务过重导致）。请点击重试。";
  }
  
  if (errStr.includes("quota") || errStr.includes("429")) {
    return "API 调用配额暂时耗尽，请稍后再试。";
  }
  
  return error.message || "未知侦测故障，请检查网络后重试。";
};

const fetchWithRetry = async (fn: () => Promise<any>, retries = 3): Promise<any> => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      const waitTime = (4 - retries) * 1500;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      return fetchWithRetry(fn, retries - 1);
    }
    throw error;
  }
};

export const huntEvents = async (): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  
  // 确定搜索日期字符串
  const formatDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}年${m}月${day}日`;
  };

  const todayStr = formatDate(now);
  const yesterdayStr = formatDate(yesterday);

  const prompt = `
    【实战情报系统 - 顶级 A 股猎手模式】
    当前时间：${todayStr}。
    锁定目标日期：${yesterdayStr}（昨日）。
    
    任务：利用 Google Search 实时检索中国 A 股市场在【${yesterdayStr}】发生的重大异动。
    
    【强制性约束 - 违者扣分】
    1. **数量要求**：必须输出 **至少 10 个** 独立且真实发生的重大热点/异动事件。
    2. **时效性**：所有事件必须是【昨日】发生的政策发布、公司公告、突发行业新闻或盘面异动。严禁输出超过48小时的陈旧消息。
    3. **标的真实性**：每个事件关联的股票，必须提供该股在【此时此刻】或【最近一个交易日】的真实行情（价格、涨跌幅、成交额）。严禁胡编乱造。
    4. **回溯逻辑**：如果 ${yesterdayStr} 是周六、周日或节假日，请自动搜索并分析【上一个最近的交易日】。
    
    【分析维度】
    - 事件标题：简练、具备冲击力。
    - 摘要：深挖昨日该事件对行业的实质性改观。
    - 风险点：列出该逻辑可能被证伪的触发条件。
    - 关联标的理由：必须基于业务关联度、昨日盘面承接力度、以及后续预期差。
    
    JSON 输出 Schema:
    {
      "masterLogic": "昨日 A 股市场核心逻辑深度总结",
      "marketSentiment": "Bullish" | "Neutral" | "Bearish",
      "sectors": [{"name": "板块名", "logic": "异动核心驱动", "heat": 1-100}],
      "events": [
        {
          "title": "事件名称",
          "category": "Policy" | "Technology" | "Meeting" | "Macro",
          "type": "Positive" | "Neutral" | "Speculative",
          "summary": "昨日核心影响分析",
          "shortTermImpact": "未来数日走势预判",
          "longTermImpact": "长期产业价值重估",
          "marketReaction": "盘中具体表现（如封板、炸板、资金净流向情况）",
          "keyFactors": ["因子1", "因子2"],
          "impactScore": 1-100,
          "credibilityScore": 1-100,
          "sentiment": "Bullish" | "Neutral" | "Bearish",
          "sourceTypes": ["Official", "Forum", "Social", "VerticalMedia"],
          "historicalAnalogy": "历史对标案例",
          "invalidatingPoint": "具体的风险证伪点",
          "crowdingScore": 1-100,
          "stocks": [
            {
              "code": "代码",
              "name": "名称",
              "todayPerformance": "最新行情，例如: '¥18.65 (+4.2%)，成交额显著放量'",
              "relevance": 1-100,
              "upsidePotential": "剩余预期空间",
              "reason": "实质关联及昨日盘面反馈深度解析",
              "technicalSignal": "Breakout" | "Support" | "Resistance" | "Consolidation" | "Overbought" | "TrendFollowing",
              "capitalPosition": "资金占位状态",
              "stopLoss": "风控价位"
            }
          ]
        }
      ]
    }
  `;

  return fetchWithRetry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview", 
        contents: prompt,
        config: {
          temperature: 0, // 设定为 0 确保事实准确性，消除幻觉
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        },
      });

      const text = response.text;
      if (!text) throw new Error("搜索结果集为空，模型未能捕获到有效情报。");
      
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        throw new Error("模型输出格式异常，请稍后重试。");
      }

      // 提取引用来源
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sourceUrls = Array.from(new Set(groundingChunks.map((chunk: any) => chunk.web?.uri).filter(Boolean))) as string[];

      // 自动补齐 ID 和 来源
      return {
        ...parsed,
        events: (parsed.events || []).map((e: any, idx: number) => ({
          ...e,
          id: `ev-${idx}-${Date.now()}`,
          sourceUrls: sourceUrls.slice(0, 3), // 每个事件分摊一部分来源
          stocks: e.stocks || []
        })),
        timestamp: new Date().toLocaleString('zh-CN', { hour12: false })
      };
    } catch (err: any) {
      throw new Error(parseError(err));
    }
  });
};
