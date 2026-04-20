export default interface InputQuestion {
    id: number;
    question: string;
    quiz_id: number;
    correct_answer: string;
    explanation: string;
    created_at: Date;
    updated_at: Date;
}