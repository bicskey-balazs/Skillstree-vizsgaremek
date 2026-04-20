export default interface LessonResource {
    id: number;
    lesson_id: number;
    format_type: string;
    resource_url: string;
    created_at: Date;
    updated_at: Date;
}