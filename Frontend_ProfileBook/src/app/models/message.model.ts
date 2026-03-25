export interface Message {
  messageId: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  receiverName: string;
  messageContent: string;
  timeStamp: string;
}