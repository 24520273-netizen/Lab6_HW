export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const SIGNED_URL_TTL = 300;
export const CLOUDINARY_SIGNATURE_TTL = 3600;
export const UPLOAD_TICKET_TTL = 300;

export type ImageType =
  | "image/jpeg"
  | "image/png"
  | "image/webp";

export interface SignInput {
  key: string;
  contentType: ImageType;
  size: number;
  expiresIn: number;
}

export interface StoredObject {
  size: number;
  contentType: string;
  versionId: string;
}

export interface StoragePort {
  signPut(input: SignInput): Promise<string>;
  inspect(key: string): Promise<StoredObject>;
  readPrefix(key: string, versionId: string): Promise<Uint8Array>;
  publish(
    key: string,
    versionId: string,
    deliveryKey: string
  ): Promise<void>;
}

export interface UploadTicket {
  uploadId: string;
  authorUid: string;
  stagingKey: string;
  deliveryKey: string;
  mediaUrl: string;
  contentType: ImageType;
  size: number;
  expiresAt: number;
}

export interface TicketPort {
  create(ticket: UploadTicket): Promise<void>;

  claim(
    uploadId: string,
    authorUid: string
  ): Promise<UploadTicket | null>;
}

export interface PostInput {
  authorUid: string;
  mediaUrl: string;
  caption: string;
}

export interface PostRecord extends PostInput {
  createdAt?: Date;
  updatedAt?: Date;
  _id: string;
}

export interface PostPort {
  create(input: PostInput): Promise<PostRecord>;
  list(): Promise<PostRecord[]>;
}

export interface AppDependencies {
  verifyToken(token: string): Promise<string>;
  storage: StoragePort;
  tickets: TicketPort;
  posts: PostPort;
  cdnBaseUrl: string;
}

