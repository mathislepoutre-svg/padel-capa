#!/bin/bash

echo "🎾 Démarrage PadelMatch..."

# Lancer le backend en arrière-plan
echo "📡 Lancement du backend..."
cd ~/develop/padel/backend
npm run dev &
BACKEND_PID=$!

echo "✅ Backend lancé (PID: $BACKEND_PID)"
echo ""
echo "🔗 Backend: http://localhost:3000"
echo ""
echo "📱 Pour tester l'app iOS:"
echo "   1. Ouvre Xcode: padel-capa/padel-app/ios/App/App.xcworkspace"
echo "   2. Cmd + R pour lancer le simulateur"
echo ""
echo "🛑 Pour arrêter le backend: kill $BACKEND_PID"
echo ""

# Garder le script actif
wait $BACKEND_PID
