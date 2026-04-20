import LessonResource from "../LessonResource";

export default interface ResourceWithLesson {
    
    id: number;
    index: number;
    subcourse_id: number;
    name: string;
    description: string;
    created_at: Date;
    updated_at: Date;
    xp : number;
    lessonresources: LessonResource[];
}