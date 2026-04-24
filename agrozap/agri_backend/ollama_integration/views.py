import os
import requests
import logging
from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
import ollama
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

@api_view(['POST'])
def ask_ollama(request):
    try:
        question = request.data.get('question')
        print(f"\n--- Chatbot Request: {question} ---")
        if not question:
            return Response({'error': 'No question provided'}, status=400)
        
        cloud_api_key = os.getenv("OLLAMA_CLOUD_API_KEY")
        cloud_url = os.getenv("OLLAMA_CLOUD_URL")
        cloud_model = os.getenv("OLLAMA_CLOUD_MODEL", "llama3")

        # Check if we should use Cloud API
        if cloud_api_key and cloud_api_key != "your_api_key_here" and cloud_url:
            print(f"DEBUG: Attempting Cloud API: {cloud_url}")
            headers = {
                "Authorization": f"Bearer {cloud_api_key}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": cloud_model,
                "messages": [{"role": "user", "content": question}],
                "stream": False
            }
            
            try:
                print(f"DEBUG: Payload: {payload}")
                response = requests.post(cloud_url, json=payload, headers=headers, timeout=20)
                print(f"DEBUG: Cloud Response Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    print(f"DEBUG: Cloud Response Body: {data}")
                    
                    # Try Ollama direct message format first
                    if 'message' in data and 'content' in data['message']:
                        bot_response = data['message']['content']
                    # Try OpenAI format
                    elif 'choices' in data:
                        bot_response = data['choices'][0]['message']['content']
                    # Try text format
                    elif 'response' in data:
                        bot_response = data['response']
                    else:
                        bot_response = str(data)
                        
                    print("DEBUG: Cloud API Success")
                    return Response({'response': bot_response})
                else:
                    print(f"DEBUG: Cloud API Error Details: {response.text}")
                    return Response({'error': f"Cloud API error ({response.status_code}): {response.text}"}, status=response.status_code)
            except Exception as cloud_err:
                print(f"DEBUG: Cloud Connection Error: {str(cloud_err)}")
                # Fall through to local fallback below
        
        # Fallback to local Ollama
        print("DEBUG: Falling back to Local Ollama...")
        try:
            response = ollama.generate(model='llama3', prompt=question)
            print("DEBUG: Local Ollama Success")
            return Response({'response': response['response']})
        except Exception as local_err:
            print(f"DEBUG: Local Ollama Error: {str(local_err)}")
            return Response({
                'error': 'Chatbot failed.',
                'details': f"Local error: {str(local_err)}. Make sure Ollama is running and you have run 'ollama pull llama3'."
            }, status=500)

    except Exception as e:
        print(f"DEBUG: Global Chatbot Exception: {str(e)}")
        return Response({'error': str(e)}, status=500)