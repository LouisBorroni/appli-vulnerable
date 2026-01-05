const { body, validationResult } = require('express-validator');

// Middleware pour gérer les erreurs de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Erreur de validation',
      details: errors.array()
    });
  }
  next();
};

// CORRECTION : Validation pour l'inscription
const validateRegister = [
  // Validation du nom d'utilisateur
  body('username')
    .trim()
    .notEmpty().withMessage('Le nom d\'utilisateur est requis')
    .isLength({ min: 3, max: 50 }).withMessage('Le nom d\'utilisateur doit contenir entre 3 et 50 caractères')
    .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores'),

  // Validation de l'email
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est requis')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  // Validation du mot de passe (contraintes fortes)
  body('password')
    .notEmpty().withMessage('Le mot de passe est requis')
    .isLength({ min: 8, max: 100 }).withMessage('Le mot de passe doit contenir entre 8 et 100 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial (@$!%*?&)'),

  handleValidationErrors
];

// CORRECTION : Validation pour la connexion
const validateLogin = [
  // Email requis et au bon format
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est requis')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  // Mot de passe requis
  body('password')
    .notEmpty().withMessage('Le mot de passe est requis'),

  handleValidationErrors
];

// CORRECTION : Validation pour la création/modification d'article
const validateArticle = [
  // Validation du titre
  body('title')
    .trim()
    .notEmpty().withMessage('Le titre est requis')
    .isLength({ min: 3, max: 255 }).withMessage('Le titre doit contenir entre 3 et 255 caractères')
    .escape(), // Sanitize HTML entities

  // Validation du contenu
  body('content')
    .trim()
    .notEmpty().withMessage('Le contenu est requis')
    .isLength({ min: 10, max: 50000 }).withMessage('Le contenu doit contenir entre 10 et 50 000 caractères'),

  handleValidationErrors
];

// CORRECTION : Validation pour les commentaires
const validateComment = [
  // Validation du contenu du commentaire
  body('content')
    .trim()
    .notEmpty().withMessage('Le contenu du commentaire est requis')
    .isLength({ min: 1, max: 5000 }).withMessage('Le commentaire doit contenir entre 1 et 5 000 caractères'),

  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateArticle,
  validateComment
};
