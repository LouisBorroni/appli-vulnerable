const express = require('express');
const router = express.Router();
const { authenticate, authorizeAdmin } = require('../middlewares/authMiddleware');

// Route pour lister les utilisateurs
router.get('/', async (req, res) => {
  const sql = 'SELECT * FROM users';
  try {
    const [results] = await req.db.execute(sql);
    res.json(results);
  } catch (err) {
    console.error('Erreur lors de la récupération des utilisateurs :', err);
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' });
  }
});

// Route pour récupérer un utilisateur spécifique
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM users WHERE id = ?';
  try {
    const [results] = await req.db.execute(sql, [id]);
    if (results.length === 0) {
      res.status(404).json({ error: 'Utilisateur introuvable' });
    }
    res.json(results[0]);
  } catch (err) {
    console.error('Erreur lors de la récupération de l\'utilisateur :', err);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'utilisateur' });
  }
});

// Route pour supprimer un utilisateur
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Empêcher l'auto-suppression
    if (parseInt(id) === req.user.id) {
      return res.status(403).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
    }

    // CORRECTION : Vérifier que l'admin ne supprime pas un autre admin
    const checkRoleSql = 'SELECT role FROM users WHERE id = ?';
    const [targetUser] = await req.db.execute(checkRoleSql, [id]);

    if (targetUser.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    if (targetUser[0].role === 'admin') {
      return res.status(403).json({ error: 'Vous ne pouvez pas supprimer un autre administrateur' });
    }

    // VULNÉRABLE - Aucune authentification ni vérification
    // const sql = 'DELETE FROM users WHERE id = ?';
    // await req.db.execute(sql, [id]);

    // CORRECTION : Suppression avec vérification de rôle
    const sql = 'DELETE FROM users WHERE id = ?';
    await req.db.execute(sql, [id]);

    res.json({ message: 'Utilisateur supprimé avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression de l\'utilisateur :', err);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'utilisateur' });
  }
});

// Route pour modifier un utilisateur
router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
  const { id } = req.params;
  const { username, email, password, role } = req.body;

  try {
    // CORRECTION : Vérifier le rôle de l'utilisateur cible
    const checkRoleSql = 'SELECT role FROM users WHERE id = ?';
    const [targetUser] = await req.db.execute(checkRoleSql, [id]);

    if (targetUser.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    // CORRECTION : Empêcher un admin de modifier le rôle d'un autre admin
    if (targetUser[0].role === 'admin' && parseInt(id) !== req.user.id) {
      return res.status(403).json({ error: 'Vous ne pouvez pas modifier un autre administrateur' });
    }

    // CORRECTION : Empêcher un admin de s'auto-promouvoir ou de promouvoir quelqu'un d'autre
    if (role && role !== targetUser[0].role) {
      return res.status(403).json({ error: 'Vous ne pouvez pas modifier les rôles des utilisateurs' });
    }

    // VULNÉRABLE - Aucune authentification, modification du rôle possible
    // const sql = 'UPDATE users SET username = ?, email = ?, password = ?, role = ? WHERE id = ?';
    // await req.db.execute(sql, [username, email, password, role, id]);

    // CORRECTION : Mise à jour sans modification du rôle
    const sql = 'UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?';
    await req.db.execute(sql, [username, email, password, id]);

    const newUser = { id, username, email, role: targetUser[0].role };
    res.json({ message: 'Utilisateur modifié avec succès', user: newUser });
  } catch (err) {
    console.error('Erreur lors de la modification de l\'utilisateur :', err);
    res.status(500).json({ error: 'Erreur lors de la modification de l\'utilisateur' });
  }
});

module.exports = router;
