import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf'
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter'
import { type TextSplitterConfig } from './config.ts';

export class DocumentProcessor {

    private pdfPath: string;
    private textSplitterConfig: TextSplitterConfig;

    constructor(pdfPath: string, textSplitterConfig: TextSplitterConfig) {
        this.pdfPath = pdfPath;
        this.textSplitterConfig = textSplitterConfig;
    }

    async loadAndSplitPDF() {
        const loader = new PDFLoader(this.pdfPath);
        const rawDocuments = await loader.load()

        console.log("Raw Documents:", rawDocuments);

        const textSplitter = new RecursiveCharacterTextSplitter(this.textSplitterConfig);
        const chunks = await textSplitter.splitDocuments(rawDocuments);
        console.log("Chunks:", chunks.length);
        return chunks.map(chunk => ({
            ...chunk,
            metadata: {
                source: chunk.metadata.source,
            },
        }));
    }


}