import { appendTransactionMessageInstructions, createTransactionMessage, getSignatureFromTransaction, KeyPairSigner, pipe, sendAndConfirmTransactionFactory, setTransactionMessageFeePayerSigner, setTransactionMessageLifetimeUsingBlockhash, signTransactionMessageWithSigners, type Address } from "@solana/kit";
import {rpc, rpcSubscriptions} from "../scripts/connection";
import { findAssociatedTokenPda, getCreateAssociatedTokenInstruction, TOKEN_PROGRAM_ADDRESS, getCreateAssociatedTokenInstructionAsync } from "@solana-program/token";
import { PublicKey, Transaction } from "@solana/web3.js";


interface Signer{
    publicKey: PublicKey;
    signTransaction(transaction: Transaction): Promise<Transaction>;

}


export default async function createTokenAccount(feePayer: KeyPairSigner) {
    const mintAddress = process.env.NEXT_PUBLIC_MINT_ADDRESS as Address;
    if (!mintAddress) {
        console.log("MINT ADDRESS NOT FOUND FROM .ENV FILE");
        return;
    }

    let associatedTokenAddress: Address;
    try{
        [associatedTokenAddress] = await findAssociatedTokenPda({
            mint: mintAddress,
            owner: feePayer.address,
            tokenProgram: TOKEN_PROGRAM_ADDRESS
        });
        
    }catch (error) {
        console.error("Error finding associated token address:", error);
        return;
    }

    const {value: latestBlockhash} = await rpc.getLatestBlockhash().send();

    const createAtaInstruction = await getCreateAssociatedTokenInstructionAsync({
        payer: feePayer,
        mint: mintAddress,
        owner: feePayer.address

    });

    const accountcreationTransactionMessage = pipe(
        createTransactionMessage({version: 0}),
        (tx) => setTransactionMessageFeePayerSigner(feePayer, tx),
        (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
        (tx) => appendTransactionMessageInstructions([createAtaInstruction], tx)
    );
    
    const signedTransaction = await signTransactionMessageWithSigners(accountcreationTransactionMessage);

    await sendAndConfirmTransactionFactory({rpc, rpcSubscriptions})(
        signedTransaction,
        {commitment: "confirmed"}
    );

    const AtaCreationTransactionSignature = getSignatureFromTransaction(signedTransaction);
    return { associatedTokenAddress: associatedTokenAddress.toString(), AtaCreationTransactionSignature };

}