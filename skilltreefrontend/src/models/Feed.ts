export default interface Feed {
    id: number;
    course_id: string;
    unlock_lesson_id: number;
    name : string;
    write_permission: boolean;
    created_at: Date;
    updated_at: Date;
}