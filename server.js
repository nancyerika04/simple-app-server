const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

const app = express();
app.use(cors());
app.use(express.json());

const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const notescoll = db.collection('notes');

app.get('/notes',async(req,res)=>{
  try{
    const snap = await notescoll.orderBy('createdAt', 'desc').get();
    const notes = snap.docs.map(d=>({id:d.id, ...d.data()}));
    res.json(notes);
  }
  catch (e){
    console.error(e);
    res.status(500).json({message:'error'});
  }
});

app.post('/notes', async(req, res) => {
  try{
    const{text} = req.body;
    if (!text || !text.trim()){
      return res.status(400).json({message:'add text'});
    }
    const ref = await notescoll.add({
      text:text.trim(), 
      createdAt : admin.firestore.FieldValue.serverTimestamp(),
    });
    const docSnap = await ref.get();
    res.status(201).json({id:ref.id, ...docSnap.data()});
  } catch(e){
    console.error(e);
    res.status(500).json({message:'error'});
  }
});

app.delete('/notes/:id', async(req, res) => {
  try{
    const{id} = req.params;
    const ref = notescoll.doc(id);
    const doc = await ref.get();
    if (!doc.exists)return res.status(404).json({message:'not found'});
    await ref.delete();
    res.json({message: 'item deleted'});
  } catch(e){
    console.error(e);
    res.status(500).json({message:'error'});
  }
});

app.listen(5000, () => {
  console.log(`Backend is running`);
});