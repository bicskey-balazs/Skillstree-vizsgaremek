export default interface CTQuizAttempt {
    id: number;
    quiz_id: number;
    user_course_profile_id: number;
    max_questions: number;
    correct_answers: number;
    created_at: Date;
    updated_at: Date;
}