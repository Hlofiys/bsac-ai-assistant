export type KnowledgeChunk = {
  id: string;
  documentId: string;
  filename: string;
  mediaType: string;
  text: string;
  chunkIndex: number;
  hash: string;
  title?: string;
  page?: number;
  section?: string;
};

export type KnowledgeDocument = {
  id: string;
  filename: string;
  mediaType: string;
  byteSize: number;
  hash: string;
  createdAt: number;
  updatedAt: number;
  chunks: KnowledgeChunk[];
};

export type KnowledgeDocumentSummary = Omit<KnowledgeDocument, "chunks"> & {
  chunkCount: number;
};

export type KnowledgeIndex = {
  version: 1;
  documents: KnowledgeDocument[];
};

export type KnowledgeSource = {
  id: string;
  documentId: string;
  filename: string;
  page?: number;
  section?: string;
  snippet?: string;
};

export type KnowledgeSearchResult = KnowledgeChunk & {
  score: number;
};
