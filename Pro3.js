const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json()); // read JSON data

//1. connection 
mongoose.connect('mongodb://localhost:27017/simple_refund_db')
    .then(() => console.log('Database Connected'))
    .catch(err => console.log(err));

// ২. database model
const User = mongoose.model('User', new mongoose.Schema({
    name: String,
    balance: Number
}));

// recoding transactions
const Transaction = mongoose.model('Transaction', new mongoose.Schema({
    fromUser: mongoose.Schema.Types.ObjectId, // sender
    toUser: mongoose.Schema.Types.ObjectId,   // receiver
    amount: Number,
    status: { type: String, default: 'completed' } 
}));

// 3. test data (/seed)
app.post('/seed', async (req, res) => {
    await User.deleteMany({});
    await Transaction.deleteMany({});
    // two users
    const alice = await User.create({ name: 'Alice', balance: 500 }); // Sender
    const bob = await User.create({ name: 'Bob', balance: 200 });     // Recipient

    // transaction ex alice giving 100rs to bob
    const txn = await Transaction.create({
        fromUser: alice._id,
        toUser: bob._id,
        amount: 100
    });

    res.json({ message: 'Data Created!', txnId: txn._id, alice, bob });
});

// ৪. refund route
app.post('/refund', async (req, res) => {
    const { transactionId } = req.body;

    try {
        // a.finding transaction
        const txn = await Transaction.findById(transactionId);
        if (!txn) return res.send("Transaction not found!");
        
        if (txn.status === 'refunded') return res.send("it refunded earlier");

        // b. money from where to whome
        const sender = await User.findById(txn.fromUser); // Alice (get refund)
        const recipient = await User.findById(txn.toUser); // Bob (give refund)

        // c. balance check of the sender
        if (recipient.balance < txn.amount) {
            return res.send("refund is not possible due to less amount of money !");
        }

        // d. update the bal
        recipient.balance = recipient.balance - txn.amount;
        await recipient.save();
        sender.balance = sender.balance + txn.amount;
        await sender.save();

        // 5. status change
        txn.status = 'refunded';
        await txn.save();
        res.json({ message: "Refund Successful!", newSenderBalance: sender.balance });

    } catch (error) {
        console.log(error);
        res.status(500).send("error in server");
    }
});
app.listen(3000, () => console.log('Server running on port 3000'));