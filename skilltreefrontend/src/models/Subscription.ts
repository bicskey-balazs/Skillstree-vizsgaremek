export default interface Subscription {
  id: number;
  transaction_id: number;
  user_id: number;
  duration: number;
  created_at: Date;
  updated_at: Date;
  created_date: Date;
  expiry_date: Date;
  type: string;
  course_id: number;
  available_course_to_create_number: number;
}