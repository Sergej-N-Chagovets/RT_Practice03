const express = require("express");
const app = express();
const cors = require("cors");
const port = 3042;
const { keccak256 } = require("ethereum-cryptography/keccak.js");
const { utf8ToBytes } = require("ethereum-cryptography/utils.js");
const { secp256k1 } = require("ethereum-cryptography/secp256k1");
const { utf8ToBytes } = require("ethereum-cryptography/utils.js");

app.use(cors());
app.use(express.json());

const balances = {
  "0x1": 100,
  "0x2": 50,
  "0x3": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const { sender, recipient, amount, hexSign } = req.body;

  try {
    // Воссоздаем объект транзакции без подписи для проверки
    const transactionToVerify = {
      sender: sender,
      amount: parseInt(amount),
      recipient: recipient
    };

    // Хешируем транзакцию тем же способом, что и на клиенте
    const transactionBytes = utf8ToBytes(JSON.stringify(transactionToVerify, Object.keys(transactionToVerify).sort()));
    const transactionHash = keccak256(transactionBytes);

    // Проверяем подпись
    const isSigned = secp256k1.verify(hexSign, transactionHash, sender);

    console.log("Is signed:", isSigned);
    console.log("Transaction details:", transactionToVerify);

    if (isSigned) {
      setInitialBalance(sender);
      setInitialBalance(recipient);

      if (balances[sender] < amount) {
        res.status(400).send({ message: "Not enough funds!" });
      } else {
        balances[sender] -= amount;
        balances[recipient] += amount;
        res.send({ balance: balances[sender] });
      }
    } else {
      res.status(400).send({ message: "Invalid signature!" });
    }
  } catch (error) {
    console.error("Error processing transaction:", error);
    res.status(400).send({ message: "Transaction processing failed" });
  }
});
app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});

function setInitialBalance(address) {
  if (!balances[address]) {
    balances[address] = 0;
  }
}
