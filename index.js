const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = 3000;

// MongoDB connection URL
const MONGO_URL = "mongodb://root:sabby123@localhost:27017";

// Create Mongo client
const client = new MongoClient(MONGO_URL);

let db;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
async function connectDB() {
    try {
        await client.connect();
        console.log("✅ Connected to MongoDB");

        // Create/use database
        db = client.db("test_dock");

        console.log("✅ Database Ready");
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error);
    }
}

connectDB();

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Insert form data into collection
app.post("/submit", async (req, res) => {
    try {
        const studentData = req.body;

        console.log("Student Details Received:");
        console.log(studentData);

        // Create/use collection automatically
        const collection = db.collection("students");

        // Insert data
        const result = await collection.insertOne(studentData);

        res.json({
            success: true,
            message: "Student data inserted successfully",
            insertedId: result.insertedId
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Error saving data"
        });
    }
});

// Fetch all student records
app.get("/students", async (req, res) => {
    try {
        const collection = db.collection("students");

        const students = await collection.find({}).toArray();

        res.json(students);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Error fetching data"
        });
    }
});

// Create new collection dynamically
app.get("/create-collection/:name", async (req, res) => {
    try {
        const collectionName = req.params.name;

        await db.createCollection(collectionName);

        res.json({
            success: true,
            message: `Collection '${collectionName}' created`
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Error creating collection"
        });
    }
});

// Fetch documents from any collection
app.get("/collection/:name", async (req, res) => {
    try {
        const collectionName = req.params.name;

        const data = await db
            .collection(collectionName)
            .find({})
            .toArray();

        res.json(data);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Error fetching collection"
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});