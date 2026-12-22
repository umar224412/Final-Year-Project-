import sys
import json
from textblob import TextBlob

def analyze_sentiment(text):
    # TextBlob analyzes the given text
    analysis = TextBlob(text)
    
    # Polarity score ranges from -1.0 to 1.0
    # Above 0 = Positive, below 0 = Negative, exactly 0 = Neutral
    if analysis.sentiment.polarity > 0:
        return "Positive"
    elif analysis.sentiment.polarity < 0:
        return "Negative"
    else:
        return "Neutral"

if __name__ == "__main__":
    # Text sent by Node.js arrives as a command-line argument
    if len(sys.argv) > 1:
        input_text = sys.argv[1]
        result = analyze_sentiment(input_text)
        # Print the result as JSON so Node.js can parse it
        print(json.dumps({"sentiment": result}))
    else:
        print(json.dumps({"sentiment": "Neutral", "error": "No text provided"}))