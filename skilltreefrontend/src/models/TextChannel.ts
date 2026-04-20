export default interface TextChannel {
  id: number;
  course_id: number;
  unlock_lesson_id: number;
  channel_name: string;
  restrictions: string;
  write_permission: string;
  created_at: Date;
  updated_at: Date;
}

