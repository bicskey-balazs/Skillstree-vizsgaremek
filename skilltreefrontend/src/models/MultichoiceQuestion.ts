export default interface MultichoiceQuestion {

    id: number;
    question : string;
    correct_answer : string;
    quiz_id : number;
    explanation : string;
    created_at: Date;
    updated_at: Date;
}