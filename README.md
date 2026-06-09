# EcoGestion Academy

Site unique pour les eleves et l'admin.

## Principe

- meme site pour les eleves et l'admin
- meme page de connexion
- un eleve voit l'interface eleve
- l'admin voit l'interface admin apres connexion
- les routes admin sont protegees cote backend
- les PDF ajoutes par l'admin apparaissent pour les eleves dans la matiere, le type et le chapitre choisis

## Lancer localement

Sur Windows, double-clique:

```text
start-backend.bat
```

Puis ouvre:

```text
http://localhost:3000
```

Ne lance pas `index.html` directement.

## Compte admin initial

```text
Email: admin@ecogestion.tn
Mot de passe: admin123
```

Pour Render, change le mot de passe dans les variables d'environnement:

```text
ADMIN_EMAIL=admin@ecogestion.tn
ADMIN_PASSWORD=ton_mot_de_passe
```

## Fonctionnalites

- inscription eleve
- connexion eleve/admin
- interface eleve avec matieres et chapitres
- resumes, exercices, bacs
- PDF premium telechargeables
- paiement premium par D17 et validation admin
- mot de passe oublie avec code
- page admin des codes recus
- ajout de PDF par admin
- gestion des eleves premium
- messages d'aide eleve/admin
- alertes securite PDF

## Donnees et PDF

En local, les donnees sont stockees dans:

```text
backend/data
```

En production Render, `render.yaml` configure:

```text
DATA_DIR=/var/data
```

Les PDF ajoutes par l'admin sont sauvegardes comme fichiers dans le dossier `documents` du stockage persistant, et la base garde seulement les informations du document.

## Deploiement Render

Le fichier `render.yaml` est configure pour un vrai deploiement avec disque persistant:

- service Node.js
- plan `starter`
- disque persistant `ecogestion-data`
- montage du disque dans `/var/data`

Apres push GitHub:

1. Render > New Blueprint
2. Choisir le repo GitHub
3. Render lit `render.yaml`
4. Verifier les variables admin
5. Deploy

Important: le stockage persistant Render demande un service payant. Sur le plan gratuit, les fichiers ajoutes par l'admin peuvent disparaitre apres redemarrage ou redeploiement.
