import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { CONFIG } from "./config.ts";
import { DocumentProcessor } from "./documentProcessor.ts";
import { type PretrainedOptions } from "@huggingface/transformers";
import { Neo4jVectorStore } from "@langchain/community/vectorstores/neo4j_vector";
import { ChatOpenAI } from "@langchain/openai";
import { AI } from "./ai.ts";
import { writeFile, mkdir } from "fs/promises";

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

    const nlpModel = new ChatOpenAI({
        temperature: CONFIG.openRouter.temperature,
        modelName: CONFIG.openRouter.nlpModel,
        maxRetries: CONFIG.openRouter.maxRetries,
        openAIApiKey: CONFIG.openRouter.apiKey,
        configuration: {
            baseURL: CONFIG.openRouter.url,
            defaultHeaders: CONFIG.openRouter.defaultHeaders
        }
    })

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

    const ai = new AI({
        nlpModel,
        debugLog: console.log,
        vectorStore: _neo4jVectorStore,
        promptConfig: CONFIG.promptConfig,
        templateText: CONFIG.templateText,
        topK: CONFIG.similarity.topK
    })

    for (const index in questions) {
        const question = questions[index];
        console.log(`Pergunta: ${question}`);
        const results = await _neo4jVectorStore.similaritySearch(question!, CONFIG.similarity.topK);
        // console.log("Resultados:", results);
        const result = await ai.answerQuestion(question!);
        if (result.error) {
            console.error("Erro:", result.error);
            continue;
        }
        console.log("Resposta:", result.answer);
        await mkdir(CONFIG.output.answersFolder, { recursive: true });
        const fileName = `${CONFIG.output.answersFolder}/${CONFIG.output.fileName}-${index}-${Date.now()}.md`;
        await writeFile(fileName, result.answer!);
    }

} catch (error) {
    console.error(error)
} finally {
    if (_neo4jVectorStore) {
        await _neo4jVectorStore.close();
    }
}