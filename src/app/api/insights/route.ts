import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { dataSummary } = await request.json();

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY is not configured. Copy .env.example to .env.local and set your key.' },
        { status: 500 }
      );
    }
    const apiUrl = process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
    const model = process.env.AI_MODEL || 'meta-llama/llama-3.2-3b-instruct:free';

    // Prepare the prompt
    const prompt = `Analyze this dataset summary and provide insights:

Columns: ${dataSummary.columns.join(', ')}
Row Count: ${dataSummary.rowCount}
Column Types: ${JSON.stringify(dataSummary.columnTypes)}
Sample Data (first 10 rows): ${JSON.stringify(dataSummary.sampleData, null, 2)}

Please provide 4-5 specific insights about:
1. Data quality and completeness
2. Interesting patterns or correlations
3. Potential anomalies or outliers
4. Visualization recommendations
5. Analysis suggestions

Format each insight as JSON with: type (summary/pattern/anomaly/recommendation), title, description, and confidence (0-1).
Return your response as a valid JSON array only, with no additional text.`;

    // Make request to OpenRouter API
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': request.headers.get('referer') || 'http://localhost:3000',
        'X-Title': 'CSV Data Visualizer',
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 4000,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenRouter API error:', errorData);
      throw new Error(`API request failed: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    
    // Extract the content from the response
    const content = data.choices?.[0]?.message?.content || '';
    
    // Try to parse JSON from the response
    let insights = [];
    try {
      // First try to parse the entire content as JSON
      insights = JSON.parse(content);
    } catch (parseError) {
      // If that fails, try to find a JSON array in the content
      try {
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          insights = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON array found in response');
        }
      } catch (secondParseError) {
        // Fallback to basic insights if parsing fails
        console.warn('Failed to parse AI response as JSON, using fallback');
        insights = [
          {
            type: 'summary',
            title: 'Analysis Complete',
            description: content.slice(0, 200) || 'Analysis completed successfully.',
            confidence: 0.8,
          },
          {
            type: 'pattern',
            title: 'Data Structure',
            description: `Dataset with ${dataSummary.rowCount} rows and ${dataSummary.columns.length} columns analyzed.`,
            confidence: 0.85,
          },
          {
            type: 'recommendation',
            title: 'Visualization Suggestion',
            description: 'Consider creating bar charts for categorical data and scatter plots for numeric correlations.',
            confidence: 0.75,
          },
        ];
      }
    }

    // Ensure insights is an array and has valid structure
    if (!Array.isArray(insights)) {
      insights = [insights];
    }

    // Validate and clean up insights
    insights = insights.map(insight => ({
      type: insight.type || 'summary',
      title: insight.title || 'Insight',
      description: insight.description || 'No description available',
      confidence: typeof insight.confidence === 'number' ? insight.confidence : 0.8,
    }));

    return NextResponse.json({ insights });
  } catch (error) {
    console.error('Error generating insights:', error);
    
    // Return a more helpful error response with fallback insights
    return NextResponse.json({
      insights: [
        {
          type: 'error',
          title: 'Analysis Error',
          description: 'Unable to generate AI insights. Please check your API configuration.',
          confidence: 0.5,
        },
        {
          type: 'summary',
          title: 'Basic Statistics',
          description: 'You can still use the visualization tools to explore your data manually.',
          confidence: 0.9,
        },
      ],
      error: error instanceof Error ? error.message : 'Failed to generate insights',
    }, { status: 200 }); // Return 200 with error info instead of 500 to avoid breaking the UI
  }
}