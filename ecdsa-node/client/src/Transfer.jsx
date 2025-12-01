import { keccak256 } from "ethereum-cryptography/keccak.js";
import { utf8ToBytes } from "ethereum-cryptography/utils.js";
import * as secp from "ethereum-cryptography/secp256k1";

function Transfer({ address, setBalance, privateKey }) {
  const [sendAmount, setSendAmount] = useState("");
  const [recipient, setRecipient] = useState("");

  async function transfer(evt) {
    evt.preventDefault();

    try {
      // Создаем объект транзакции
      const transaction = {
        sender: address,
        amount: parseInt(sendAmount),
        recipient: recipient
      };

      // Хешируем всю транзакцию
      const transactionBytes = utf8ToBytes(JSON.stringify(transaction, Object.keys(transaction).sort()));
      const transactionHash = keccak256(transactionBytes);

      // Создаем цифровую подпись для хеша транзакции
      const signature = await secp.secp256k1.sign(transactionHash, privateKey);
      
      // Добавляем подпись к транзакции
      transaction.hexSign = signature.toCompactHex();

      console.log("Transaction:", transaction);
      
      const {
        data: { balance },
      } = await server.post(`send`, transaction);
      setBalance(balance);
    } catch (error) {
      alert(error.response.data.message);
    }
  }

  return (
    // ... остальная часть JSX без изменений
    <form className="container transfer" onSubmit={transfer}>
      <h1>Send Transaction</h1>
      <label>
        Send Amount
        <input
          placeholder="1, 2, 3..."
          value={sendAmount}
          onChange={(e) => setSendAmount(e.target.value)}
        ></input>
      </label>
      <label>
        Recipient
        <input
          placeholder="Type recipient address"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
        ></input>
      </label>
      <input type="submit" className="button" value="Transfer" />
    </form>
  );
}