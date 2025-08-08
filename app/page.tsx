"use client";
import { KeyPairSigner } from "@solana/kit";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    phantom?: {
      solana?: any;
      [key: string]: any;
    };
  }
}

export default function Home(){
  const [feePayer, setFeePayer] = useState<KeyPairSigner | null>(null);
  const [provider, setProvider] = useState<any>(null);

  useEffect(() => {
    async function checkProvider(){
      try{
        if ('phantom' in window) {
        const provider = window.phantom?.solana;

          if (provider?.isPhantom) {
            return provider;
          }
      
        }
      } catch (error) {
        console.error("Error checking provider:", error);
      }
    };

    setProvider(checkProvider());

  }, []);

  useEffect(() => {
    async function connectWallet(){
      try {
        const resp = await provider?.connect();
      }catch (error) {
        console.error("Error connecting wallet:", error);
      }
    }
    connectWallet();
  }, [provider]);

  
  return (
    <>
      <h1>This is home Page</h1>
    </>
  );
}