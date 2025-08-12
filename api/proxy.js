// File: api/proxy.js

export default async function handler(req, res) {
  // 1. Pastikan ini adalah permintaan POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // 2. Ambil kunci API rahasia dari Environment Variables
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    // 3. Siapkan URL Google AI dan data dari frontend
    const GOOGLE_AI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
    const requestBody = req.body;

    // 4. Teruskan permintaan ke Google AI
    const googleAIResponse = await fetch(GOOGLE_AI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    // 5. Tangani jika ada error dari Google
    if (!googleAIResponse.ok) {
      const errorText = await googleAIResponse.text();
      console.error('Google AI API Error:', errorText);
      return res.status(googleAIResponse.status).json({ error: 'Error from Google AI API', details: errorText });
    }

    // 6. Kirim kembali jawaban yang berhasil ke frontend
    const data = await googleAIResponse.json();
    res.status(200).json(data);

  } catch (error) {
    console.error('Proxy Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
