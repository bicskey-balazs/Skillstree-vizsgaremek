export default interface Lesson {
    id: number;
    index: number;
    subcourse_id: number;
    name: string;
    description: string;
    created_at: Date;
    updated_at: Date;
    xp : number;
}