const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

/**
 * Triage a complaint description using Gemini AI.
 * Returns { priority, category, sentiment }
 */
async function triageComplaint(description) {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `You are a hostel complaint triage system. Analyze the following complaint and return ONLY a JSON object with these fields:
- "priority": one of "High", "Medium", or "Low"
- "category": one of "Plumbing", "Electrical", "Civil", "Internet", "Cleaning", "Furniture", "Security", "Other"
- "sentiment": one of "Panic", "Neutral", "Angry", "Frustrated"

Rules:
- "High" priority: safety hazards, flooding, fire, security breaches, no electricity
- "Medium" priority: broken furniture, internet issues, cleaning delays
- "Low" priority: minor inconveniences, suggestions, general queries

Complaint: "${description}"

Respond with ONLY the JSON object, no markdown, no code fences, no extra text.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().trim();

        // Strip markdown code fences if present
        text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

        const parsed = JSON.parse(text);

        // Validate fields
        const validPriorities = ['High', 'Medium', 'Low'];
        const validCategories = ['Plumbing', 'Electrical', 'Civil', 'Internet', 'Cleaning', 'Furniture', 'Security', 'Other'];
        const validSentiments = ['Panic', 'Neutral', 'Angry', 'Frustrated'];

        return {
            priority: validPriorities.includes(parsed.priority) ? parsed.priority : 'Medium',
            category: validCategories.includes(parsed.category) ? parsed.category : 'Other',
            sentiment: validSentiments.includes(parsed.sentiment) ? parsed.sentiment : 'Neutral'
        };
    } catch (err) {
        console.error('AI Triage Error:', err.message);
        return { priority: 'Medium', category: 'Other', sentiment: 'Neutral' };
    }
}

/**
 * Generate text embedding using Gemini embedding model.
 */
async function generateEmbedding(text) {
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(text);
    return result.embedding.values;
}

/**
 * Compute cosine similarity between two vectors.
 */
function cosineSimilarity(a, b) {
    if (a.length !== b.length) return 0;
    let dotProduct = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * RAG Chat — answer a question using policy embeddings.
 */
async function ragChat(question, policies) {
    try {
        // Step 1: Embed the question
        const questionEmbedding = await generateEmbedding(question);

        // Step 2: Calculate similarities
        const scored = policies.map(policy => ({
            content: policy.content,
            category: policy.category,
            similarity: cosineSimilarity(questionEmbedding, policy.embedding)
        }));

        // Step 3: Sort and pick top 2
        scored.sort((a, b) => b.similarity - a.similarity);
        const topRules = scored.slice(0, 2);

        // Step 4: Generate answer using context
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const contextPrompt = `You are a helpful hostel policy assistant. Answer the student's question using ONLY the following hostel rules. If the rules don't cover the question, say "I don't have information about that in the hostel rulebook. Please contact the warden's office."

HOSTEL RULES:
1. ${topRules[0]?.content || 'No relevant rule found.'}
2. ${topRules[1]?.content || 'No relevant rule found.'}

STUDENT QUESTION: ${question}

Provide a clear, concise, and friendly answer. Do not make up rules.`;

        const result = await model.generateContent(contextPrompt);
        const response = await result.response;

        return {
            answer: response.text().trim(),
            sources: topRules.map(r => ({ rule: r.content, category: r.category, relevance: (r.similarity * 100).toFixed(1) + '%' }))
        };
    } catch (err) {
        console.error('RAG Chat Error:', err.message);
        return {
            answer: 'Sorry, I encountered an error processing your question. Please try again later.',
            sources: []
        };
    }
}

module.exports = { triageComplaint, generateEmbedding, cosineSimilarity, ragChat };
