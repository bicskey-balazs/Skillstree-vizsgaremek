export default interface MessageAttachment{
    id: number;
    message_id: number;
    type: string;
    url : string;
    created_at: Date;
    updated_at: Date;
}