const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const initializeDbConnection = require('./db');

const app = express();

// VULNÉRABLE - CORS mal configuré : Accepte toutes les origines
// app.use(cors());

// CORRIGÉ - CORS restrictif (optionnel, mais meilleure pratique)
app.use(cors({
  origin: 'http://localhost:4000', // Autoriser uniquement le frontend
  credentials: true
}));

app.use(bodyParser.json());

// Solution : Content Security Policy (CSP)
// Middleware pour ajouter des headers de sécurité HTTP
app.use((req, res, next) => {
  // CSP : Bloque l'exécution de scripts inline et n'autorise que les scripts du même domaine
  res.setHeader("Content-Security-Policy", "script-src 'self'; object-src 'none';");

  // X-XSS-Protection : Active la protection XSS du navigateur (legacy)
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // X-Content-Type-Options : Empêche le MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // X-Frame-Options : Empêche le clickjacking
  res.setHeader("X-Frame-Options", "DENY");

  // Referrer-Policy : Contrôle les informations envoyées dans le header Referer
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  next();
});

const startServer = async () => {
  try {
    // Attente que la base de données soit prête
    const db = await initializeDbConnection();
    console.log('Base de données initialisée avec succès.');

    // Injection de la connexion DB dans les routes
    app.use((req, res, next) => {
      req.db = db; // Ajout de la connexion à l'objet requête
      next();
    });

    // Importation des routes
    const authRoutes = require('./routes/auth');
    const userRoutes = require('./routes/users');
    const articleRoutes = require('./routes/articles');
    const commentRoutes = require('./routes/comments');

    // Utilisation des routes
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/articles', articleRoutes);
    app.use('/api/', commentRoutes);

    const PORT = 5100;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

  } catch (error) {
    console.error('Erreur lors de l\'initialisation du serveur :', error);
    process.exit(1); // Arrêt en cas d'erreur critique
  }
};

startServer();