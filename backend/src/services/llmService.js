import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate player description using OpenAI GPT-4o-mini
 * @param {Object} player - Player object with stats
 * @returns {Promise<string>} Generated description
 */
export async function generatePlayerDescription(player) {
  try {
    const prompt = `Generate a 2-3 sentence description of baseball player ${player.name} with the following statistics:
${player.hits} hits, ${player.homeRuns} home runs, and a ${player.battingAverage.toFixed(3)} batting average.
Focus on their playing style and career highlights. Be concise and informative.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a knowledgeable baseball analyst who writes concise, engaging player descriptions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    });

    return completion.choices[0]?.message?.content || 'No description available.';
  } catch (error) {
    console.error('Error generating player description:', error.message);
    throw new Error(`Failed to generate description: ${error.message}`);
  }
}
