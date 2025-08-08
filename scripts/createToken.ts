import {
  airdropFactory,
  appendTransactionMessageInstructions,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  generateKeyPairSigner,
  getSignatureFromTransaction,
  lamports,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners
} from "@solana/kit";
import { getCreateAccountInstruction } from "@solana-program/system";
import {
  getInitializeMintInstruction,
  getMintSize,
  TOKEN_PROGRAM_ADDRESS
} from "@solana-program/token";
import { writeFileSync, readFileSync, read } from "fs";


const rpc = createSolanaRpc("https://api.devnet.solana.com");
const rpcSubscriptions = createSolanaRpcSubscriptions("wss://api.devnet.solana.com");

const feePayer = await generateKeyPairSigner();
await airdropFactory({rpc, rpcSubscriptions})({
    recipientAddress: feePayer.address,
    lamports: lamports(BigInt(1_000_000_000)),
    commitment: "confirmed"
});

const mint = await generateKeyPairSigner();
const space = BigInt(getMintSize());
const rent = await rpc.getMinimumBalanceForRentExemption(space).send();

const createAccountInstruction = getCreateAccountInstruction({
    payer: feePayer,
    newAccount: mint,
    lamports: rent,
    space,
    programAddress: TOKEN_PROGRAM_ADDRESS
    
});

const initializeMintInstruction = getInitializeMintInstruction({
    mint: mint.address,
    decimals: 9,
    mintAuthority: feePayer.address
});

const intructions = [createAccountInstruction, initializeMintInstruction];

const {value: latestBlockhash} = await rpc.getLatestBlockhash().send();

const transactionMessage = pipe(createTransactionMessage({version: 0}),
    (tx) => setTransactionMessageFeePayerSigner(feePayer, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionMessageInstructions(intructions, tx)
);

const signedTransaction = await signTransactionMessageWithSigners(transactionMessage);

await sendAndConfirmTransactionFactory({rpc, rpcSubscriptions})(
    signedTransaction,
    {commitment: "confirmed"}
);

const transactionSignature = getSignatureFromTransaction(signedTransaction);


const path = ".env";

const mintAdressLine = `MINT_ADDRESS=${mint.address}`;
const txSignatureLine = `TX_SIGNATURE=${transactionSignature}`;

let envContent = "";
try{
    envContent = readFileSync(path, "utf-8");

} catch (e){
    console.warn("File not found, creating a new one.");
}

const newLines = envContent
    .split("\n")
    .filter(line => !line.startsWith("MINT_ADDRESS=") && !line.startsWith("TX_SIGNATURE="))
    .concat([mintAdressLine, txSignatureLine])
    .join("\n");

writeFileSync(path, newLines);
console.log(".env file updated with new mint address and transaction signature.");