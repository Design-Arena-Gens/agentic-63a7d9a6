import { NextResponse } from 'next/server'

const demoScripts: { [key: string]: string[] } = {
  motivational: [
    `🔥 Wake up at 5 AM every single day.

Why? Because while everyone else is sleeping, you're building your empire.

Success isn't comfortable. It's not easy. But it's worth it.

Every morning you hit snooze, you're telling your dreams to wait.

Stop waiting. Start doing.

Your future self will thank you. 💪`,

    `Fear is just False Evidence Appearing Real.

That thing you're scared to do? Do it anyway.

The magic happens outside your comfort zone.

Every successful person you admire faced the same fears you have right now.

The difference? They didn't let fear win.

Take action today. 🚀`,

    `You don't need motivation. You need discipline.

Motivation gets you started. Discipline keeps you going.

Do it when you don't feel like it. That's when champions are made.

Your competition is working right now. Are you?

Success is the result of daily habits, not once-in-a-lifetime transformations.

Be consistent. Be unstoppable. 💯`
  ],
  educational: [
    `Did you know your brain uses 20% of your body's energy?

Here's how to optimize it:

1. Sleep 7-9 hours
2. Stay hydrated
3. Exercise regularly
4. Learn new skills
5. Practice meditation

Your brain is your most powerful tool. Treat it right. 🧠`,

    `The 80/20 Rule (Pareto Principle):

80% of results come from 20% of efforts.

In business: 80% of sales come from 20% of customers
In life: 80% of happiness comes from 20% of activities

Focus on what truly matters.

Work smarter, not harder. 📊`
  ],
  storytelling: [
    `He failed 1,000 times before success.

Thomas Edison didn't see them as failures.

He saw them as 1,000 ways that didn't work.

Then he invented the light bulb and changed the world forever.

Your breakthrough is coming. Keep going. 💡`,

    `She was rejected by 12 publishers.

They said nobody would want to read her book.

J.K. Rowling kept trying.

Harry Potter became the best-selling book series in history.

Never let rejection define you. ✨`
  ],
  facts: [
    `The human body replaces itself every 7-10 years.

You're literally not the same person you were a decade ago.

Every cell, every atom has been replaced.

If your body can completely transform, so can your life.

Change is possible. 🌟`,

    `Honey never spoils.

Archaeologists found 3,000-year-old honey in Egyptian tombs.

It was still perfectly edible.

Some things are built to last forever.

Build something timeless today. 🍯`
  ],
  tips: [
    `5 habits of successful people:

1. They wake up early
2. They read daily
3. They set clear goals
4. They network consistently
5. They never stop learning

Which one will you start today? ✅`,

    `The 2-minute rule:

If it takes less than 2 minutes, do it now.

Reply to that email. Make your bed. Write that note.

Small actions compound into big results.

Stop procrastinating. Start doing. ⏱️`
  ]
}

export async function POST(request: Request) {
  try {
    const { topic, niche, apiKey } = await request.json()

    let script = ''

    // If API key provided, try to use OpenAI
    if (apiKey && apiKey.startsWith('sk-')) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4-turbo-preview',
            messages: [
              {
                role: 'system',
                content: `You are an expert at creating viral short-form video scripts for TikTok, YouTube Shorts, and Instagram Reels. Create engaging, hook-driven scripts that are 30-60 seconds long when spoken. Use line breaks for pacing. Include emojis strategically. Focus on ${niche} content.`
              },
              {
                role: 'user',
                content: `Create a viral short-form video script about: ${topic}`
              }
            ],
            max_tokens: 300,
            temperature: 0.8
          })
        })

        if (response.ok) {
          const data = await response.json()
          script = data.choices[0].message.content
        }
      } catch (error) {
        console.error('OpenAI API error:', error)
      }
    }

    // Fallback to demo scripts if no API key or API failed
    if (!script) {
      const nicheScripts = demoScripts[niche] || demoScripts.motivational
      script = nicheScripts[Math.floor(Math.random() * nicheScripts.length)]
    }

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500))

    return NextResponse.json({
      success: true,
      script: script,
      topic: topic,
      niche: niche
    })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate script' },
      { status: 500 }
    )
  }
}
