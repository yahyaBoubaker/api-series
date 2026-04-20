const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const app = express();
app.use(express.json());
const uri = "mongodb+srv://yahya_db_user:pAMTcag2kSUSezw0@cluster0.ryiwabu.mongodb.net/?appName=Cluster0";
const client = new MongoClient(uri);
let db, series;
async function start() {
  await client.connect();
  db = client.db("seriesDB");
  series = db.collection("series");
  console.log("Connecte a MongoDB !");
  const count = await series.countDocuments();
  if (count === 0) {
    await series.insertMany([
      { nom: "Breaking Bad", description: "Un prof de chimie devient baron de la drogue", genre: "Drame", annee: 2008, note: 9.5, plateforme: "Netflix" },
      { nom: "Stranger Things", description: "Des enfants affrontent des forces surnaturelles", genre: "Science-fiction", annee: 2016, note: 8.7, plateforme: "Netflix" },
      { nom: "The Witcher", description: "Un chasseur de monstres parcourt le continent", genre: "Fantasy", annee: 2019, note: 8.0, plateforme: "Netflix" },
      { nom: "The Mandalorian", description: "Un chasseur de primes protege un enfant dans la galaxie", genre: "Science-fiction", annee: 2019, note: 8.8, plateforme: "Disney+" },
      { nom: "Casa de Papel", description: "Un groupe de braqueurs attaque la banque nationale", genre: "Action", annee: 2017, note: 8.3, plateforme: "Netflix" }
    ]);
    console.log("Donnees de base inserees !");
  }
  app.listen(3000, function() { console.log("API lancee sur http://localhost:3000"); });
}
app.post('/items', async function(req, res) {
  try {
    const result = await series.insertOne(req.body);
    res.status(201).json({ message: "Serie ajoutee", id: result.insertedId });
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});
app.get('/items/:id', async function(req, res) {
  try {
    const serie = await series.findOne({ _id: new ObjectId(req.params.id) });
    if (!serie) return res.status(404).json({ message: "Serie non trouvee" });
    res.json(serie);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});
app.get('/items', async function(req, res) {
  try {
    const result = await series.find().toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});
app.get('/search', async function(req, res) {
  try {
    var keyword = req.query.keyword;
    var genre = req.query.genre;
    var filtre = {};
    if (keyword) {
      filtre.$or = [
        { nom: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } }
      ];
    }
    if (genre) {
      filtre.genre = { $regex: genre, $options: "i" };
    }
    const result = await series.find(filtre).toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ erreur: err.message });
  }
});
start();