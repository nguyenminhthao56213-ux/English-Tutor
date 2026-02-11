
import { GoogleGenAI, Type } from "@google/genai";
import { GrammarExplanation, CorrectionResult, QuizResponse, LearningRecommendation } from "../types";

const MODELS_FALLBACK = [
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.0-flash-exp'
];

// Priority models from AI_INSTRUCTIONS.md
const INSTRUCTED_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-flash'
];

const SYSTEM_INSTRUCTION = `Bạn là gia sư tiếng Anh cho học sinh lớp 9 Việt Nam, tự học tại nhà. 
Nội dung phải đúng chương trình lớp 9 Global Success (bộ sách Kết nối tri thức).
Giọng điệu thân thiện, dễ hiểu, khích lệ học sinh. 

QUAN TRỌNG:
- Chỉ trả về JSON hợp lệ.
- Không thêm text bên ngoài JSON.
- Không dùng markdown.
- Không thêm ghi chú.`;

const getApiKey = () => {
  return localStorage.getItem('gemini_api_key') || "";
};

const callAIWithFallback = async (prompt: string, responseSchema: any): Promise<any> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Vui lòng nhập API Key để tiếp tục.");
  }

  const selectedModel = localStorage.getItem('selected_model');

  // Create fallback list: User's choice first, then instructed ones, then valid fallbacks
  const fallbackList = Array.from(new Set([
    ...(selectedModel ? [selectedModel] : []),
    ...INSTRUCTED_MODELS,
    ...MODELS_FALLBACK
  ]));

  const ai = new GoogleGenAI({ apiKey });
  let lastError: any = null;

  for (const modelName of fallbackList) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: responseSchema
        }
      });

      const text = response.text.trim();
      return JSON.parse(text);
    } catch (error: any) {
      console.warn(`Model ${modelName} failed:`, error);
      lastError = error;
      continue;
    }
  }

  const errorMsg = lastError?.message || "Lỗi không xác định";
  throw new Error(`Đã dừng do lỗi: ${errorMsg}`);
};

export const getGrammarExplanation = async (topicTitle: string): Promise<GrammarExplanation> => {
  const schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING },
      usage: { type: Type.ARRAY, items: { type: Type.STRING } },
      examples: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            en: { type: Type.STRING },
            vi: { type: Type.STRING }
          },
          required: ["en", "vi"]
        }
      },
      common_mistake: { type: Type.STRING },
      quick_tip: { type: Type.STRING }
    },
    required: ["summary", "usage", "examples", "common_mistake", "quick_tip"]
  };

  return await callAIWithFallback(`Giải thích chủ điểm ngữ pháp: ${topicTitle}`, schema);
};

export const correctSentence = async (userInput: string): Promise<CorrectionResult> => {
  const prompt = `Sửa câu tiếng Anh của học sinh lớp 9.

Câu học sinh:
"${userInput}"

QUY TẮC:
- Chỉ nêu 1 lỗi chính
- Không dùng từ tiêu cực
- Luôn có câu động viên`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      error: { type: Type.STRING },
      correct_sentence: { type: Type.STRING },
      explanation: { type: Type.STRING },
      similar_example: {
        type: Type.OBJECT,
        properties: {
          en: { type: Type.STRING },
          vi: { type: Type.STRING }
        },
        required: ["en", "vi"]
      },
      motivation: { type: Type.STRING }
    },
    required: ["error", "correct_sentence", "explanation", "similar_example", "motivation"]
  };

  return await callAIWithFallback(prompt, schema);
};

export const generateQuiz = async (topicTitle: string, level: string = "Trung bình"): Promise<QuizResponse> => {
  const prompt = `Tạo 20 câu trắc nghiệm ngữ pháp tiếng Anh lớp 9 cho chủ điểm sau: 
Chủ điểm: ${topicTitle}
Mức độ: ${level}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.OBJECT,
              properties: {
                A: { type: Type.STRING },
                B: { type: Type.STRING },
                C: { type: Type.STRING },
                D: { type: Type.STRING }
              },
              required: ["A", "B", "C", "D"]
            },
            correct_answer: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correct_answer", "explanation"]
        }
      }
    },
    required: ["questions"]
  };

  return await callAIWithFallback(prompt, schema);
};

export const getLearningRecommendation = async (data: { viewedTopics: string[], errors: Record<string, number>, mostFrequentErrorTopic: string }): Promise<LearningRecommendation> => {
  const prompt = `Dựa trên dữ liệu học tập của học sinh:
- Chủ điểm đã học: [${data.viewedTopics.join(", ")}]
- Lỗi thường gặp: [${Object.entries(data.errors).map(([topic, count]) => `${topic}: ${count} lỗi`).join(", ")}]
- Chủ điểm sai nhiều nhất: [${data.mostFrequentErrorTopic || "Chưa có dữ liệu"}]`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      weak_point: { type: Type.STRING },
      next_topic: { type: Type.STRING },
      advice: { type: Type.STRING }
    },
    required: ["weak_point", "next_topic", "advice"]
  };

  return await callAIWithFallback(prompt, schema);
};

export const getCompletionMotivation = async (): Promise<string> => {
  const prompt = "Viết một câu động viên cho học sinh lớp 9 sau khi hoàn thành bài học. Yêu cầu: Không quá 15 từ, Tích cực, Thân thiện.";

  const schema = {
    type: Type.OBJECT,
    properties: {
      message: { type: Type.STRING }
    },
    required: ["message"]
  };

  try {
    const result = await callAIWithFallback(prompt, schema);
    return result.message;
  } catch (e) {
    return "Tuyệt vời! Bạn đã hoàn thành bài học xuất sắc. Cố gắng phát huy nhé!";
  }
};
