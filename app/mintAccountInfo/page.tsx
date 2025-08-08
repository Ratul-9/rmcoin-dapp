"use client";
import { getMintAccountInfo } from "@/components/getMintAccountInfo";
import { useEffect } from "react";

export default function MintAccountInfo(){

  useEffect(() => {
    const fetchMintInfo = async () => {
      try {
        const mintInfo = await getMintAccountInfo();
        console.log(mintInfo);
      } catch (error) {
        console.error("Error fetching mint account info:", error);
      }
    };
  
    fetchMintInfo();
  }, []);
  return (
    <>
      <h1>This is Mint Account Information Page</h1>
    </>
  );
}