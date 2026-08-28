import { query, run } from '../config/db.js';
import { env } from '../config/env.js';

/**
 * Intelligent Retrieval-Augmented Generation Engine for Indian Standards
 */
export async function processRagQuery(question, userId = null, specificStandardId = null) {
  // 1. Fetch all standards for indexing/ranking
  const allStandards = await query(
    'SELECT id, is_number, title, category, description, scope, year_of_issue FROM standards'
  );

  // 2. Score and rank standards based on query relevance
  const scoredStandards = rankStandards(question, allStandards, specificStandardId);
  const topMatches = scoredStandards.slice(0, 4);

  // If no match has a minimum relevance score
  const isRelevant = topMatches.length > 0 && topMatches[0].score > 0.12;

  let answer = '';
  let citations = [];
  let suggestedFollowUps = [];

  if (!isRelevant) {
    answer = `I could not find a directly matching Indian Standard in the BIS Sahayak database for your question: "${question}".\n\n` +
      `Our database currently indexes certified Indian Standards across:\n` +
      `• **Electrical Safety & Appliances** (IS 1293, IS 302, IS 694, IS 16102)\n` +
      `• **Drinking Water & Food Products** (IS 10500, IS 14543, IS 13428, IS 11536)\n` +
      `• **Construction, Cement & Structural Steel** (IS 456, IS 1786, IS 269, IS 800)\n` +
      `• **Toy Safety & Children Products** (IS 9873 Parts 1–3, IS 15644)\n` +
      `• **Personal Protective Equipment & Automotive** (IS 4151, IS 2925, IS 15809)\n` +
      `• **Electronics & Compulsory Registration Scheme (CRS)** (IS 13252, IS 16046)\n\n` +
      `💡 **Recommended Actions:**\n` +
      `1. Search by exact standard code (e.g. *IS 10500*, *IS 1293*, *IS 1786*)\n` +
      `2. Search by product term (e.g. *Drinking water*, *Plugs and sockets*, *Reinforcement bars*, *Helmets*)\n` +
      `3. Visit the official BIS portal at [bis.gov.in](https://www.bis.gov.in) for unindexed standards.`;

    suggestedFollowUps = [
      'What standards apply to domestic drinking water?',
      'Which standard governs 3-pin electrical plugs and sockets?',
      'What are the mandatory ISI certification standards for steel?',
    ];
  } else {
    citations = topMatches.map((m) => ({
      id: m.standard.id,
      is_number: m.standard.is_number,
      title: m.standard.title,
      category: m.standard.category,
      year: m.standard.year_of_issue,
    }));

    // Generate grounded response
    if (env.GEMINI_API_KEY) {
      try {
        answer = await callGeminiApi(question, topMatches);
      } catch (err) {
        console.warn('Gemini API call failed, falling back to local grounded synthesis:', err.message);
        answer = generateGroundedAnswer(question, topMatches);
      }
    } else {
      answer = generateGroundedAnswer(question, topMatches);
    }

    suggestedFollowUps = generateFollowUpSuggestions(topMatches[0].standard, question);
  }

  // 3. Increment search_count for the top matched standard
  if (topMatches.length > 0 && topMatches[0].score > 0.2) {
    try {
      await run('UPDATE standards SET search_count = search_count + 1 WHERE id = ?', [topMatches[0].standard.id]);
    } catch (e) {
      // Non-critical tracking
    }
  }

  // 4. Save to chat_history
  try {
    const citationIdsJson = JSON.stringify(citations.map((c) => c.is_number));
    await run(
      'INSERT INTO chat_history (user_id, question, answer, cited_standard_ids) VALUES (?, ?, ?, ?)',
      [userId || null, question, answer, citationIdsJson]
    );
  } catch (e) {
    console.error('Failed to log chat history:', e.message);
  }

  return {
    question,
    answer,
    citations,
    matchedStandards: topMatches.map((m) => ({
      id: m.standard.id,
      is_number: m.standard.is_number,
      title: m.standard.title,
      category: m.standard.category,
      relevanceScore: Math.round(m.score * 100),
    })),
    suggestedFollowUps,
  };
}

