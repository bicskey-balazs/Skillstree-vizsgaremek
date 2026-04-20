export default interface Message{
    id: number;
    textcontent: string;
    sender_id: number;
    direct_chat_id: number;
    created_at: Date;
    updated_at: Date;
    text_channel_id: number;
    color?: string;

}