import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { GoogleGenerativeAI } from '@google/generative-ai'

const geminiApiKey = defineSecret('GEMINI_API_KEY')

export interface VisionAnalysisResult {
  category: string
  object: string
  color: string
  brand: string
  visible_features: string[]
  confidence: number
}

export const analyzeItemImage = onCall(
  { secrets: [geminiApiKey], cors: true },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required to analyze images.')
    }

    const { imageBase64, mimeType } = request.data as {
      imageBase64?: string
      mimeType?: string
    }

    if (!imageBase64 || !mimeType) {
      throw new HttpsError('invalid-argument', 'imageBase64 and mimeType are required.')
    }

    const genAI = new GoogleGenerativeAI(geminiApiKey.value())
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = `Analyze this lost/found item photograph. Return ONLY valid JSON with these exact keys:
{
  "category": "one of: Wallets, Phones, ID cards, Laptops, Earphones, Bottles, Books, Bags, Keys, Other",
  "object": "short object name",
  "color": "primary visible color",
  "brand": "visible brand or 'unknown'",
  "visible_features": ["up to 4 concise visible details"],
  "confidence": 0.0 to 1.0
}
Do not invent details not visible in the image.`

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: imageBase64, mimeType } },
    ])

    const text = result.response.text().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(text) as VisionAnalysisResult
    return parsed
  },
)
