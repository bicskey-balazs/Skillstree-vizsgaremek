export default interface Achievement{
    id: number;
    user_course_profile_id: number;
    achievement_type_id: number;
    created_at: Date;
    updated_at: Date;
    name_color: string;
    name_icon_url: string;
}