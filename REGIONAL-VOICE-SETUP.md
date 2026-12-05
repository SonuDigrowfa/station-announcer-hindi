# Regional neural voice setup

This branch adds optional Azure Speech synthesis to the existing regional audio endpoint. It keeps the local synthesizer as a backup and does not change Hindi or English playback.

1. Choose an Azure Speech resource and pricing tier. For testing without paid usage, select F0 if available.
2. Add `AZURE_SPEECH_KEY` as a sensitive Vercel environment variable and `AZURE_SPEECH_REGION` as the resource's region short name. Scope them to Preview first. Never add keys to Git or chat.
3. Redeploy the preview. In a browser without a matching installed regional voice, test all ten languages. Confirm the endpoint returns audio/mpeg; audio/wav indicates local fallback. Listen to a few proper-name and long-route samples before promoting.
4. Adding the production variables and deploying enables Azure for fallback requests. Generated regional announcement text will be sent to your Azure Speech resource when Azure audio is requested. No audio is cached on the website server.
