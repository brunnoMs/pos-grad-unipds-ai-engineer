import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { CONFIG } from "./config.ts";
import { DocumentProcessor } from "./documentProcessor.ts";
import { type PretrainedOptions } from "@huggingface/transformers";
import { Neo4jVectorStore } from "@langchain/community/vectorstores/neo4j_vector";
import { displayResults } from "./util.ts";

let _neo4jVectorStore = null

async function clearAll(vectorStore: Neo4jVectorStore, nodeLabel: string) {
    console.log(`Clearing all nodes with label: ${nodeLabel}`);
    await vectorStore.query(`MATCH (n:${nodeLabel}) DETACH DELETE n`);
    console.log(`All nodes with label: ${nodeLabel} have been deleted.`);
}

try {
    const documentProcessor = new DocumentProcessor(
        CONFIG.pdf.path,
        CONFIG.textSplitter
    );
    const chunks = await documentProcessor.loadAndSplitPDF();
    console.log("PDF Chunks:", chunks);
    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: CONFIG.embedding.modelName,
        pretrainedOptions: CONFIG.embedding.pretrainedOptions as PretrainedOptions
    });

    _neo4jVectorStore = await Neo4jVectorStore.fromExistingGraph(
        embeddings,
        CONFIG.neo4j
    )
    clearAll(_neo4jVectorStore, CONFIG.neo4j.nodeLabel);
    for (const [index, chunk] of chunks.entries()) {
        console.log(`Adding chunk ${index + 1} of ${chunks.length} to Neo4j...`);
        await _neo4jVectorStore.addDocuments([chunk]);
    }

    console.log("ETAPA 2: Buscando por similaridade no Neo4j...");
    const questions = ["O que são tensores?"]

    for (const question of questions) {
        console.log(`Pergunta: ${question}`);
        const results = await _neo4jVectorStore.similaritySearch(question, CONFIG.similarity.topK);
        // console.log("Resultados:", results);
        displayResults(results);
    }

} catch (error) {
    console.error(error)
} finally {
    if (_neo4jVectorStore) {
        await _neo4jVectorStore.close();
    }
}