export default interface Transaction {
    id: number;
    user_id: number;
    amount: number;
    currency: string;
    created_at: Date;
    updated_at: Date;
    status: string;
    
}