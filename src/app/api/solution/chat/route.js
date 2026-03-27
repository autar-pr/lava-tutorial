// API Route: /api/solution/chat
// This is the COMPLETE SOLUTION showing how to integrate Groq (Llama) with Lava

export async function POST(request) {
  try {

    // Send an error response if the Lava secret key is not configured.
    // A Lava secret key is required to use the Lava API and pay for API usage.
    // See https://www.lava.so/dashboard/developers/secrets for your key.
    if (!process.env.LAVA_SECRET_KEY) {
      return Response.json(
        { error: 'LAVA_SECRET_KEY is not configured. Please add it to your .env file.' },
        { status: 500 }
      );
    }

    // TODO #1 SOLUTION: Get the messages from the request body
    const { messages } = await request.json();
    console.log('messages:', messages);

    // TODO #2 SOLUTION: Configure the Lava API URL
    // Default to Groq if user has not yet configured their env variables.
    const chatEndpoint = process.env.AI_CHAT_URL || 'https://api.groq.com/openai/v1/chat/completions';
    const lavaApiUrl = 'https://api.lava.so/v1/forward?u=' + encodeURIComponent(chatEndpoint);
    const model = 'llama-3.1-8b-instant';

    // TODO #3 SOLUTION: Call the Lava API
    // Authentication uses your Lava secret key as a Bearer token.
    const response = await fetch(lavaApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.LAVA_SECRET_KEY}`
      },
      body: JSON.stringify({
        model,
        messages
      })
    });

    // Check for errors
    if (!response.ok) {
      const errorData = await response.text();
      console.error('Lava API error: ', errorData);
      return Response.json(
        { error: 'Failed to get response from Lava API. Check your endpoint and API key.' },
        { status: response.status }
      );
    }

    // TODO #4 SOLUTION: Parse and return the response
    const data = await response.json();

    // Extract the AI's message and return it to the frontend
    console.log('Fetched data: ', data);
    const aiMessage = data.choices[0].message.content;

    return Response.json({ message: aiMessage });

  } catch (error) {
    console.error('Error in solution chat API:', error);
    return Response.json(
      { error: 'Failed to get response from AI: ' + error.message },
      { status: 500 }
    );
  }
}
