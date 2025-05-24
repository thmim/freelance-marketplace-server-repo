const express = require('express')
const cors = require('cors')
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express()
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.epl0g0a.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)


    const tasksDataCollection = client.db('tasksDB').collection('tasks')
    const bidsCountData = client.db('tasksDB').collection('bids')


    app.post('/tasks', async (req, res) => {
      const addtaskData = req.body;
      console.log(addtaskData);
      const taskWithBidCount = {
        ...addtaskData,
        bidsCount: 0
      };
      const result = await tasksDataCollection.insertOne(taskWithBidCount);
      res.send(result);
    })

    //  post bids count data
    // app.patch('/bids:/id',async(req,res)=>{
    //  const taskId = req.params.id;
    //  const result = await bidsCountData.insertOne(
    //     { _id: new ObjectId(taskId) },
    //     { $inc: { bidsCount: bidIncrement } })
    //     res.send(result);
    // })
    // app.post('/api/bids', (req, res) => {
    // const { taskId, bidIncrement } = req.body;

    // Update in DB
    // db.collection('tasks').updateOne(
    //     { _id: taskId },
    //     { $inc: { bidsCount: bidIncrement } }
    // );

    //     res.status(200).json({ message: 'Bid count updated' });
    // });

    //  all data get
    app.get('/tasks/all', async (req, res) => {
      const cusor = tasksDataCollection.find().sort({ date: 1 });
      const result = await cusor.toArray();
      res.send(result);
    })
    //  first six data get
    app.get('/tasks', async (req, res) => {
      const cusor = tasksDataCollection.find().sort({ date: 1 }).limit(6);
      const result = await cusor.toArray();
      res.send(result);
    })
    //  get single data using id
    app.get('/tasks/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await tasksDataCollection.findOne(query);
      res.send(result);
    })

    // get data using email
    app.get('/mytasks/:email', async (req, res) => {
      const { email } = req.params;
      const query = { email: email };
      const result = await tasksDataCollection.find(query).toArray();
      res.send(result);
    })

    // update task data
    app.put('/tasks/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) }
      const options = { upsert: true }
      const updateTask = req.body;
      const updateDoc = {
        $set: updateTask
      }
      const result = await tasksDataCollection.updateOne(filter, updateDoc, options);
      res.send(result);
    })

    // patch bidcount
        app.patch('/tasks/:id', async (req, res) => {
      const { id } = req.params;
      const result = await tasksDataCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { bidsCount: 1 } }
      );
      res.send(result);
    });

    // Delete task data
    app.delete('/tasks/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await tasksDataCollection.deleteOne(query);
      res.send(result);
    })

    // Send a ping to confirm a successful connection

    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  }
  finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Freelance Marketplace is here')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})