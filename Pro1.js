const { MongoClient } = require('mongodb');
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName = 'movieFlixChallenge'; // Database Name
async function main() {
  try {
    // 1. Connect to MongoDB
    await client.connect();
    console.log('Connected successfully to MongoDB server');
    const db = client.db(dbName);
    const collection = db.collection('watchHistory');
    await collection.deleteMany({});  // Clean up old data

    // 3. Sample Data JSON
    const sampleData = [ 
      { title: "Alien Invasion", genre: "Sci-Fi", year: 2024, views: 15000, rating: 8.5 },
      { title: "Space Travel", genre: "Sci-Fi", year: 2024, views: 12000, rating: 7.5 },
      { title: "Hero Fights", genre: "Action", year: 2024, views: 5000, rating: 6.0 },
      { title: "Car Chase", genre: "Action", year: 2024, views: 3000, rating: 7.0 },
      { title: "Sad Story", genre: "Drama", year: 2024, views: 20000, rating: 9.2 },
      { title: "Old Movie", genre: "Sci-Fi", year: 2023, views: 50000, rating: 9.0 }
    ];
    await collection.insertMany(sampleData);
    console.log('Sample data inserted successfully.');
    const pipeline = [
      { 
        $match: { year: 2024 } //a. filter yr 2024
      },
      { 
        $group: {
          _id: "$genre", 
          avgRating: { $avg: "$rating" }, // b. group by genre and calculate rat and vie
          totalViews: { $sum: "$views" }
        }
      },

      // c. genra filter where totalview > 10k 
      { 
        $match: { totalViews: { $gt: 10000 } } 
      },
      // d. format op
      { 
        $project: {
          _id: 0,                   // Hide default ID
          genre: "$_id",            // genre name
          totalViews: 1,            // Show views
          avgRating: { $round: ["$avgRating", 1] } // Round to 1 decimal
        }
      }
    ];
    const result = await collection.aggregate(pipeline).toArray(); // execute pipeline
    console.log('\n--- Final Output ---');
    console.log(result);

  } catch (error) {
    console.error('Error occurred:', error);
  } finally {
    await client.close();
  }
}

main();