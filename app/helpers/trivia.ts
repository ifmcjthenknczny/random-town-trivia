import wiki from 'wikipedia';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

async function getCityTrivia(town: string) {
    try {
        wiki.setLang('pl');
        const page = await wiki.page(town, {});
        const content = await page.intro();

        const prompt = `Na podstawie poniższego opisu miasta ${town}, 
        wypisz 3 krótkie i mega ciekawe ciekawostki po polsku (historyczne, geograficzne lub dziwne fakty). 
        Format: JSON { "trivia": ["...", "...", "..."] }. Jeśli nie ma nic ciekawego, zwróć { "trivia": [] }.
        Oto tekst: ${content}`;

        const result = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL!,
            contents: prompt,
        });

        return result.text;

    } catch (error) {
        console.error("Błąd:", error);
    }
}

// Odpalasz dla dowolnego miasta
getCityTrivia("Szczebrzeszyn");