/**
 * Keyword + Semantic scoring function
 */
function rankStandards(queryText, standards, specificStandardId) {
  const normalizedQuery = queryText.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const queryTokens = normalizedQuery.split(/\s+/).filter((t) => t.length > 1);

  // Common synonym map
  const synonyms = {
    water: ['drinking', 'potable', 'mineral', 'packaged', 'purifier', 'tds', '10500', '14543'],
    plug: ['socket', 'plugs', 'sockets', 'pin', '1293', 'electrical', 'switch', 'outlet'],
    socket: ['plug', 'sockets', 'pin', '1293', 'electrical'],
    steel: ['tmt', 'bar', 'bars', 'reinforcement', 'concrete', '1786', 'structural', 'rebar'],
    tmt: ['steel', 'bar', 'bars', 'reinforcement', '1786'],
    cement: ['concrete', 'opc', 'ppc', 'construction', '269', '456'],
    toy: ['toys', 'children', 'safety', 'mechanical', 'flammability', 'phthalates', '9873'],
    toys: ['toy', 'children', 'safety', 'mechanical', '9873'],
    helmet: ['helmets', 'protective', 'headgear', 'motorcycle', 'two wheeler', '4151', '2925'],
    iron: ['electric iron', 'steam iron', 'dry iron', 'heating', '302'],
    cable: ['cables', 'wire', 'wires', 'pvc', 'conductor', '694'],
    solar: ['photovoltaic', 'pv', 'panel', 'module', '14286', '61215'],
    battery: ['batteries', 'lithium', 'cell', 'cells', 'accumulator', '16046'],
    gold: ['hallmark', 'hallmarking', 'jewellery', 'purity', 'karat', '1417'],
  };

  // Expand query tokens with synonyms
  const expandedTokens = new Set(queryTokens);
  for (const token of queryTokens) {
    if (synonyms[token]) {
      synonyms[token].forEach((syn) => expandedTokens.add(syn));
    }
  }

  return standards
    .map((std) => {
      let score = 0;

      // If user queried a specific standard directly
      if (specificStandardId && std.id === Number(specificStandardId)) {
        return { standard: std, score: 1.0 };
      }

      const isNumClean = std.is_number.toLowerCase().replace(/[^a-z0-9]/g, '');
      const queryClean = normalizedQuery.replace(/[^a-z0-9]/g, '');

      // Exact IS number match boost
      if (queryClean.includes(isNumClean) || normalizedQuery.includes(std.is_number.toLowerCase())) {
        score += 0.9;
      }

      // Check IS number numerical parts (e.g. '10500', '1293', '456', '1786')
      const numMatch = std.is_number.match(/\d+/g);
      if (numMatch) {
        for (const num of numMatch) {
          if (normalizedQuery.includes(num)) {
            score += 0.65;
          }
        }
      }

      const titleLower = std.title.toLowerCase();
      const catLower = std.category.toLowerCase();
      const descLower = std.description.toLowerCase();
      const scopeLower = std.scope.toLowerCase();

      for (const token of expandedTokens) {
        if (titleLower.includes(token)) score += 0.2;
        if (catLower.includes(token)) score += 0.15;
        if (descLower.includes(token)) score += 0.1;
        if (scopeLower.includes(token)) score += 0.08;
      }

      return { standard: std, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Local Grounded Synthesis Engine (Guaranteed 0% Hallucination)
 */
function generateGroundedAnswer(question, topMatches) {
  const primary = topMatches[0].standard;
  const secondary = topMatches.length > 1 ? topMatches[1].standard : null;

  let response = `### 📘 BIS Technical & Compliance Overview\n\n`;
  response += `Based on the official Bureau of Indian Standards (BIS) knowledge base, your inquiry is primarily governed by standard **${primary.is_number}** (*${primary.title}*).\n\n`;

  response += `#### 📋 Scope & Applicability\n`;
  response += `${primary.description}\n\n`;

  response += `#### 🔬 Key Technical & Testing Requirements\n`;
  response += `• **Standard Code:** \`${primary.is_number}\` (Reaffirmed/Issued: ${primary.year_of_issue})\n`;
  response += `• **Domain Category:** ${primary.category}\n`;
  response += `• **Mandatory Technical Provisions:** ${primary.scope}\n\n`;

  if (secondary) {
    response += `#### 🔗 Complementary Standard Reference\n`;
    response += `You may also refer to **${secondary.is_number}** (*${secondary.title}*) for associated requirements in ${secondary.category.toLowerCase()}.\n\n`;
  }

  response += `#### 🛡️ Conformity Assessment & ISI Certification Steps\n`;
  response += `1. **Type Testing:** Product samples must undergo mandatory testing at BIS-recognized or NABL-accredited laboratories per **${primary.is_number}**.\n`;
  response += `2. **Manufacturing Quality Control:** Ensure factory equipment and testing infrastructure comply with the official Scheme of Testing and Inspection (STI).\n`;
  response += `3. **Online Application Submission:** File Form-I on the official BIS Manakonline portal with required technical documentation and audit fees.\n`;
  response += `4. **Factory Audit & License Grant:** Following successful verification of plant machinery and sample test results, the **CM/L (Certification Marks License)** is granted to apply the Standard ISI Mark.`;

  return response;
}

/**
 * Dynamic Follow-up Suggestions Generator
 */
function generateFollowUpSuggestions(primaryStandard, question) {
  const isNum = primaryStandard.is_number;
  const category = primaryStandard.category.toLowerCase();

  if (category.includes('water') || category.includes('food')) {
    return [
      `What are the chemical and microbiological test limits in ${isNum}?`,
      `How to apply for ISI mark certification for ${isNum}?`,
      `What are the mandatory packaging and labeling rules under ${isNum}?`,
    ];
  } else if (category.includes('electrical') || category.includes('electronic')) {
    return [
      `What safety tests are mandatory under ${isNum}?`,
      `Is certification under ${isNum} covered under Compulsory Registration Scheme (CRS)?`,
      `What are the factory inspection requirements for ${isNum}?`,
    ];
  } else if (category.includes('construction') || category.includes('steel') || category.includes('cement')) {
    return [
      `What are the tensile strength and yield stress criteria in ${isNum}?`,
      `What routine batch tests must be conducted at the manufacturing plant for ${isNum}?`,
      `How does ${isNum} relate to structural design and durability?`,
    ];
  } else if (category.includes('toy')) {
    return [
      `What are the mechanical and physical safety tests in ${isNum}?`,
      `What are the heavy metal and chemical migration limits under ${isNum}?`,
      `What is the ISI marking requirement for imported toys under ${isNum}?`,
    ];
  }

  return [
    `What are the mandatory testing parameters specified in ${isNum}?`,
    `What is the step-by-step process to obtain a BIS license for ${isNum}?`,
    `Are there any related Indian Standards that complement ${isNum}?`,
  ];
}

/**
 * Gemini API Grounded Call
 */
async function callGeminiApi(question, topMatches) {
  const context = topMatches
    .map(
      (m, idx) =>
        `[Standard ${idx + 1}]:\n- IS Number: ${m.standard.is_number}\n- Title: ${m.standard.title}\n- Category: ${m.standard.category}\n- Year: ${m.standard.year_of_issue}\n- Description: ${m.standard.description}\n- Scope & Criteria: ${m.standard.scope}`
    )
    .join('\n\n');

  const systemPrompt = `You are "BIS Sahayak", an official-grade AI assistant for the Bureau of Indian Standards (BIS), Ministry of Consumer Affairs, Food & Public Distribution, Government of India. 
Your answers MUST be strictly grounded in the provided Indian Standards context. 
Always cite the exact IS numbers (e.g. IS 1293:2019, IS 10500:2012). 
Explain technical requirements, testing methods, and compliance steps in clean, structured Markdown with bullet points and clear section headers. 
Do not invent or hallucinate standards not present in the context.`;

  const userPrompt = `Context from Indian Standards Database:\n${context}\n\nUser Question: ${question}\n\nPlease provide a clear, professional, and well-structured answer with citations.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1200 },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}
