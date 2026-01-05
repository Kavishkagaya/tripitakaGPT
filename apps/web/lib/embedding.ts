import { Client } from "@gradio/client";

export async function getEmbedding(text: string): Promise<number[]> {
  const client = await Client.connect("Remeinium/Embedding_Siyabasa");
	const result = await client.predict("/sentence_embedding", { 		
			sentence: text, 
	});
  
  const emberddingResponse = result as { data: [{ embedding: number[] }] };
  if (emberddingResponse.data && Array.isArray(emberddingResponse.data[0].embedding)) {
    return emberddingResponse.data[0].embedding as number[];
  } else {
    throw new Error("Invalid embedding response from Siyabasa API");
  }
}
