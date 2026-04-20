export default interface Post {
    id: number;
    sender_id: number;
    feed_id: number;
    text_content: string;
    content_type: string;
    content_url: string;
    created_at: Date;
    updated_at: Date;
}