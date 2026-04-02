export interface AIResult {
  whys: string[]
  rootCause: string
  actions: string[]
}

export async function deconstructWithAI(problemTitle: string, apiKey: string): Promise<AIResult> {
  const prompt = `Jesteś ekspertem od analizy problemów metodą 5 Why i PDCA.

Problem: "${problemTitle}"

Odpowiedz TYLKO w formacie JSON (bez markdown, bez komentarzy):
{
  "whys": ["dlaczego 1", "dlaczego 2", "dlaczego 3", "dlaczego 4", "dlaczego 5"],
  "rootCause": "główna przyczyna w 1-2 zdaniach",
  "actions": ["konkretna akcja 1", "konkretna akcja 2", "konkretna akcja 3"]
}

Zasady:
- każde "dlaczego" powinno wynikać z poprzedniego
- przyczyna główna musi być konkretna i actionable
- akcje muszą być konkretne, wykonalne dziś lub w ciągu tygodnia
- odpowiadaj po polsku`

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
      }),
    }
  )

  if (!res.ok) throw new Error(`API error: ${res.status}`)

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

  // Strip markdown fences if present
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean) as AIResult
}
