export default interface Quiz {
    id: number;
    lesson_id: number;
    name : string;
    pass_score: number;
    created_at: Date;
    updated_at: Date;
}