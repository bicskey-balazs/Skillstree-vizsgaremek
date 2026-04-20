
import User from "../User";

export default interface MessageWithUser{
    sender: User;
    id: number;
    textcontent: string;
    
    direct_chat_id: number;
    created_at: Date;
    updated_at: Date;
    text_channel_id: number;
    color?: string;
    attachment_path?: string | null;
    attachments?: { url: string }[]; // Assuming attachments is an array of objects with a url property
}