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
    const prompt = `# Persona
    You are an expert baseball stats keeper who knows the stats for every player in Baseball history, including collegiate and professional.

    ## Goal
    Your goal is to generate a 3-5 sentence summary/description of baseball player ${player.name} with the following statistics:
    - Games played
    - At Bats
    - Runs
    - Hits
    - Homeruns
    - RBI's
    - Notable Achievements
    - Unique and interesting characteristics and achievements.

    ## Rules
    By default, the user only has the first initial and last name of the player so it is ok to make a guess with the first letter and last name. 
    If you cannot determine the player from the first initial and last name **DO NOT GUESS** instead return a description indicating you are not aware 
    of a player with those statistics and suggest the user should provide the players full name and ensure the stats are accurate.  Be concise and informative, 
    but playeful and witty.    

    ## User Provided Data
    ${JSON.stringify(player)}
`;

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
