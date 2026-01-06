const { MongoClient } = require("mongodb");
// connecting with localhost
const url = "mongodb://localhost:27017";
const client = new MongoClient(url);

const dbName = "FastBiteDB"; // Database Name
async function main() {
  try {
    await client.connect();
    console.log("Connected successfully to server");
    const db = client.db(dbName);
    const collection = db.collection("menu");
    // 1: insert dish
    console.log("\n--- TASK 1: ADDING NEW DISH ---");
    const newDish = {
      name: "Tofu Buddha Bowl",
      cuisine: "Asian",
      price: 9.50,
      tags: ["vegan", "gluten-free"],
      available: true
    };
    const insertResult = await collection.insertOne(newDish);
    console.log("Inserted dish with ID:", insertResult.insertedId);

    // 2: find under 12 dollar
    console.log("\n--- TASK 2: FINDING VEGAN DISHES UNDER $12 ---");
    const query = { 
      tags: "vegan", 
      price: { $lt: 12 }, 
      available: true 
    };    
    // show name and price
    const options = { 
      projection: { name: 1, price: 1, _id: 0 } 
    };
    const foundDishes = await collection.find(query, options).toArray();
    console.log("Found dishes:", foundDishes);
    //3. update
    console.log("\n--- TASK 3: UPDATING TOFU BUDDHA BOWL ---");
    const updateFilter = { name: "Tofu Buddha Bowl" };  
    const updateAction = {
      $set: { price: 10.00 },       // Set new price
      $push: { tags: "popular" }    // adding popular
    };

    const updateResult = await collection.updateOne(updateFilter, updateAction);
    console.log("Matched count:", updateResult.matchedCount);
    console.log("Modified count:", updateResult.modifiedCount);
    // 4. delete
    console.log("\n--- TASK 4: DELETING OLD SPECIAL SOUP ---");
    await collection.insertOne({ name: "Old Special Soup", price: 5.00 });    
    const deleteFilter = { name: "Old Special Soup" };
    const deleteResult = await collection.deleteOne(deleteFilter);
    console.log("Deleted count:", deleteResult.deletedCount);
  } catch (err) {
    console.error("An error occurred:", err);
  } finally {n
    await client.close();
  }
}

main().catch(console.error);