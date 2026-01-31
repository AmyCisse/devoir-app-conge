const express = require('express');
const mysql = require('mysql2');

// TODO : Créer l'application Express

const app = express();

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// TODO : Créer la connexion MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'conges_db'
});

db.connect(err => {
    if (err) {
        console.error('Erreur MySQL :', err);
    } else {
        console.log('Connexion MySQL réussie');
    }
});

app.get('/', (req, res) => {
    res.send('Bienvenue dans l’API de gestion des demandes de congés');
});

// GET /conges
app.get('/conges', (req, res) => {
    // TODO : récupérer employee_code, SELECT, afficher demandes.ejs
    const sql = "SELECT * FROM conges";
    db.query(sql, (err, results) => {
        if (err) throw err;
        res.render('demandes', { demandes: results });
    });
});

// GET /conges/new
app.get('/conges/new', (req, res) => {
    // TODO : Afficher le formulaire
    res.render('form', { demande: null, errors: [] });
});

// POST /conges
app.post('/conges', (req, res) => {
    // TODO : récupérer données, valider dates, insérer (EN_ATTENTE)
    const { employee_code, date_debut, date_fin, motif } = req.body;
    const errors = [];

    if (!employee_code || !date_debut || !date_fin || !motif) {
        errors.push('Tous les champs sont obligatoires');
    }

    if (new Date(date_debut) > new Date(date_fin)) {
        errors.push('La date de début doit être avant la date de fin');
    }

    if (errors.length > 0) {
        return res.render('form', { demande: req.body, errors });
    }

    const sql = `
        INSERT INTO conges (employee_code, date_debut, date_fin, motif, statut)
        VALUES (?, ?, ?, ?, 'EN_ATTENTE')
    `;

    db.query(sql, [employee_code, date_debut, date_fin, motif], err => {
        if (err) throw err;
        res.redirect('/conges');
    });
});

// GET /conges/:id/edit
app.get('/conges/:id/edit', (req, res) => {
    // TODO : vérifier existence, vérifier status EN_ATTENTE
    const id = req.params.id;

    db.query("SELECT * FROM conges WHERE id = ?", [id], (err, results) => {
        if (err) throw err;

        if (results.length === 0) {
            return res.redirect('/conges');
        }

        const demande = results[0];

        if (demande.statut !== 'EN_ATTENTE') {
            return res.redirect('/conges');
        }

        res.render('form', { demande, errors: [] });
    });
});

// POST /conges/:id
app.post('/conges/:id', (req, res) => {
    // TODO : mise à jour si EN_ATTENTE
    const id = req.params.id;
    const { date_debut, date_fin, motif } = req.body;
    const errors = [];

    if (!date_debut || !date_fin || !motif) {
        errors.push('Tous les champs sont obligatoires');
    }

    if (new Date(date_debut) > new Date(date_fin)) {
        errors.push('La date de début doit être avant la date de fin');
    }

    if (errors.length > 0) {
        return res.render('form', { demande: { id, date_debut, date_fin, motif }, errors });
    }

    const sql = `
        UPDATE conges 
        SET date_debut = ?, date_fin = ?, motif = ?
        WHERE id = ? AND statut = 'EN_ATTENTE'
    `;

    db.query(sql, [date_debut, date_fin, motif, id], err => {
        if (err) throw err;
        res.redirect('/conges');
    });
});

// POST /conges/:id/delete
app.post('/conges/:id/delete', (req, res) => {
    // TODO : suppression si EN_ATTENTE
    const id = req.params.id;

    db.query(
        "DELETE FROM conges WHERE id = ? AND statut = 'EN_ATTENTE'",
        [id],
        err => {
            if (err) throw err;
            res.redirect('/conges');
        }
    );
});

// TODO : Démarrer le serveur sur le port 3000
app.listen(3000, () => {
    console.log('Serveur démarré sur http://localhost:3000');
});
