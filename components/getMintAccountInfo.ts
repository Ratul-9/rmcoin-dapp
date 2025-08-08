
import {type Address, createSolanaRpc, createSolanaRpcSubscriptions} from "@solana/kit";
import { fetchMint } from "@solana-program/token";


export async function getMintAccountInfo(): Promise<any> {
    const rpc = createSolanaRpc("https://api.devnet.solana.com");
    const address = process.env.NEXT_PUBLIC_MINT_ADDRESS as Address;
    if (!address){
        throw new Error("MINT ADDRESS could not be fetched from .env file");
    }
    const mint = await fetchMint(rpc, address);
    if (mint){
        return mint;
    }else{
        throw new Error("Mint account not found or invalid address");
    }
    
}